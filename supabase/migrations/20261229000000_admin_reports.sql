-- S19. 운영자: 스포 신고 처리 (D-09, D-14)
-- 관리자 화면(/admin/reports)에서 운영자가 신고된 한 줄 평을 보고, 잘못된 신고를 풀어 준다.
-- 새 표는 없다. spoiler_reports(S16)·reviews를 쓴다. 운영자 확인은 S17의 public.is_admin().
-- 한 줄 평 내용과 작성자가 직접 체크한 스포 표시(has_spoiler)는 건드리지 않는다.

-- 풀리지 않은 신고가 있는 한 줄 평 목록 (운영자만). 운영자가 아니면 빈 목록.
-- 누가 신고했는지는 돌려주지 않는다.
create function public.admin_reported_reviews()
returns table (
  review_id bigint,
  body text,
  has_spoiler boolean,
  is_public boolean,
  work_id bigint,
  work_title text,
  work_kind text,
  report_count bigint,
  last_reported_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select r.id, r.body, r.has_spoiler, r.is_public, w.id, w.title, w.kind,
         count(*), max(s.created_at)
  from public.spoiler_reports s
  join public.reviews r on r.id = s.review_id
  join public.works w on w.id = r.work_id
  where not s.resolved and (select public.is_admin())
  group by r.id, w.id
  order by count(*) desc, max(s.created_at) desc;
$$;

revoke all on function public.admin_reported_reviews() from public;
grant execute on function public.admin_reported_reviews() to authenticated;

-- 권한(RLS): 운영자만 신고를 푼다
create policy "운영자만 신고를 푼다" on public.spoiler_reports
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));
-- 운영자가 고칠 줄을 찾으려면 그 줄을 읽을 수 있어야 한다 (일반 독자는 여전히 자기 신고만)
create policy "운영자는 신고를 본다" on public.spoiler_reports
  for select to authenticated using ((select public.is_admin()));

-- 한 번 더 잠금: resolved 한 칸만 고친다. 고칠 줄을 고르려고 resolved 읽기도 연다
-- (일반 독자는 위 정책 때문에 자기 신고 줄만 보인다)
grant select (resolved) on public.spoiler_reports to authenticated;
grant update (resolved) on public.spoiler_reports to authenticated;
