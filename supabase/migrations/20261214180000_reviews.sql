-- S9. 한 줄 평 남기기
-- 한 사람이 한 작품에 한 줄 평 하나. 공개가 기본, 스포일러 포함은 쓰는 사람이 체크 (D-08, D-09).
-- 권한: 본인은 자기 글을 모두 보고 고친다. 다른 사람(로그인 안 한 사람 포함)은 공개 글만 본다.
--       공개 글이 실제로 보이는 곳은 S14 컬렉션 공유 페이지다.

create table public.reviews (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  work_id bigint not null references public.works (id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 200),
  is_public boolean not null default true,
  has_spoiler boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, work_id)
);
create index reviews_work_id_idx on public.reviews (work_id);

-- 고칠 때마다 updated_at을 자동으로 바꾼다 (S7에서 만든 함수를 다시 쓴다)
create trigger reviews_set_updated_at
  before update on public.reviews
  for each row execute function public.set_updated_at();

-- 권한(RLS)
alter table public.reviews enable row level security;

create policy "공개 글은 누구나 본다" on public.reviews
  for select to anon, authenticated using (is_public);
create policy "본인 글은 비공개여도 본다" on public.reviews
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "본인 글만 만든다" on public.reviews
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "본인 글만 고친다" on public.reviews
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 한 번 더 잠금: 로그인 안 한 사람은 읽기만. 로그인한 사람도 누구의·어느 작품 글인지는 못 바꾼다.
-- 지우기는 아직 없다 (D-17은 나중).
revoke all on public.reviews from anon, authenticated;
grant select on public.reviews to anon, authenticated;
grant insert (user_id, work_id, body, is_public, has_spoiler) on public.reviews to authenticated;
grant update (body, is_public, has_spoiler) on public.reviews to authenticated;
