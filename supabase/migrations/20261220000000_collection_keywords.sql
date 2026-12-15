-- S12. 컬렉션 키워드 고르기 (D-06)
-- 정해 둔 키워드 목록(운영자가 대시보드에서 관리)에서 컬렉션마다 최대 3개를 고른다 (가정: 최대 3개).
-- 권한: 키워드 목록은 누구나 본다. 컬렉션의 키워드는 주인만 고르고 뺀다.
--       컬렉션의 키워드는 그 컬렉션을 볼 수 있는 사람만 본다 (공개 컬렉션이면 누구나).

create table public.keywords (
  id bigint generated always as identity primary key,
  name text not null unique check (char_length(trim(name)) between 1 and 20)
);

create table public.collection_keywords (
  collection_id bigint not null references public.collections (id) on delete cascade,
  keyword_id bigint not null references public.keywords (id) on delete cascade,
  primary key (collection_id, keyword_id)
);
create index collection_keywords_keyword_id_idx on public.collection_keywords (keyword_id);

-- 한 컬렉션에 키워드는 3개까지. 앱을 거치지 않고 넣어도 DB가 막는다.
create function public.check_collection_keyword_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- 같은 컬렉션에 동시에 넣는 요청이 겹쳐도 개수를 정확히 세도록 컬렉션 줄을 잠근다
  perform 1 from public.collections where id = new.collection_id for update;
  if (select count(*) from public.collection_keywords where collection_id = new.collection_id) >= 3 then
    raise exception '키워드는 3개까지 고를 수 있어요' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger collection_keywords_limit
  before insert on public.collection_keywords
  for each row execute function public.check_collection_keyword_limit();

-- 처음 키워드 목록 (가정: D-06의 예시). 대시보드 표 편집기에서 더하고 고칠 수 있다.
insert into public.keywords (name) values
  ('로판'), ('회귀'), ('현판'), ('BL'), ('완결작'), ('사이다'), ('힐링');

-- 권한(RLS)
alter table public.keywords enable row level security;
alter table public.collection_keywords enable row level security;

create policy "키워드 목록은 누구나 본다" on public.keywords
  for select to anon, authenticated using (true);

-- 컬렉션 권한을 그대로 따른다: 공개이거나 내가 주인인 컬렉션의 키워드만 보인다
create policy "볼 수 있는 컬렉션의 키워드를 본다" on public.collection_keywords
  for select to anon, authenticated
  using (exists (select 1 from public.collections c where c.id = collection_id));
create policy "주인만 키워드를 고른다" on public.collection_keywords
  for insert to authenticated
  with check (exists (
    select 1 from public.collections c
    where c.id = collection_id and c.owner_id = (select auth.uid())
  ));
create policy "주인만 키워드를 뺀다" on public.collection_keywords
  for delete to authenticated
  using (exists (
    select 1 from public.collections c
    where c.id = collection_id and c.owner_id = (select auth.uid())
  ));

-- 한 번 더 잠금: 키워드 목록은 읽기만. 컬렉션 키워드는 넣기·빼기만 (고치기 없음).
revoke all on public.keywords, public.collection_keywords from anon, authenticated;
grant select on public.keywords, public.collection_keywords to anon, authenticated;
grant insert (collection_id, keyword_id) on public.collection_keywords to authenticated;
grant delete on public.collection_keywords to authenticated;
revoke all on function public.check_collection_keyword_limit() from public;
