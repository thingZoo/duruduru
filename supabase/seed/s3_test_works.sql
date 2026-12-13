-- S3 시험용 작품 5개 (가짜 데이터). 실제 작품 50개는 나중에 운영자가 따로 넣는다.
-- Supabase 대시보드 > SQL Editor에 붙여 넣고 Run. 한 번만 실행한다.

insert into public.genres (name) values
  ('로맨스판타지'), ('현대판타지'), ('무협'), ('일상');

insert into public.authors (name) values
  ('시험작가A'), ('시험작가B'), ('시험그림C'), ('시험작가D');

insert into public.works (title, kind, genre_id) values
  ('달빛 정원의 공녀', '웹소설', (select id from public.genres where name = '로맨스판타지')),
  ('달빛 정원의 공녀', '웹툰',   (select id from public.genres where name = '로맨스판타지')),
  ('회귀한 검사의 두 번째 칼', '웹소설', (select id from public.genres where name = '무협')),
  ('편의점 사장님은 S급', '웹툰', (select id from public.genres where name = '현대판타지')),
  ('고양이와 사는 법', '웹툰', (select id from public.genres where name = '일상'));

insert into public.work_authors (work_id, author_id, role)
select w.id, a.id, x.role
from (values
  ('달빛 정원의 공녀', '웹소설', '시험작가A', '글'),
  ('달빛 정원의 공녀', '웹툰',   '시험작가A', '원작'),
  ('달빛 정원의 공녀', '웹툰',   '시험그림C', '그림'),
  ('회귀한 검사의 두 번째 칼', '웹소설', '시험작가B', '글'),
  ('편의점 사장님은 S급', '웹툰', '시험작가B', '글'),
  ('편의점 사장님은 S급', '웹툰', '시험그림C', '그림'),
  ('고양이와 사는 법', '웹툰', '시험작가D', '글'),
  ('고양이와 사는 법', '웹툰', '시험작가D', '그림')
) as x(title, kind, author, role)
join public.works w on w.title = x.title and w.kind = x.kind
join public.authors a on a.name = x.author;
