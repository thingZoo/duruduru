-- S23. 작품에 표지 주소 넣기 (D-10, 2026-12-21 바꿈)
-- 표지 그림은 복사하지 않고 연재처가 올려 둔 표지의 "주소"만 저장한다.
-- 넣는 길 2가지: 엑셀(CSV) → scripts/works_csv_to_sql.py → SQL Editor / 운영자 화면 /admin/covers
--
-- cover_url:          표지 주소. https:// 로 시작, 500자 이하 (가정), 띄어쓰기 없음. 비어 있을 수 있음
-- cover_platform_id:  어느 연재처 표지인지 ("표지: 카카오페이지"). 그 작품의 연재처여야 한다

alter table public.works
  add column cover_url text
    check (cover_url ~ '^https://\S+$' and char_length(cover_url) <= 500),
  add column cover_platform_id bigint references public.platforms (id) on delete set null,
  add constraint works_cover_platform_needs_url check (cover_platform_id is null or cover_url is not null);

create index works_cover_platform_id_idx on public.works (cover_platform_id);

-- 표지 연재처는 그 작품이 실제로 연재되는 곳이어야 한다
create function public.works_check_cover_platform() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.cover_platform_id is not null and not exists (
    select 1 from public.work_platforms wp
    where wp.work_id = new.id and wp.platform_id = new.cover_platform_id
  ) then
    raise exception '표지 연재처가 이 작품의 연재처가 아니에요' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger works_check_cover_platform
  before insert or update of cover_url, cover_platform_id on public.works
  for each row execute function public.works_check_cover_platform();

-- 권한(RLS): 읽기는 지금처럼 누구나 (works는 이미 표 전체 읽기 권한이 있어 새 칸도 읽힌다).
-- 앱에서는 운영자만, 그리고 표지 두 칸만 고친다. 다른 작품 정보는 계속 대시보드에서만.
create policy "운영자만 표지를 고친다" on public.works
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

grant update (cover_url, cover_platform_id) on public.works to authenticated;
