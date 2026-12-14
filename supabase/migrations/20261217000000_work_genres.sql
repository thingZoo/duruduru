-- 작품 하나에 장르를 여러 개 (D-10 수정, 2026-12-15). 예: 현대판타지 / 무협
-- works.genre_id(장르 1개) 대신 작품-장르 연결 표를 둔다. 적은 순서(position)대로 보여 준다.
-- 권한: works와 같다. 누구나 읽기만, 넣기·고치기는 운영자가 대시보드에서만.
-- 작품을 넣기 전(작품 0개)에 실행한다.

create table public.work_genres (
  work_id bigint not null references public.works (id) on delete cascade,
  genre_id bigint not null references public.genres (id) on delete restrict,
  position smallint not null default 1 check (position >= 1),
  primary key (work_id, genre_id)
);
create index work_genres_genre_id_idx on public.work_genres (genre_id);

-- 혹시 이미 들어간 작품이 있으면 원래 장르를 첫 번째 장르로 옮긴다
insert into public.work_genres (work_id, genre_id, position)
select id, genre_id, 1 from public.works;

alter table public.works drop column genre_id;

alter table public.work_genres enable row level security;
create policy "작품 장르는 누구나 본다" on public.work_genres
  for select to anon, authenticated using (true);

revoke all on public.work_genres from anon, authenticated;
grant select on public.work_genres to anon, authenticated;
