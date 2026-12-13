-- S7. 상태 기록 남기기
-- 한 사람이 한 작품에 상태 하나: 보고싶어요 / 보는 중 / 완독 / 하차(몇 화, 선택) (D-08)
-- 권한: 본인 것만 보고, 만들고, 고친다. 다른 사람은 누가 무엇을 기록했는지 볼 수 없다.
--       (작품별 인원수 통계는 S8에서 따로 만든다)

create table public.reading_statuses (
  user_id uuid not null references auth.users (id) on delete cascade,
  work_id bigint not null references public.works (id) on delete cascade,
  status text not null check (status in ('보고싶어요', '보는 중', '완독', '하차')),
  -- 하차일 때만 적을 수 있다. 최댓값(연재처 총 회차 중 가장 큰 값)은 서버에서 확인한다.
  dropped_episode integer check (dropped_episode >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, work_id),
  check (status = '하차' or dropped_episode is null)
);
create index reading_statuses_work_id_idx on public.reading_statuses (work_id);

-- 고칠 때마다 updated_at을 자동으로 바꾼다
create function public.set_updated_at() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger reading_statuses_set_updated_at
  before update on public.reading_statuses
  for each row execute function public.set_updated_at();

-- 권한(RLS): 본인 줄만
alter table public.reading_statuses enable row level security;

create policy "본인 상태 기록만 본다" on public.reading_statuses
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "본인 상태 기록만 만든다" on public.reading_statuses
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "본인 상태 기록만 고친다" on public.reading_statuses
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 한 번 더 잠금: 로그인 안 한 사람(anon)은 아무것도 못 한다.
-- 로그인한 사람도 누구의·어느 작품 기록인지는 바꿀 수 없고 상태와 회차만 고친다. 지우기는 아직 없다(D-17은 나중).
revoke all on public.reading_statuses from anon, authenticated;
grant select on public.reading_statuses to authenticated;
grant insert (user_id, work_id, status, dropped_episode) on public.reading_statuses to authenticated;
grant update (status, dropped_episode) on public.reading_statuses to authenticated;
