-- S22. 탈퇴하기
-- 로그인한 본인 계정(auth.users)만 지우는 기능. 관리자 열쇠(service_role 키)는 쓰지 않는다.
-- 계정이 지워지면 아래가 모두 같이 지워진다 (이미 "on delete cascade"로 연결돼 있음, 2026-12-21 확인):
--   profiles, reading_statuses, reviews(→ 그 글에 달린 spoiler_reports),
--   collections(→ collection_works, collection_keywords, collection_visits, share_events),
--   내가 한 spoiler_reports, work_requests, share_events
-- 권한: 로그인한 사람만 부를 수 있고, 지우는 대상은 언제나 auth.uid() 본인뿐이다.

create function public.delete_my_account() returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception '로그인이 필요해요' using errcode = 'insufficient_privilege';
  end if;
  delete from auth.users where id = me;
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
