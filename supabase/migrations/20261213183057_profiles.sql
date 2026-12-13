-- S2. 닉네임 정하기: profiles 표와 권한(RLS)
-- 로그인 사용자 한 명당 한 줄. id는 Supabase 로그인 사용자 번호(auth.users.id)와 같다.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname text not null
    constraint profiles_nickname_length check (char_length(nickname) between 2 and 12)
    constraint profiles_nickname_trimmed check (nickname = btrim(nickname)),
  is_admin boolean not null default false, -- 운영자 표시 (S17). 대시보드에서만 바꾼다 (D-14).
  created_at timestamptz not null default now()
);

-- 닉네임은 겹치지 않는다. 영어 대소문자만 다른 이름도 같은 이름으로 본다.
create unique index profiles_nickname_unique on public.profiles (lower(nickname));

-- 권한(RLS) 켜기: 아래 정책에 맞는 경우만 읽고 쓸 수 있다.
alter table public.profiles enable row level security;

-- 누구나 볼 수 있다 (공유 페이지에 닉네임이 보여야 함).
create policy "누구나 프로필을 볼 수 있다"
  on public.profiles for select
  to anon, authenticated
  using (true);

-- 만들기는 본인 줄만.
create policy "본인 프로필만 만든다"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

-- 고치기는 본인 줄만.
create policy "본인 프로필만 고친다"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- 칸(열)별 권한: 화면에서 볼 수 있는 건 닉네임까지, is_admin은 읽기·쓰기 모두 막는다.
-- (is_admin은 대시보드에서만 바꾼다. S17에서 필요하면 그때 따로 연다.)
revoke all on public.profiles from anon, authenticated;
grant select (id, nickname, created_at) on public.profiles to anon, authenticated;
grant insert (id, nickname) on public.profiles to authenticated;
grant update (nickname) on public.profiles to authenticated;
