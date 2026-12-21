-- S4. 작품 추가 요청 (D-13)
-- 찾는 작품이 없는 독자가 제목(필수)과 연재처(선택)를 보내면 운영자가 볼 요청 목록에 쌓인다.
-- 같은 작품을 여러 사람이 요청하면 여러 줄이 쌓인다 (운영자가 요청 많은 순으로 본다).
-- 권한: 로그인한 사람은 자기 이름으로 넣기만 한다. 보기·처리 표시는 운영자만 대시보드에서 (D-04).
-- 탈퇴하면 그 사람의 요청도 지운다 (D-17). 제목은 100자까지 (가정).

create table public.work_requests (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 100),
  -- 연재처 목록에서 고른 곳 (선택). 연재처가 지워져도 요청은 남긴다.
  platform_id bigint references public.platforms (id) on delete set null,
  handled boolean not null default false,
  created_at timestamptz not null default now()
);
create index work_requests_user_id_idx on public.work_requests (user_id);
create index work_requests_platform_id_idx on public.work_requests (platform_id);

-- 권한(RLS): 넣기 정책만 둔다 → 앱에서는 아무도 목록을 읽거나 고치지 못한다
alter table public.work_requests enable row level security;

create policy "본인 이름으로만 요청한다" on public.work_requests
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

-- 한 번 더 잠금: 로그인한 사람은 세 칸만 넣을 수 있다 (처리 여부·시각은 못 정함)
revoke all on public.work_requests from anon, authenticated;
grant insert (user_id, title, platform_id) on public.work_requests to authenticated;
