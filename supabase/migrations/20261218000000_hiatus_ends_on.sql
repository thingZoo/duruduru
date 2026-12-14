-- 연재처별 정보에 "휴재 종료일(복귀 예정일)" 칸을 더한다 (D-10 ③, D-12 보완).
-- 공식 휴재 공지에 복귀 날짜가 있을 때만 적고, "미정"이면 비워 둔다.
-- 화면 표시(D-day 등)는 나중에 정한다. 지금은 저장만 한다.

alter table public.work_platforms
  add column hiatus_ends_on date;

-- 종료일은 시작일보다 앞설 수 없다 (둘 다 있을 때만 검사)
alter table public.work_platforms
  add constraint work_platforms_hiatus_dates_check
  check (hiatus_ends_on is null or hiatus_started_on is null or hiatus_ends_on >= hiatus_started_on);

-- 휴재 시작일처럼 누구나 읽을 수 있게 연다 (쓰기는 여전히 대시보드에서만)
grant select (hiatus_ends_on) on public.work_platforms to anon, authenticated;
