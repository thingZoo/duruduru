-- S5. 작품 페이지: 연재처별 정보
-- 연재처 목록과 작품별 연재처 정보 표를 만든다 (D-10 ③, D-12).
-- 권한: 누구나(로그인 없이도) 볼 수 있다. 단 확인일(checked_on)·운영자 메모(admin_note)는
--       앱에 내보내지 않는다. 넣기·고치기는 대시보드에서만 한다 (D-04, D-14).

-- 연재처 목록 (운영자가 관리)
create table public.platforms (
  id bigint generated always as identity primary key,
  name text not null unique check (char_length(trim(name)) > 0)
);

-- 작품별 연재처 정보. 한 작품에 연재처 여러 곳, 한 연재처에는 한 줄.
create table public.work_platforms (
  id bigint generated always as identity primary key,
  work_id bigint not null references public.works (id) on delete cascade,
  platform_id bigint not null references public.platforms (id) on delete restrict,
  url text not null check (url ~ '^https://'),
  is_completed boolean not null default false,
  total_episodes integer check (total_episodes >= 0),
  -- 연재 요일 (예: {월,목}). 완결작은 비워 둔다. 화면에서는 S6에서 쓴다.
  serial_days text[] not null default '{}'
    check (serial_days <@ array['월', '화', '수', '목', '금', '토', '일']),
  latest_episode_date date,
  -- 공식 휴재 여부·시작일. 화면에서는 S6에서 쓰고 "휴재" 글자는 안 보인다 (D-12).
  on_official_hiatus boolean not null default false,
  hiatus_started_on date,
  -- 운영자만 보는 칸 (아래에서 앱 읽기 권한을 주지 않는다)
  checked_on date,
  admin_note text,
  unique (work_id, platform_id)
);
create index work_platforms_platform_id_idx on public.work_platforms (platform_id);

-- 권한(RLS): 읽기만 모두에게 연다. 쓰기 정책이 없어서 앱에서는 아무도 못 쓴다.
alter table public.platforms enable row level security;
alter table public.work_platforms enable row level security;

create policy "누구나 연재처를 본다" on public.platforms
  for select to anon, authenticated using (true);
create policy "누구나 작품의 연재처 정보를 본다" on public.work_platforms
  for select to anon, authenticated using (true);

-- 한 번 더 잠금: 앱 역할(anon, authenticated)은 읽기만, 그리고 운영자 칸은 빼고 읽는다.
revoke all on public.platforms, public.work_platforms from anon, authenticated;
grant select on public.platforms to anon, authenticated;
grant select (
  id, work_id, platform_id, url, is_completed, total_episodes, serial_days,
  latest_episode_date, on_official_hiatus, hiatus_started_on
) on public.work_platforms to anon, authenticated;
