-- S3. 작품 넣기와 작품 목록
-- 장르·작품·작가·작품-작가 연결 표를 만든다 (D-10).
-- 권한: 누구나(로그인 없이도) 볼 수 있고, 넣기·고치기·지우기는 앱에서 아무도 못 한다.
--       운영자는 Supabase 대시보드에서만 넣고 고친다 (D-04, D-14).

-- 장르 목록 (운영자가 관리)
create table public.genres (
  id bigint generated always as identity primary key,
  name text not null unique check (char_length(trim(name)) > 0)
);

-- 작품
create table public.works (
  id bigint generated always as identity primary key,
  title text not null check (char_length(trim(title)) > 0),
  kind text not null check (kind in ('웹툰', '웹소설')),
  genre_id bigint not null references public.genres (id) on delete restrict,
  created_at timestamptz not null default now()
);
create index works_genre_id_idx on public.works (genre_id);

-- 작가 (필명). 여러 작품에 연결된다.
create table public.authors (
  id bigint generated always as identity primary key,
  name text not null check (char_length(trim(name)) > 0)
);

-- 작품과 작가 연결. 한 작가가 한 작품에서 글·그림을 함께 맡을 수도 있다.
create table public.work_authors (
  work_id bigint not null references public.works (id) on delete cascade,
  author_id bigint not null references public.authors (id) on delete restrict,
  role text not null check (role in ('글', '그림', '원작')),
  primary key (work_id, author_id, role)
);
create index work_authors_author_id_idx on public.work_authors (author_id);

-- 권한(RLS): 읽기만 모두에게 연다. 쓰기 정책은 만들지 않아서 앱에서는 아무도 못 쓴다.
alter table public.genres enable row level security;
alter table public.works enable row level security;
alter table public.authors enable row level security;
alter table public.work_authors enable row level security;

create policy "누구나 장르를 본다" on public.genres
  for select to anon, authenticated using (true);
create policy "누구나 작품을 본다" on public.works
  for select to anon, authenticated using (true);
create policy "누구나 작가를 본다" on public.authors
  for select to anon, authenticated using (true);
create policy "누구나 작품-작가 연결을 본다" on public.work_authors
  for select to anon, authenticated using (true);

-- 한 번 더 잠금: 앱에서 쓰는 역할(anon, authenticated)은 읽기 권한만 갖는다.
revoke all on public.genres, public.works, public.authors, public.work_authors
  from anon, authenticated;
grant select on public.genres, public.works, public.authors, public.work_authors
  to anon, authenticated;
