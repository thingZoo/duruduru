-- S13. 컬렉션 공개하고 공유하기
-- 1) 컬렉션 주인이 공개·비공개를 바꿀 수 있게 연다 (S10에서는 잠가 뒀음).
--    누가 바꾸는지는 S10의 "주인만 고친다" 정책이 막는다.
-- 2) [공유]를 누를 때마다 누가·언제·어떤 컬렉션에서 눌렀는지 남긴다 (지표 2, D-16).
--    로그인한 본인 이름으로, 자기 컬렉션에 대해서만 넣을 수 있다. 보기는 운영자만(대시보드).

grant update (is_public) on public.collections to authenticated;

create table public.share_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  collection_id bigint not null references public.collections (id) on delete cascade,
  created_at timestamptz not null default now()
);
create index share_events_collection_id_idx on public.share_events (collection_id);
create index share_events_user_id_idx on public.share_events (user_id);

alter table public.share_events enable row level security;

-- 넣기만: 본인 이름 + 본인 컬렉션. 보기·고치기·지우기 정책은 없다(앱에서는 아무도 못 봄).
create policy "본인 이름으로 본인 컬렉션 공유 기록만 넣는다" on public.share_events
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.collections c
      where c.id = collection_id and c.owner_id = (select auth.uid())
    )
  );

revoke all on public.share_events from anon, authenticated;
grant insert (user_id, collection_id) on public.share_events to authenticated;
