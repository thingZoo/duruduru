-- S10. 컬렉션 만들고 작품 담기
-- 컬렉션(나만의 서재)과 담은 작품 표 (D-06, D-07).
-- 권한: 주인만 만들고, 고치고, 지우고, 작품을 담고 뺀다.
--       비공개 컬렉션은 주인만, 공개 컬렉션은 누구나 본다 (공유 페이지는 S14).
--       공개·비공개 바꾸기는 S13에서 연다. 지금은 앱에서 못 바꾼다(처음엔 늘 비공개).

create table public.collections (
  id bigint generated always as identity primary key,
  -- 바뀌지 않는 짧은 주소 코드 (예: k3x9ab → /c/k3x9ab)
  short_code text not null unique check (short_code ~ '^[a-z0-9]{6}$'),
  owner_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 30),
  description text check (description is null or char_length(description) <= 100),
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index collections_owner_id_idx on public.collections (owner_id);

create trigger collections_set_updated_at
  before update on public.collections
  for each row execute function public.set_updated_at();

-- 컬렉션에 담은 작품. 같은 작품은 한 번만. 담은 순서(added_at)대로 보인다.
create table public.collection_works (
  collection_id bigint not null references public.collections (id) on delete cascade,
  work_id bigint not null references public.works (id) on delete cascade,
  added_at timestamptz not null default now(),
  primary key (collection_id, work_id)
);
create index collection_works_work_id_idx on public.collection_works (work_id);

-- 권한(RLS)
alter table public.collections enable row level security;
alter table public.collection_works enable row level security;

create policy "공개 컬렉션은 누구나 본다" on public.collections
  for select to anon, authenticated using (is_public);
create policy "주인은 자기 컬렉션을 본다" on public.collections
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy "본인 이름으로만 만든다" on public.collections
  for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "주인만 고친다" on public.collections
  for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "주인만 지운다" on public.collections
  for delete to authenticated using ((select auth.uid()) = owner_id);

-- 담은 작품은 그 컬렉션을 볼 수 있는 사람만 본다 (위 컬렉션 권한을 그대로 따름)
create policy "볼 수 있는 컬렉션의 작품을 본다" on public.collection_works
  for select to anon, authenticated
  using (exists (select 1 from public.collections c where c.id = collection_id));
create policy "주인만 작품을 담는다" on public.collection_works
  for insert to authenticated
  with check (exists (
    select 1 from public.collections c
    where c.id = collection_id and c.owner_id = (select auth.uid())
  ));
create policy "주인만 작품을 뺀다" on public.collection_works
  for delete to authenticated
  using (exists (
    select 1 from public.collections c
    where c.id = collection_id and c.owner_id = (select auth.uid())
  ));

-- 한 번 더 잠금: 로그인 안 한 사람은 읽기만.
-- 로그인한 사람도 주인·짧은 주소·공개 여부는 못 바꾸고 제목·소개만 고친다.
revoke all on public.collections, public.collection_works from anon, authenticated;
grant select on public.collections, public.collection_works to anon, authenticated;
grant insert (short_code, owner_id, title, description) on public.collections to authenticated;
grant update (title, description) on public.collections to authenticated;
grant delete on public.collections to authenticated;
grant insert (collection_id, work_id) on public.collection_works to authenticated;
grant delete on public.collection_works to authenticated;
