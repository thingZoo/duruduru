-- S18. 운영자: 작품 추가 요청 처리 (D-13, D-14)
-- 관리자 화면(/admin/requests)에서 운영자가 요청을 보고, 작품을 넣은 뒤 "처리함"으로 바꾼다.
-- 새 표는 없다. work_requests(S4)에 운영자용 권한만 더한다.
-- 운영자인지는 S17의 public.is_admin()으로 확인한다.

-- 권한(RLS): 운영자만 요청을 보고, 처리 여부만 바꾼다
create policy "운영자만 요청을 본다" on public.work_requests
  for select to authenticated using ((select public.is_admin()));
create policy "운영자만 처리 여부를 바꾼다" on public.work_requests
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- 한 번 더 잠금: 읽기는 정책이 운영자로 거르고, 고치기는 handled 한 칸만
grant select on public.work_requests to authenticated;
grant update (handled) on public.work_requests to authenticated;
