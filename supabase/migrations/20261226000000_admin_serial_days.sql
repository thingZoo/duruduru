-- S17 수정: 운영자가 관리자 화면에서 연재 요일도 고친다 (2026-12-21)
-- 휴재 뒤에 연재 요일이 바뀌는 경우가 있어서 연다. 운영자만 고칠 수 있는 정책(S17)은 그대로 쓴다.
-- 요일 값 검사(월~일만)는 표에 이미 있다.

grant update (serial_days) on public.work_platforms to authenticated;
