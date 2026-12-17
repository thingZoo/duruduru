-- S15. 공유 링크 방문 기록 (D-16, D-18)
-- 공개 컬렉션의 공유 페이지(/c/[코드])가 열릴 때마다 "어떤 컬렉션이 언제 열렸는지"만 한 줄 남긴다.
-- 방문자가 누구인지는 저장하지 않는다. 컬렉션 주인이 자기 컬렉션을 연 것은 세지 않는다.
-- 방문 수는 화면에 보여 주지 않고 운영자만 대시보드에서 본다.
-- 컬렉션이 지워지면 방문 기록도 함께 지운다 (D-17).

create table public.collection_visits (
  id bigint generated always as identity primary key,
  collection_id bigint not null references public.collections (id) on delete cascade,
  visited_at timestamptz not null default now()
);
create index collection_visits_collection_id_idx on public.collection_visits (collection_id);

-- 권한(RLS): 정책이 하나도 없으므로 앱(로그인 안 함·로그인함)은 읽지도 넣지도 못한다.
-- 운영자는 대시보드에서 본다.
alter table public.collection_visits enable row level security;
revoke all on public.collection_visits from anon, authenticated;

-- 방문 한 줄 넣기. 표에 직접 넣을 수 없으니 이 기능을 통해서만 넣는다.
-- 공개 컬렉션일 때만, 그리고 로그인한 사람이 주인이면 넣지 않는다.
create function public.record_collection_visit(p_collection_id bigint)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.collection_visits (collection_id)
  select c.id
  from public.collections c
  where c.id = p_collection_id
    and c.is_public
    and c.owner_id is distinct from (select auth.uid());
$$;

revoke all on function public.record_collection_visit(bigint) from public;
grant execute on function public.record_collection_visit(bigint) to anon, authenticated;
