-- S5 시험용 연재처 정보 (가짜 데이터). S3 시험 작품(s3_test_works.sql)을 먼저 넣은 뒤 실행한다.
-- Supabase 대시보드 > SQL Editor에 붙여 넣고 Run. 한 번만 실행한다.
-- 작품이 가짜라서 [보러 가기]는 각 연재처 첫 화면으로 둔다.
-- 최신화 날짜는 실행한 날(한국 날짜) 기준으로 "며칠 전"이 되게 넣는다.
-- "고양이와 사는 법"은 일부러 비워 둔다 (연재처 정보가 아직 없는 상태 확인용).

insert into public.platforms (name) values
  ('카카오페이지'), ('네이버 시리즈'), ('네이버 웹툰'), ('리디');

insert into public.work_platforms
  (work_id, platform_id, url, is_completed, total_episodes, serial_days,
   latest_episode_date, checked_on, admin_note)
select w.id, p.id, x.url, x.is_completed, x.total_episodes, x.serial_days,
       x.latest_episode_date, (now() at time zone 'Asia/Seoul')::date, x.admin_note
from (values
  ('달빛 정원의 공녀', '웹소설', '카카오페이지', 'https://page.kakao.com/', true, 120, '{}'::text[], (now() at time zone 'Asia/Seoul')::date - 200, '시험 메모: 독자에게 안 보여야 함'),
  ('달빛 정원의 공녀', '웹소설', '리디', 'https://ridibooks.com/', true, 118, '{}'::text[], (now() at time zone 'Asia/Seoul')::date - 210, null),
  ('달빛 정원의 공녀', '웹툰', '카카오페이지', 'https://page.kakao.com/', false, 64, '{월,목}'::text[], (now() at time zone 'Asia/Seoul')::date - 3, null),
  ('회귀한 검사의 두 번째 칼', '웹소설', '네이버 시리즈', 'https://series.naver.com/', false, 85, '{월,화,수,목,금}'::text[], (now() at time zone 'Asia/Seoul')::date - 1, null),
  ('회귀한 검사의 두 번째 칼', '웹소설', '카카오페이지', 'https://page.kakao.com/', false, 80, '{월,화,수,목,금}'::text[], (now() at time zone 'Asia/Seoul')::date, null),
  ('편의점 사장님은 S급', '웹툰', '네이버 웹툰', 'https://comic.naver.com/', false, 152, '{토}'::text[], (now() at time zone 'Asia/Seoul')::date - 22, null)
) as x(title, kind, platform, url, is_completed, total_episodes, serial_days, latest_episode_date, admin_note)
join public.works w on w.title = x.title and w.kind = x.kind
join public.platforms p on p.name = x.platform;
