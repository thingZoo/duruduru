-- RLS 보안 점검 후 고친 것 (2026-12-14). RLS는 그대로 켜 둔다.
-- 근거: decisions.md D-04(데이터 주인과 권한 표), D-17(기록 수정·삭제)

-- 1) D-04·D-17: "자기 상태 기록·한 줄 평은 언제든 고치고 지울 수 있다. 본인만."
--    지금까지는 고치기만 열려 있고 지우기 권한이 없었다. 본인 것만 지울 수 있게 연다.
create policy "본인 상태 기록만 지운다" on public.reading_statuses
  for delete to authenticated
  using ((select auth.uid()) = user_id);
grant delete on public.reading_statuses to authenticated;

create policy "본인 한 줄 평만 지운다" on public.reviews
  for delete to authenticated
  using ((select auth.uid()) = user_id);
grant delete on public.reviews to authenticated;

-- 2) D-04: 독자 프로필은 "모두 (닉네임만)" 본다.
--    가입한 날짜(created_at)까지 누구나 읽을 수 있었다. 앱은 닉네임만 쓰므로 막는다.
--    (id는 컬렉션·한 줄 평의 주인 닉네임을 찾는 데 필요해서 남긴다)
revoke select (created_at) on public.profiles from anon, authenticated;
