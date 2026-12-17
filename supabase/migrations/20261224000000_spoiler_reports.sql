-- S16. 스포 신고하기 (D-09)
-- 로그인한 독자가 남의 공개 한 줄 평을 스포일러로 신고한다. 같은 사람은 같은 글을 한 번만 신고한다.
-- 풀리지 않은 신고가 2회 이상이면 공유 페이지에서 "스포일러가 포함된 글"로 가린다.
-- 권한: 신고 목록은 운영자만 대시보드에서 본다. 신고한 사람은 "내가 신고했는지"만 안다.
--       다른 독자에게는 가려졌는지만 보인다 (몇 명이, 누가 신고했는지는 안 보임).
--       잘못된 신고는 운영자가 대시보드에서 resolved를 참으로 바꿔 풀어 준다 (D-14).

create table public.spoiler_reports (
  review_id bigint not null references public.reviews (id) on delete cascade,
  reporter_id uuid not null references auth.users (id) on delete cascade,
  resolved boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (review_id, reporter_id)
);
create index spoiler_reports_reporter_id_idx on public.spoiler_reports (reporter_id);

-- 권한(RLS)
alter table public.spoiler_reports enable row level security;

create policy "본인 신고만 본다" on public.spoiler_reports
  for select to authenticated using ((select auth.uid()) = reporter_id);
-- 본인 이름으로, 남이 쓴 공개 한 줄 평만 신고한다
create policy "남의 공개 글만 신고한다" on public.spoiler_reports
  for insert to authenticated
  with check (
    (select auth.uid()) = reporter_id
    and exists (
      select 1 from public.reviews r
      where r.id = review_id and r.is_public and r.user_id <> (select auth.uid())
    )
  );

-- 한 번 더 잠금: 로그인 안 한 사람은 아무것도 못 한다.
-- 로그인한 사람은 신고 넣기와 "내가 신고한 글 번호" 보기만. 고치기·지우기·풀기는 대시보드에서만.
revoke all on public.spoiler_reports from anon, authenticated;
grant select (review_id, reporter_id) on public.spoiler_reports to authenticated;
grant insert (review_id, reporter_id) on public.spoiler_reports to authenticated;

-- 주어진 한 줄 평 중 "풀리지 않은 신고가 2회 이상"인 공개 글 번호만 돌려준다.
-- 신고한 사람과 신고 수는 돌려주지 않는다.
create function public.hidden_review_ids(p_review_ids bigint[])
returns setof bigint
language sql
stable
security definer
set search_path = ''
as $$
  select s.review_id
  from public.spoiler_reports s
  join public.reviews r on r.id = s.review_id and r.is_public
  where s.review_id = any (p_review_ids) and not s.resolved
  group by s.review_id
  having count(*) >= 2;
$$;

revoke all on function public.hidden_review_ids(bigint[]) from public;
grant execute on function public.hidden_review_ids(bigint[]) to anon, authenticated;
