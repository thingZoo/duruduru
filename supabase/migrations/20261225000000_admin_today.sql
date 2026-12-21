-- S17. 운영자: 오늘의 연재 갱신 (D-12, D-14)
-- 관리자 화면(/admin/today)에서 운영자가 연재처별 정보의 최신화·휴재만 고친다.
-- 운영자 표시(profiles.is_admin)는 대시보드에서만 바꾸고, 앱에서는 여전히 읽을 수 없다.
-- 대신 "지금 들어온 사람이 운영자인가"만 참/거짓으로 알려 주는 기능을 둔다.
--
-- 운영자가 고칠 수 있는 칸 (그 밖의 작품 정보는 계속 대시보드에서만):
--   latest_episode_date, on_official_hiatus, hiatus_started_on, checked_on
--   + hiatus_ends_on: [휴재 시작]을 누를 때 예전 종료일을 비우려고 (2026-12-17 결정)

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select p.is_admin from public.profiles p where p.id = (select auth.uid())),
    false
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- 권한(RLS): 운영자만 연재처별 정보를 고친다
create policy "운영자만 최신화·휴재를 고친다" on public.work_platforms
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- 한 번 더 잠금: 고칠 수 있는 칸을 위 다섯 칸으로 좁힌다
grant update (
  latest_episode_date, on_official_hiatus, hiatus_started_on, hiatus_ends_on, checked_on
) on public.work_platforms to authenticated;
