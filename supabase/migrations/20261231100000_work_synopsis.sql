-- S26. 작품 줄거리 (2026-12-22 추가)
-- 줄거리 글은 연재처·출판사가 쓴 글이라 어느 연재처 것인지(출처)를 함께 저장해서 화면에 보인다.
-- 넣는 길: 엑셀(CSV) "줄거리" 칸 → scripts/works_csv_to_sql.py → SQL Editor. 화면에서 고치는 기능은 아직 없다.
--
-- synopsis:              줄거리. 1000자 이하 (가정). 비어 있을 수 있음
-- synopsis_platform_id:  어느 연재처 줄거리인지 ("줄거리: 네이버 시리즈"). 줄거리가 있을 때만

alter table public.works
  add column synopsis text
    check (char_length(synopsis) between 1 and 1000),
  add column synopsis_platform_id bigint references public.platforms (id) on delete set null,
  add constraint works_synopsis_platform_needs_text check (synopsis_platform_id is null or synopsis is not null);

create index works_synopsis_platform_id_idx on public.works (synopsis_platform_id);

-- 권한(RLS): 읽기는 지금처럼 누구나 (works는 표 전체 읽기 권한이 있어 새 칸도 읽힌다).
-- 고치기: 앱(로그인한 사람)에는 이 두 칸 고칠 권한을 주지 않는다. 운영자 표지 권한(S23)은 표지 두 칸만이라 그대로.
