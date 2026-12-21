-- 작품 정보 넣기 (scripts/works_csv_to_sql.py로 만듦). 작품 47개, 연재처 줄 88개, 표지 47개, 줄거리 47개
-- Supabase 대시보드 > SQL Editor에 붙여 넣고 Run. 다시 실행해도 같은 것이 두 번 들어가지 않는다.
-- 이미 있는 연재처 줄은 CSV '확인한 날'이 DB 확인일보다 같거나 나중일 때만 CSV 값으로 고친다.
begin;

insert into public.genres (name) values
  ('BL'),
  ('SF'),
  ('로맨스'),
  ('로맨스판타지'),
  ('무협'),
  ('미스터리'),
  ('성인'),
  ('액션'),
  ('판타지'),
  ('퓨전판타지'),
  ('현대'),
  ('현대판타지')
on conflict (name) do nothing;

insert into public.platforms (name) values
  ('네이버 시리즈'),
  ('네이버 웹툰'),
  ('레진코믹스'),
  ('리디북스'),
  ('문피아'),
  ('미스터블루'),
  ('북큐브'),
  ('원스토리'),
  ('조아라'),
  ('카카오페이지'),
  ('푸딩툰')
on conflict (name) do nothing;

-- 작가: 같은 이름이 이미 있으면 그 사람으로 본다
insert into public.authors (name)
select x.name from (values
  ('ARCHE'),
  ('LICO'),
  ('MSG'),
  ('PAN4'),
  ('SETE'),
  ('UMI'),
  ('W.Y'),
  ('ab Entertainment'),
  ('sdcknight'),
  ('seri'),
  ('강세아'),
  ('견이'),
  ('구르'),
  ('근서'),
  ('김로아'),
  ('김탁'),
  ('냥이와향신료'),
  ('넉울히'),
  ('단수련'),
  ('대대원'),
  ('리디부'),
  ('명'),
  ('모구'),
  ('몬'),
  ('박용제'),
  ('백덕수'),
  ('별나래'),
  ('블럭통통'),
  ('비가'),
  ('비완'),
  ('사자토끼'),
  ('산천'),
  ('삼백'),
  ('샴록'),
  ('슬리피-C'),
  ('시루'),
  ('싱숑'),
  ('앤트스튜디오'),
  ('여름빛'),
  ('유려한'),
  ('이린비'),
  ('이하경'),
  ('인디고'),
  ('조도차'),
  ('진소예'),
  ('철범'),
  ('킨'),
  ('티바'),
  ('프렌티아'),
  ('하라쇼'),
  ('한치'),
  ('황도톨'),
  ('희리')
) as x(name)
where not exists (select 1 from public.authors a where a.name = x.name);

-- 작품: 제목+종류가 같은 작품이 이미 있으면 새로 만들지 않는다
insert into public.works (title, kind)
select x.title, x.kind from (values
  ('악녀를 구매해 주셔서 감사합니다', '웹소설'),
  ('악녀를 구매해 주셔서 감사합니다', '웹툰'),
  ('천마는 평범하게 살 수 없다', '웹소설'),
  ('천마는 평범하게 살 수 없다', '웹툰'),
  ('화산귀환', '웹소설'),
  ('화산귀환 특별 외전', '웹소설'),
  ('화산귀환', '웹툰'),
  ('폐업 직전 한의사는 전생에 신의였다', '웹소설'),
  ('전지적 독자 시점', '웹소설'),
  ('전지적 독자 시점', '웹툰'),
  ('폭군 아빠들 때문에 폐업합니다', '웹소설'),
  ('폭군 아빠들 때문에 폐업합니다', '웹툰'),
  ('내가 키운 S급들', '웹소설'),
  ('내가 키운 S급들', '웹툰'),
  ('갓 오브 하이스쿨', '웹툰'),
  ('나 혼자 탑에서 농사', '웹소설'),
  ('나 혼자 탑에서 농사', '웹툰'),
  ('록사나 : 여주인공의 오빠를 지키는 방법', '웹툰'),
  ('여주인공의 오빠를 지키는 방법', '웹소설'),
  ('국경의 아샤', '웹툰'),
  ('안녕, 나의 폐하', '웹툰'),
  ('아르카디아', '웹툰'),
  ('아르카디아', '웹소설'),
  ('메리 배드 엔딩을 위한 공략집', '웹소설'),
  ('메리 배드 엔딩을 위한 공략집', '웹툰'),
  ('쓰레기의 사정', '웹툰'),
  ('쓰레기의 사정', '웹소설'),
  ('플레이어로 살아남는 방법', '웹소설'),
  ('플레이어로 살아남는 방법(외전)', '웹소설'),
  ('플레이어로 살아남는 방법(외전)', '웹툰'),
  ('괴담에 떨어져도 출근을 해야 하는구나', '웹소설'),
  ('전생자 생활백서', '웹소설'),
  ('이세계 착각 헌터', '웹툰'),
  ('이세계 착각 헌터', '웹소설'),
  ('이번 생은 가주가 되겠습니다', '웹소설'),
  ('이번 생은 가주가 되겠습니다', '웹툰'),
  ('빙의자를 위한 특혜', '웹소설'),
  ('빙의자를 위한 특혜 [외전] [특별판]', '웹소설'),
  ('빙의자를 위한 특혜', '웹툰'),
  ('남편을 내 편으로 만드는 방법', '웹툰'),
  ('남편을 내 편으로 만드는 방법', '웹소설'),
  ('히어로즈 플랜비', '웹툰'),
  ('박한후의 매니저', '웹툰'),
  ('남주의 첫날밤을 가져가버렸다', '웹소설'),
  ('남주의 첫날밤을 가져가버렸다', '웹툰'),
  ('백작가의 망나니가 되었다', '웹소설'),
  ('백작가의 망나니가 되었다', '웹툰')
) as x(title, kind)
where not exists (select 1 from public.works w where w.title = x.title and w.kind = x.kind);

-- 작품 장르: 적은 순서대로 (D-10 수정, 장르 여러 개)
insert into public.work_genres (work_id, genre_id, position)
select w.id, g.id, x.position from (values
  ('악녀를 구매해 주셔서 감사합니다', '웹소설', '로맨스판타지', 1),
  ('악녀를 구매해 주셔서 감사합니다', '웹툰', '로맨스판타지', 1),
  ('천마는 평범하게 살 수 없다', '웹소설', '판타지', 1),
  ('천마는 평범하게 살 수 없다', '웹툰', '판타지', 1),
  ('화산귀환', '웹소설', '무협', 1),
  ('화산귀환 특별 외전', '웹소설', '무협', 1),
  ('화산귀환', '웹툰', '무협', 1),
  ('폐업 직전 한의사는 전생에 신의였다', '웹소설', '현대판타지', 1),
  ('폐업 직전 한의사는 전생에 신의였다', '웹소설', '무협', 2),
  ('전지적 독자 시점', '웹소설', '현대판타지', 1),
  ('전지적 독자 시점', '웹툰', '현대판타지', 1),
  ('폭군 아빠들 때문에 폐업합니다', '웹소설', '로맨스판타지', 1),
  ('폭군 아빠들 때문에 폐업합니다', '웹툰', '로맨스판타지', 1),
  ('내가 키운 S급들', '웹소설', '현대판타지', 1),
  ('내가 키운 S급들', '웹툰', '현대판타지', 1),
  ('갓 오브 하이스쿨', '웹툰', '판타지', 1),
  ('갓 오브 하이스쿨', '웹툰', '액션', 2),
  ('나 혼자 탑에서 농사', '웹소설', '현대판타지', 1),
  ('나 혼자 탑에서 농사', '웹툰', '현대판타지', 1),
  ('록사나 : 여주인공의 오빠를 지키는 방법', '웹툰', '로맨스판타지', 1),
  ('여주인공의 오빠를 지키는 방법', '웹소설', '로맨스판타지', 1),
  ('국경의 아샤', '웹툰', '로맨스판타지', 1),
  ('안녕, 나의 폐하', '웹툰', 'BL', 1),
  ('아르카디아', '웹툰', 'BL', 1),
  ('아르카디아', '웹툰', '성인', 2),
  ('아르카디아', '웹소설', 'BL', 1),
  ('아르카디아', '웹소설', '성인', 2),
  ('메리 배드 엔딩을 위한 공략집', '웹소설', '로맨스판타지', 1),
  ('메리 배드 엔딩을 위한 공략집', '웹소설', '성인', 2),
  ('메리 배드 엔딩을 위한 공략집', '웹툰', '로맨스판타지', 1),
  ('메리 배드 엔딩을 위한 공략집', '웹툰', '성인', 2),
  ('쓰레기의 사정', '웹툰', '로맨스', 1),
  ('쓰레기의 사정', '웹툰', '성인', 2),
  ('쓰레기의 사정', '웹툰', '현대', 3),
  ('쓰레기의 사정', '웹소설', '로맨스', 1),
  ('쓰레기의 사정', '웹소설', '성인', 2),
  ('쓰레기의 사정', '웹소설', '현대', 3),
  ('플레이어로 살아남는 방법', '웹소설', 'BL', 1),
  ('플레이어로 살아남는 방법', '웹소설', '판타지', 2),
  ('플레이어로 살아남는 방법(외전)', '웹소설', 'BL', 1),
  ('플레이어로 살아남는 방법(외전)', '웹소설', '성인', 2),
  ('플레이어로 살아남는 방법(외전)', '웹소설', '판타지', 3),
  ('플레이어로 살아남는 방법(외전)', '웹툰', 'BL', 1),
  ('플레이어로 살아남는 방법(외전)', '웹툰', '성인', 2),
  ('플레이어로 살아남는 방법(외전)', '웹툰', '판타지', 3),
  ('괴담에 떨어져도 출근을 해야 하는구나', '웹소설', '현대판타지', 1),
  ('괴담에 떨어져도 출근을 해야 하는구나', '웹소설', '미스터리', 2),
  ('전생자 생활백서', '웹소설', '판타지', 1),
  ('전생자 생활백서', '웹소설', '무협', 2),
  ('이세계 착각 헌터', '웹툰', '판타지', 1),
  ('이세계 착각 헌터', '웹소설', '판타지', 1),
  ('이번 생은 가주가 되겠습니다', '웹소설', '로맨스판타지', 1),
  ('이번 생은 가주가 되겠습니다', '웹툰', '로맨스판타지', 1),
  ('빙의자를 위한 특혜', '웹소설', '로맨스판타지', 1),
  ('빙의자를 위한 특혜 [외전] [특별판]', '웹소설', '로맨스판타지', 1),
  ('빙의자를 위한 특혜', '웹툰', '로맨스판타지', 1),
  ('남편을 내 편으로 만드는 방법', '웹툰', '로맨스판타지', 1),
  ('남편을 내 편으로 만드는 방법', '웹소설', '로맨스판타지', 1),
  ('히어로즈 플랜비', '웹툰', 'SF', 1),
  ('히어로즈 플랜비', '웹툰', '액션', 2),
  ('박한후의 매니저', '웹툰', 'BL', 1),
  ('남주의 첫날밤을 가져가버렸다', '웹소설', '로맨스판타지', 1),
  ('남주의 첫날밤을 가져가버렸다', '웹툰', '로맨스판타지', 1),
  ('백작가의 망나니가 되었다', '웹소설', '판타지', 1),
  ('백작가의 망나니가 되었다', '웹소설', '퓨전판타지', 2),
  ('백작가의 망나니가 되었다', '웹툰', '판타지', 1),
  ('백작가의 망나니가 되었다', '웹툰', '퓨전판타지', 2)
) as x(title, kind, genre, position)
join public.works w on w.title = x.title and w.kind = x.kind
join public.genres g on g.name = x.genre
on conflict do nothing;

insert into public.work_authors (work_id, author_id, role)
select w.id, (select min(a.id) from public.authors a where a.name = x.author), x.role from (values
  ('악녀를 구매해 주셔서 감사합니다', '웹소설', '단수련', '글'),
  ('악녀를 구매해 주셔서 감사합니다', '웹툰', '견이', '글'),
  ('악녀를 구매해 주셔서 감사합니다', '웹툰', '견이', '그림'),
  ('악녀를 구매해 주셔서 감사합니다', '웹툰', '단수련', '원작'),
  ('천마는 평범하게 살 수 없다', '웹소설', '산천', '글'),
  ('천마는 평범하게 살 수 없다', '웹툰', '철범', '글'),
  ('천마는 평범하게 살 수 없다', '웹툰', '모구', '그림'),
  ('천마는 평범하게 살 수 없다', '웹툰', '산천', '원작'),
  ('화산귀환', '웹소설', '비가', '글'),
  ('화산귀환 특별 외전', '웹소설', '비가', '글'),
  ('화산귀환', '웹툰', 'ARCHE', '글'),
  ('화산귀환', '웹툰', 'ARCHE', '그림'),
  ('화산귀환', '웹툰', 'LICO', '글'),
  ('화산귀환', '웹툰', 'LICO', '그림'),
  ('화산귀환', '웹툰', '비가', '원작'),
  ('폐업 직전 한의사는 전생에 신의였다', '웹소설', '블럭통통', '글'),
  ('전지적 독자 시점', '웹소설', '싱숑', '글'),
  ('전지적 독자 시점', '웹툰', 'UMI', '글'),
  ('전지적 독자 시점', '웹툰', '슬리피-C', '그림'),
  ('전지적 독자 시점', '웹툰', '싱숑', '원작'),
  ('폭군 아빠들 때문에 폐업합니다', '웹소설', '하라쇼', '글'),
  ('폭군 아빠들 때문에 폐업합니다', '웹툰', 'SETE', '글'),
  ('폭군 아빠들 때문에 폐업합니다', '웹툰', 'SETE', '그림'),
  ('폭군 아빠들 때문에 폐업합니다', '웹툰', '하라쇼', '원작'),
  ('내가 키운 S급들', '웹소설', '근서', '글'),
  ('내가 키운 S급들', '웹툰', 'seri', '글'),
  ('내가 키운 S급들', '웹툰', '비완', '그림'),
  ('내가 키운 S급들', '웹툰', '근서', '원작'),
  ('갓 오브 하이스쿨', '웹툰', '박용제', '글'),
  ('갓 오브 하이스쿨', '웹툰', '박용제', '그림'),
  ('나 혼자 탑에서 농사', '웹소설', 'sdcknight', '글'),
  ('나 혼자 탑에서 농사', '웹툰', '한치', '글'),
  ('나 혼자 탑에서 농사', '웹툰', '이하경', '그림'),
  ('나 혼자 탑에서 농사', '웹툰', 'sdcknight', '원작'),
  ('록사나 : 여주인공의 오빠를 지키는 방법', '웹툰', '여름빛', '글'),
  ('록사나 : 여주인공의 오빠를 지키는 방법', '웹툰', '여름빛', '그림'),
  ('록사나 : 여주인공의 오빠를 지키는 방법', '웹툰', '킨', '원작'),
  ('여주인공의 오빠를 지키는 방법', '웹소설', '킨', '글'),
  ('국경의 아샤', '웹툰', '리디부', '글'),
  ('국경의 아샤', '웹툰', '리디부', '그림'),
  ('안녕, 나의 폐하', '웹툰', 'W.Y', '글'),
  ('안녕, 나의 폐하', '웹툰', 'W.Y', '그림'),
  ('아르카디아', '웹툰', '희리', '글'),
  ('아르카디아', '웹툰', '희리', '그림'),
  ('아르카디아', '웹툰', '조도차', '원작'),
  ('아르카디아', '웹소설', '조도차', '글'),
  ('메리 배드 엔딩을 위한 공략집', '웹소설', '프렌티아', '글'),
  ('메리 배드 엔딩을 위한 공략집', '웹툰', '강세아', '그림'),
  ('메리 배드 엔딩을 위한 공략집', '웹툰', '프렌티아', '원작'),
  ('쓰레기의 사정', '웹툰', '사자토끼', '글'),
  ('쓰레기의 사정', '웹툰', '명', '그림'),
  ('쓰레기의 사정', '웹툰', '진소예', '원작'),
  ('쓰레기의 사정', '웹소설', '진소예', '글'),
  ('플레이어로 살아남는 방법', '웹소설', '샴록', '글'),
  ('플레이어로 살아남는 방법(외전)', '웹소설', '샴록', '글'),
  ('플레이어로 살아남는 방법(외전)', '웹툰', '삼백', '글'),
  ('플레이어로 살아남는 방법(외전)', '웹툰', '삼백', '그림'),
  ('플레이어로 살아남는 방법(외전)', '웹툰', '샴록', '원작'),
  ('괴담에 떨어져도 출근을 해야 하는구나', '웹소설', '백덕수', '글'),
  ('전생자 생활백서', '웹소설', '넉울히', '글'),
  ('이세계 착각 헌터', '웹툰', 'ab Entertainment', '글'),
  ('이세계 착각 헌터', '웹툰', 'ab Entertainment', '그림'),
  ('이세계 착각 헌터', '웹툰', '대대원', '원작'),
  ('이세계 착각 헌터', '웹소설', '대대원', '글'),
  ('이번 생은 가주가 되겠습니다', '웹소설', '김로아', '글'),
  ('이번 생은 가주가 되겠습니다', '웹툰', '앤트스튜디오', '글'),
  ('이번 생은 가주가 되겠습니다', '웹툰', '앤트스튜디오', '그림'),
  ('이번 생은 가주가 되겠습니다', '웹툰', '몬', '그림'),
  ('이번 생은 가주가 되겠습니다', '웹툰', '김로아', '원작'),
  ('빙의자를 위한 특혜', '웹소설', '이린비', '글'),
  ('빙의자를 위한 특혜 [외전] [특별판]', '웹소설', '이린비', '글'),
  ('빙의자를 위한 특혜', '웹툰', '구르', '글'),
  ('빙의자를 위한 특혜', '웹툰', '구르', '그림'),
  ('빙의자를 위한 특혜', '웹툰', '이린비', '원작'),
  ('남편을 내 편으로 만드는 방법', '웹툰', '시루', '글'),
  ('남편을 내 편으로 만드는 방법', '웹툰', '시루', '그림'),
  ('남편을 내 편으로 만드는 방법', '웹툰', '냥이와향신료', '원작'),
  ('남편을 내 편으로 만드는 방법', '웹소설', '냥이와향신료', '글'),
  ('히어로즈 플랜비', '웹툰', '인디고', '글'),
  ('히어로즈 플랜비', '웹툰', '인디고', '그림'),
  ('박한후의 매니저', '웹툰', '김탁', '글'),
  ('박한후의 매니저', '웹툰', '김탁', '그림'),
  ('남주의 첫날밤을 가져가버렸다', '웹소설', '황도톨', '글'),
  ('남주의 첫날밤을 가져가버렸다', '웹소설', 'MSG', '그림'),
  ('남주의 첫날밤을 가져가버렸다', '웹툰', '티바', '글'),
  ('남주의 첫날밤을 가져가버렸다', '웹툰', 'MSG', '그림'),
  ('남주의 첫날밤을 가져가버렸다', '웹툰', '황도톨', '원작'),
  ('백작가의 망나니가 되었다', '웹소설', '유려한', '글'),
  ('백작가의 망나니가 되었다', '웹툰', '별나래', '글'),
  ('백작가의 망나니가 되었다', '웹툰', 'PAN4', '그림'),
  ('백작가의 망나니가 되었다', '웹툰', '유려한', '원작')
) as x(title, kind, author, role)
join public.works w on w.title = x.title and w.kind = x.kind
on conflict do nothing;

insert into public.work_platforms
  (work_id, platform_id, url, is_completed, total_episodes, serial_days,
   latest_episode_date, on_official_hiatus, hiatus_started_on, hiatus_ends_on, checked_on, admin_note)
select w.id, p.id, x.url, x.is_completed, x.total_episodes, x.serial_days,
       x.latest_episode_date, x.on_official_hiatus, x.hiatus_started_on, x.hiatus_ends_on, x.checked_on, x.admin_note
from (values
  ('악녀를 구매해 주셔서 감사합니다', '웹소설', '네이버 시리즈', 'https://series.naver.com/novel/detail.series?productNo=11903096', true, 268::int, '{}'::text[], '2026-09-25'::date, false, null::date, null::date, '2026-12-22'::date, '본편245+외전23'),
  ('악녀를 구매해 주셔서 감사합니다', '웹툰', '네이버 시리즈', 'https://series.naver.com/comic/detail.series?productNo=14952473', false, 7::int, '{일}'::text[], '2026-12-19'::date, false, null::date, null::date, '2026-12-22'::date, null),
  ('악녀를 구매해 주셔서 감사합니다', '웹툰', '네이버 웹툰', 'https://comic.naver.com/webtoon/list?titleId=857026', false, 7::int, '{일}'::text[], '2026-12-19'::date, false, null::date, null::date, '2026-12-22'::date, null),
  ('천마는 평범하게 살 수 없다', '웹소설', '네이버 시리즈', 'https://series.naver.com/novel/detail.series?productNo=5530937', true, 859::int, '{}'::text[], '2026-04-22'::date, false, null::date, null::date, '2026-12-22'::date, null),
  ('천마는 평범하게 살 수 없다', '웹툰', '네이버 시리즈', 'https://series.naver.com/comic/detail.series?productNo=6278549', false, 220::int, '{화}'::text[], '2026-12-21'::date, false, null::date, null::date, '2026-12-22'::date, '총220'),
  ('천마는 평범하게 살 수 없다', '웹툰', '네이버 웹툰', 'https://comic.naver.com/webtoon/list?titleId=774358', false, 220::int, '{화}'::text[], '2026-12-21'::date, false, null::date, null::date, '2026-12-22'::date, '총220'),
  ('화산귀환', '웹소설', '네이버 시리즈', 'https://series.naver.com/novel/detail.series?productNo=4130558', false, 2010::int, '{월,수,금}'::text[], '2026-12-21'::date, false, null::date, null::date, '2026-12-22'::date, null),
  ('화산귀환 특별 외전', '웹소설', '네이버 시리즈', 'https://series.naver.com/novel/detail.series?productNo=14058994', false, 102::int, '{화,목}'::text[], '2026-12-17'::date, false, null::date, null::date, '2026-12-22'::date, null),
  ('화산귀환', '웹툰', '네이버 시리즈', 'https://series.naver.com/comic/detail.series?productNo=6030941', false, 192::int, '{수}'::text[], '2026-12-15'::date, false, null::date, null::date, '2026-12-22'::date, '총197'),
  ('화산귀환', '웹툰', '네이버 웹툰', 'https://comic.naver.com/webtoon/list?titleId=769209', false, 192::int, '{수}'::text[], '2026-12-15'::date, false, null::date, null::date, '2026-12-22'::date, '총197'),
  ('폐업 직전 한의사는 전생에 신의였다', '웹소설', '네이버 시리즈', 'https://series.naver.com/novel/detail.series?productNo=15111952', false, 118::int, '{월,화,수,목,금,토,일}'::text[], '2026-12-21'::date, false, null::date, null::date, '2026-12-22'::date, null),
  ('폐업 직전 한의사는 전생에 신의였다', '웹소설', '문피아', 'https://www.munpia.com/novel/detail/595787', false, 118::int, '{월,화,수,목,금,토,일}'::text[], '2026-12-21'::date, false, null::date, null::date, '2026-12-22'::date, null),
  ('전지적 독자 시점', '웹소설', '네이버 시리즈', 'https://series.naver.com/novel/detail.series?productNo=3400123', false, 1068::int, '{월,수,금}'::text[], '2026-09-14'::date, true, '2026-09-16'::date, '2026-12-25'::date, '2026-12-22'::date, '본편552+외전516'),
  ('전지적 독자 시점', '웹소설', '문피아', 'https://www.munpia.com/novel/detail/104753', false, 1068::int, '{월,수,금}'::text[], '2026-09-14'::date, true, '2026-09-16'::date, '2026-12-25'::date, '2026-12-22'::date, '본편552+외전516'),
  ('전지적 독자 시점', '웹툰', '네이버 시리즈', 'https://series.naver.com/comic/detail.series?productNo=5133669', false, 320::int, '{수}'::text[], '2026-12-15'::date, false, null::date, null::date, '2026-12-22'::date, '총321'),
  ('전지적 독자 시점', '웹툰', '네이버 웹툰', 'https://comic.naver.com/webtoon/list?titleId=747269', false, 320::int, '{수}'::text[], '2026-12-15'::date, false, null::date, null::date, '2026-12-22'::date, '총321'),
  ('폭군 아빠들 때문에 폐업합니다', '웹소설', '네이버 시리즈', 'https://series.naver.com/novel/detail.series?productNo=9121624', true, 150::int, '{}'::text[], '2022-11-30'::date, false, null::date, null::date, '2026-12-22'::date, null),
  ('폭군 아빠들 때문에 폐업합니다', '웹소설', '카카오페이지', 'https://page.kakao.com/content/56519902/', true, 150::int, '{}'::text[], '2022-11-30'::date, false, null::date, null::date, '2026-12-22'::date, null),
  ('폭군 아빠들 때문에 폐업합니다', '웹툰', '카카오페이지', 'https://page.kakao.com/content/61005628/', true, 83::int, '{}'::text[], '2025-07-30'::date, false, null::date, null::date, '2026-12-22'::date, null),
  ('내가 키운 S급들', '웹소설', '네이버 시리즈', 'https://series.naver.com/novel/detail.series?productNo=3777351', true, 1165::int, '{}'::text[], '2025-05-08'::date, false, null::date, null::date, '2026-12-22'::date, '본편856+에필로그14+외전167+후일담128'),
  ('내가 키운 S급들', '웹소설', '카카오페이지', 'https://page.kakao.com/content/52468302/', true, 1165::int, '{}'::text[], '2025-05-08'::date, false, null::date, null::date, '2026-12-22'::date, '본편856+에필로그14+외전167+후일담128'),
  ('내가 키운 S급들', '웹소설', '리디북스', 'https://ridibooks.com/books/2065016312', true, 1165::int, '{}'::text[], '2025-05-08'::date, false, null::date, null::date, '2026-12-22'::date, '본편856+에필로그14+외전167+후일담128'),
  ('내가 키운 S급들', '웹소설', '조아라', 'https://www.joara.com/book/1359614', true, 1165::int, '{}'::text[], '2025-05-08'::date, false, null::date, null::date, '2026-12-22'::date, '본편856+에필로그14+외전167+후일담128'),
  ('내가 키운 S급들', '웹소설', '미스터블루', 'https://www.mrblue.com/novel/jplus0115', true, 1165::int, '{}'::text[], '2025-05-08'::date, false, null::date, null::date, '2026-12-22'::date, '본편856+에필로그14+외전167+후일담128'),
  ('내가 키운 S급들', '웹소설', '원스토리', 'https://onestory.co.kr/detail/H036438808', true, 1165::int, '{}'::text[], '2025-05-08'::date, false, null::date, null::date, '2026-12-22'::date, '본편856+에필로그14+외전167+후일담128'),
  ('내가 키운 S급들', '웹소설', '북큐브', 'https://www.bookcube.com/novel/detail.asp?serial_num=se5622', true, 1165::int, '{}'::text[], '2025-05-08'::date, false, null::date, null::date, '2026-12-22'::date, '본편856+에필로그14+외전167+후일담128'),
  ('내가 키운 S급들', '웹소설', '문피아', 'https://www.munpia.com/novel/detail/121553', true, 1165::int, '{}'::text[], '2025-05-08'::date, false, null::date, null::date, '2026-12-22'::date, '872화만 업로드'),
  ('내가 키운 S급들', '웹툰', '네이버 웹툰', 'https://comic.naver.com/webtoon/list?titleId=784248', false, 195::int, '{화}'::text[], '2026-12-21'::date, false, null::date, null::date, '2026-12-22'::date, '총197'),
  ('내가 키운 S급들', '웹툰', '네이버 시리즈', 'https://series.naver.com/comic/detail.series?productNo=6763216', false, 195::int, '{화}'::text[], '2026-12-21'::date, false, null::date, null::date, '2026-12-22'::date, '총197'),
  ('갓 오브 하이스쿨', '웹툰', '네이버 웹툰', 'https://comic.naver.com/webtoon/list?titleId=318995', true, 573::int, '{}'::text[], '2022-11-03'::date, false, null::date, null::date, '2026-12-22'::date, '본편569'),
  ('갓 오브 하이스쿨', '웹툰', '네이버 시리즈', 'https://series.naver.com/comic/detail.series?productNo=2184106', true, 573::int, '{}'::text[], '2022-11-03'::date, false, null::date, null::date, '2026-12-22'::date, '본편569'),
  ('나 혼자 탑에서 농사', '웹소설', '네이버 시리즈', 'https://series.naver.com/novel/detail.series?productNo=8836300', true, 890::int, '{}'::text[], '2025-03-24'::date, false, null::date, null::date, '2026-12-22'::date, '본편885+외전5'),
  ('나 혼자 탑에서 농사', '웹소설', '문피아', 'https://www.munpia.com/novel/detail/315156', true, 890::int, '{}'::text[], '2025-03-24'::date, false, null::date, null::date, '2026-12-22'::date, '본편885+외전5'),
  ('나 혼자 탑에서 농사', '웹툰', '네이버 시리즈', 'https://series.naver.com/comic/detail.series?productNo=9632355', false, 158::int, '{금}'::text[], '2026-12-17'::date, false, null::date, null::date, '2026-12-22'::date, null),
  ('나 혼자 탑에서 농사', '웹툰', '네이버 웹툰', 'https://comic.naver.com/webtoon/list?titleId=808389', false, 158::int, '{금}'::text[], '2026-12-17'::date, false, null::date, null::date, '2026-12-22'::date, null),
  ('록사나 : 여주인공의 오빠를 지키는 방법', '웹툰', '리디북스', 'https://ridibooks.com/books/4921002551', false, 50::int, '{금}'::text[], '2026-12-17'::date, false, null::date, null::date, '2026-12-22'::date, '3주 연재 1주 휴재 
https://www.youtube.com/watch?v=y5miLfKtO68'),
  ('여주인공의 오빠를 지키는 방법', '웹소설', '카카오페이지', 'https://page.kakao.com/content/51105759/', true, 267::int, '{}'::text[], '2023-05-03'::date, false, null::date, null::date, '2026-12-22'::date, '본편209+외전40+특별외전18'),
  ('국경의 아샤', '웹툰', '리디북스', 'https://ridibooks.com/books/4158001267', false, 29::int, '{월}'::text[], '2026-12-20'::date, false, null::date, null::date, '2026-12-22'::date, null),
  ('안녕, 나의 폐하', '웹툰', '리디북스', 'https://ridibooks.com/books/777125444', false, 140::int, '{수}'::text[], '2026-09-29'::date, true, '2026-12-02'::date, '2027-01-06'::date, '2026-12-22'::date, '총141'),
  ('안녕, 나의 폐하', '웹툰', '네이버 시리즈', 'https://series.naver.com/comic/detail.series?productNo=10117137', false, 140::int, '{수}'::text[], '2026-09-29'::date, true, '2026-12-02'::date, '2027-01-06'::date, '2026-12-22'::date, '총141'),
  ('안녕, 나의 폐하', '웹툰', '레진코믹스', 'https://www.lezhin.com/ko/comic/hello_majesty', false, 140::int, '{수}'::text[], '2026-09-29'::date, true, '2026-12-02'::date, '2027-01-06'::date, '2026-12-22'::date, '총141'),
  ('아르카디아', '웹툰', '리디북스', 'https://ridibooks.com/books/297089388', false, 30::int, '{토}'::text[], '2026-12-18'::date, false, null::date, null::date, '2026-12-22'::date, '4주 연재 + 1주 휴재
https://youtube.com/shorts/RsVtHDP9dJQ?feature=shared'),
  ('아르카디아', '웹소설', '리디북스', 'https://ridibooks.com/books/3551000009', true, 7::int, '{}'::text[], '2026-05-23'::date, false, null::date, null::date, '2026-12-22'::date, '5권+외전2 / 단행본만 존재'),
  ('메리 배드 엔딩을 위한 공략집', '웹소설', '조아라', 'https://www.joara.com/book/1660771', true, 338::int, '{}'::text[], '2022-12-15'::date, false, null::date, null::date, '2026-12-22'::date, null),
  ('메리 배드 엔딩을 위한 공략집', '웹소설', '리디북스', 'https://ridibooks.com/books/1239011741', true, 9::int, '{}'::text[], '2021-10-08'::date, false, null::date, null::date, '2026-12-22'::date, '단행본 /  7권+외전2 / 리디 단행본'),
  ('메리 배드 엔딩을 위한 공략집', '웹툰', '리디북스', 'https://ridibooks.com/books/3092055120', false, 35::int, '{토}'::text[], '2026-12-11'::date, false, null::date, null::date, '2026-12-22'::date, null),
  ('쓰레기의 사정', '웹툰', '리디북스', 'https://ridibooks.com/books/5719000001', false, 77::int, '{화}'::text[], '2026-12-21'::date, false, null::date, null::date, '2026-12-22'::date, '총78'),
  ('쓰레기의 사정', '웹소설', '리디북스', 'https://ridibooks.com/books/4763000003', true, 100::int, '{}'::text[], '2024-12-02'::date, false, null::date, null::date, '2026-12-22'::date, '본편95+외전'),
  ('플레이어로 살아남는 방법', '웹소설', '리디북스', 'https://ridibooks.com/books/2336004237', true, 266::int, '{}'::text[], '2021-03-18'::date, false, null::date, null::date, '2026-12-22'::date, null),
  ('플레이어로 살아남는 방법', '웹소설', '네이버 시리즈', 'https://series.naver.com/novel/detail.series?productNo=10459345', true, 266::int, '{}'::text[], '2021-03-18'::date, false, null::date, null::date, '2026-12-22'::date, null),
  ('플레이어로 살아남는 방법(외전)', '웹소설', '리디북스', 'https://ridibooks.com/books/2336006623', true, 9::int, '{}'::text[], '2021-05-18'::date, false, null::date, null::date, '2026-12-22'::date, null),
  ('플레이어로 살아남는 방법(외전)', '웹소설', '네이버 시리즈', 'https://series.naver.com/novel/detail.series?productNo=10460103', true, 9::int, '{}'::text[], '2021-05-18'::date, false, null::date, null::date, '2026-12-22'::date, null),
  ('플레이어로 살아남는 방법(외전)', '웹툰', '리디북스', 'https://ridibooks.com/books/5922000003', false, 104::int, '{}'::text[], '2026-12-03'::date, true, '2026-12-14'::date, '2027-01-14'::date, '2026-12-22'::date, '총106 / 매월 4,14,24일 연재/ 5회 연재 후 1회 휴재
https://www.youtube.com/watch?v=5dDCvs4meS8'),
  ('괴담에 떨어져도 출근을 해야 하는구나', '웹소설', '카카오페이지', 'https://page.kakao.com/content/65171279/', false, 407::int, '{월,화,수,목,금}'::text[], '2026-08-11'::date, true, '2026-08-12'::date, null::date, '2026-12-22'::date, null),
  ('전생자 생활백서', '웹소설', '카카오페이지', 'https://page.kakao.com/content/66186660/', true, 686::int, '{}'::text[], '2026-09-19'::date, false, null::date, null::date, '2026-12-22'::date, null),
  ('전생자 생활백서', '웹소설', '리디북스', 'https://ridibooks.com/books/2107169625', true, 686::int, '{}'::text[], '2026-09-19'::date, false, null::date, null::date, '2026-12-22'::date, null),
  ('이세계 착각 헌터', '웹툰', '리디북스', 'https://ridibooks.com/books/5289000001', false, 111::int, '{토}'::text[], '2026-12-18'::date, false, null::date, null::date, '2026-12-22'::date, '총112 / 시즌 3시작'),
  ('이세계 착각 헌터', '웹소설', '리디북스', 'https://ridibooks.com/books/5211000001', true, 598::int, '{}'::text[], '2025-12-14'::date, false, null::date, null::date, '2026-12-22'::date, '본편589+에필5'),
  ('이번 생은 가주가 되겠습니다', '웹소설', '카카오페이지', 'https://page.kakao.com/content/52903324', false, 314::int, '{수,금}'::text[], '2022-01-12'::date, true, '2022-01-12'::date, null::date, '2026-12-22'::date, '본편256+외전56'),
  ('이번 생은 가주가 되겠습니다', '웹소설', '네이버 시리즈', 'https://series.naver.com/novel/detail.series?productNo=9235541', true, 314::int, '{}'::text[], '2022-01-12'::date, false, null::date, null::date, '2026-12-22'::date, '본편256+외전56'),
  ('이번 생은 가주가 되겠습니다', '웹소설', '리디북스', 'https://ridibooks.com/books/777154210', true, 256::int, '{}'::text[], '2025-05-12'::date, false, null::date, null::date, '2026-12-22'::date, '본편256'),
  ('이번 생은 가주가 되겠습니다', '웹툰', '카카오페이지', 'https://page.kakao.com/content/56566288', false, 245::int, '{월}'::text[], '2026-12-20'::date, false, null::date, null::date, '2026-12-22'::date, '총246'),
  ('빙의자를 위한 특혜', '웹소설', '카카오페이지', 'https://page.kakao.com/content/56908119/', true, 543::int, '{}'::text[], '2024-06-08'::date, false, null::date, null::date, '2026-12-22'::date, null),
  ('빙의자를 위한 특혜 [외전] [특별판]', '웹소설', '카카오페이지', 'https://page.kakao.com/content/67879547', true, 9::int, '{}'::text[], '2025-10-25'::date, false, null::date, null::date, '2026-12-22'::date, null),
  ('빙의자를 위한 특혜', '웹툰', '카카오페이지', 'https://page.kakao.com/content/59071959', false, 147::int, '{일}'::text[], '2025-09-05'::date, true, '2025-09-05'::date, null::date, '2026-12-22'::date, '총148 / 시즌4 완결'),
  ('남편을 내 편으로 만드는 방법', '웹툰', '카카오페이지', 'https://page.kakao.com/content/57854767', false, 137::int, '{목}'::text[], '2026-02-11'::date, true, '2026-02-11'::date, '2026-12-20'::date, '2026-12-22'::date, '시즌3 완결'),
  ('남편을 내 편으로 만드는 방법', '웹소설', '카카오페이지', 'https://page.kakao.com/content/54179700', true, 157::int, '{}'::text[], '2020-04-17'::date, false, null::date, null::date, '2026-12-22'::date, '본편142+외전15'),
  ('남편을 내 편으로 만드는 방법', '웹소설', '네이버 시리즈', 'https://series.naver.com/novel/detail.series?productNo=6605832', true, 157::int, '{}'::text[], '2020-04-17'::date, false, null::date, null::date, '2026-12-22'::date, '본편142+외전15'),
  ('히어로즈 플랜비', '웹툰', '레진코믹스', 'https://www.lezhin.com/ko/comic/planb', true, 441::int, '{}'::text[], '2026-02-13'::date, false, null::date, null::date, '2026-12-22'::date, '본편435'),
  ('박한후의 매니저', '웹툰', '카카오페이지', 'https://page.kakao.com/content/55965868', true, 76::int, '{}'::text[], '2021-12-26'::date, false, null::date, null::date, '2026-12-22'::date, '완결 후 업데이트로 연재처마다 날짜 다름'),
  ('박한후의 매니저', '웹툰', '리디북스', 'https://ridibooks.com/books/1746019139', true, 76::int, '{}'::text[], '2021-12-26'::date, false, null::date, null::date, '2026-12-22'::date, '완결 후 업데이트로 연재처마다 날짜 다름'),
  ('박한후의 매니저', '웹툰', '푸딩툰', 'https://www.puddingtoon.com/voice-toon/14', true, 76::int, '{}'::text[], '2021-12-26'::date, false, null::date, null::date, '2026-12-22'::date, '완결 후 업데이트로 연재처마다 날짜 다름'),
  ('박한후의 매니저', '웹툰', '레진코믹스', 'https://www.lezhin.com/ko/comic/parkhanhus_manager', true, 76::int, '{}'::text[], '2021-12-26'::date, false, null::date, null::date, '2026-12-22'::date, '완결 후 업데이트로 연재처마다 날짜 다름'),
  ('박한후의 매니저', '웹툰', '네이버 시리즈', 'https://series.naver.com/comic/detail.series?productNo=9309847', true, 76::int, '{}'::text[], '2021-12-26'::date, false, null::date, null::date, '2026-12-22'::date, '완결 후 업데이트로 연재처마다 날짜 다름'),
  ('박한후의 매니저', '웹툰', '미스터블루', 'https://m.mrblue.com/webtoon/detail/wt_000055382', true, 76::int, '{}'::text[], '2021-12-26'::date, false, null::date, null::date, '2026-12-22'::date, '완결 후 업데이트로 연재처마다 날짜 다름'),
  ('남주의 첫날밤을 가져가버렸다', '웹소설', '네이버 시리즈', 'https://series.naver.com/novel/detail.series?productNo=3990680', true, 123::int, '{}'::text[], '2019-10-11'::date, false, null::date, null::date, '2026-12-22'::date, '본편100+외전23'),
  ('남주의 첫날밤을 가져가버렸다', '웹툰', '네이버 시리즈', 'https://series.naver.com/comic/detail.series?productNo=5188165', true, 103::int, '{}'::text[], '2022-08-09'::date, false, null::date, null::date, '2026-12-22'::date, '본편84+외전18'),
  ('남주의 첫날밤을 가져가버렸다', '웹툰', '레진코믹스', 'https://www.lezhin.com/ko/comic/namju_cheotnalbam', true, 103::int, '{}'::text[], '2022-08-09'::date, false, null::date, null::date, '2026-12-22'::date, '본편84+외전18'),
  ('남주의 첫날밤을 가져가버렸다', '웹툰', '리디북스', 'https://ridibooks.com/books/1180014120', true, 103::int, '{}'::text[], '2022-08-09'::date, false, null::date, null::date, '2026-12-22'::date, '본편84+외전18'),
  ('백작가의 망나니가 되었다', '웹소설', '카카오페이지', 'https://page.kakao.com/content/51863028/', false, 1467::int, '{월,수,금}'::text[], '2026-12-18'::date, false, null::date, null::date, '2026-12-22'::date, null),
  ('백작가의 망나니가 되었다', '웹소설', '문피아', 'https://www.munpia.com/novel/detail/113612', false, 1467::int, '{월,수,금}'::text[], '2026-12-18'::date, false, null::date, null::date, '2026-12-22'::date, null),
  ('백작가의 망나니가 되었다', '웹소설', '네이버 시리즈', 'https://series.naver.com/novel/detail.series?productNo=3522708', false, 1467::int, '{월,수,금}'::text[], '2026-12-18'::date, false, null::date, null::date, '2026-12-22'::date, null),
  ('백작가의 망나니가 되었다', '웹소설', '원스토리', 'https://onestory.co.kr/detail/H034516792', false, 1467::int, '{월,수,금}'::text[], '2026-12-18'::date, false, null::date, null::date, '2026-12-22'::date, null),
  ('백작가의 망나니가 되었다', '웹소설', '리디북스', 'https://ridibooks.com/books/875103701', false, 1467::int, '{월,수,금}'::text[], '2026-12-18'::date, false, null::date, null::date, '2026-12-22'::date, null),
  ('백작가의 망나니가 되었다', '웹소설', '조아라', 'https://www.joara.com/book/1322296', false, 1467::int, '{월,수,금}'::text[], '2026-12-18'::date, false, null::date, null::date, '2026-12-22'::date, null),
  ('백작가의 망나니가 되었다', '웹소설', '미스터블루', 'https://www.mrblue.com/novel/chungeoram0485', false, 1467::int, '{월,수,금}'::text[], '2026-12-18'::date, false, null::date, null::date, '2026-12-22'::date, null),
  ('백작가의 망나니가 되었다', '웹소설', '북큐브', 'https://www.bookcube.com/novel/detail.asp?serial_num=se4745', false, 1467::int, '{월,수,금}'::text[], '2026-12-18'::date, false, null::date, null::date, '2026-12-22'::date, null),
  ('백작가의 망나니가 되었다', '웹툰', '카카오페이지', 'https://page.kakao.com/content/55553244/', false, 199::int, '{금}'::text[], '2026-12-17'::date, false, null::date, null::date, '2026-12-22'::date, '총201')
) as x(title, kind, platform, url, is_completed, total_episodes, serial_days,
       latest_episode_date, on_official_hiatus, hiatus_started_on, hiatus_ends_on, checked_on, admin_note)
join public.works w on w.title = x.title and w.kind = x.kind
join public.platforms p on p.name = x.platform
on conflict (work_id, platform_id) do update set
  url = excluded.url, is_completed = excluded.is_completed, total_episodes = excluded.total_episodes,
  serial_days = excluded.serial_days, latest_episode_date = excluded.latest_episode_date,
  on_official_hiatus = excluded.on_official_hiatus, hiatus_started_on = excluded.hiatus_started_on,
  hiatus_ends_on = excluded.hiatus_ends_on, checked_on = excluded.checked_on,
  admin_note = coalesce(excluded.admin_note, public.work_platforms.admin_note)
where public.work_platforms.checked_on is null or excluded.checked_on >= public.work_platforms.checked_on;

-- 표지 (S23): 표지 주소를 적은 줄의 연재처가 표지 출처. 이미 있는 작품도 표지만 채운다
update public.works w set cover_url = x.cover_url, cover_platform_id = p.id
from (values
  ('악녀를 구매해 주셔서 감사합니다', '웹소설', '네이버 시리즈', 'https://comicthumb-phinf.pstatic.net/20241126_134/pocket_1732602430315DuiI0_JPEG/%BE%C7%B3%E0%B8%A6%B1%B8%B8%C5%C7%D8%C1%D6%BC%C5%BC%AD%B0%A8%BB%E7%C7%D5%B4%CF%B4%D9.jpg?type=m480'),
  ('악녀를 구매해 주셔서 감사합니다', '웹툰', '네이버 웹툰', 'https://shared-comic.pstatic.net/thumb/webtoon/857026/thumbnail/thumbnail_IMAG21_be1cc171-1ee0-4b9c-b0fc-26d960d065ef.jpg'),
  ('천마는 평범하게 살 수 없다', '웹소설', '네이버 시리즈', 'https://comicthumb-phinf.pstatic.net/20240523_1/pocket_1716436013527PvyYQ_JPEG/cover.jpg?type=m480'),
  ('천마는 평범하게 살 수 없다', '웹툰', '네이버 웹툰', 'https://shared-comic.pstatic.net/thumb/webtoon/774358/thumbnail/thumbnail_IMAG21_ddaf1152-d535-4d0d-b7b5-b46c0d3cd01c.jpg'),
  ('화산귀환', '웹소설', '네이버 시리즈', 'https://comicthumb-phinf.pstatic.net/20260526_138/pocket_1779771698447wx7hj_JPEG/%C3%B5%B8%B6%C7%A5%C1%F6%28850x1250%29.jpg?type=m480'),
  ('화산귀환 특별 외전', '웹소설', '네이버 시리즈', 'https://comicthumb-phinf.pstatic.net/20260417_198/pocket_1776412136365rIWwq_JPEG/%C8%AD%BB%EA%B1%CD%C8%AF_%C6%AF%BA%B0%BF%DC%C0%FC-850x1250.jpg?type=m480'),
  ('화산귀환', '웹툰', '네이버 웹툰', 'https://shared-comic.pstatic.net/thumb/webtoon/769209/thumbnail/thumbnail_IMAG21_3511dcdd-6e33-4171-8839-598d6d266215.jpg'),
  ('폐업 직전 한의사는 전생에 신의였다', '웹소설', '네이버 시리즈', 'https://comicthumb-phinf.pstatic.net/20261203_64/pocket_1796271338969Y9gi2_JPEG/JHS_%C6%F3%BE%F7_%C1%F7%C0%FC_%C7%D1%C0%C7%BB%E7%B4%C2_%C0%FC%BB%FD%BF%A1_%BD%C5%C0%C7%BF%B4%B4%D9_%C1%A6%C3%E2%BF%EB.jpg?type=m480'),
  ('전지적 독자 시점', '웹소설', '네이버 시리즈', 'https://comicthumb-phinf.pstatic.net/20240923_73/pocket_1727093041081qbTh5_JPEG/cover4.jpg?type=m480'),
  ('전지적 독자 시점', '웹툰', '네이버 웹툰', 'https://shared-comic.pstatic.net/thumb/webtoon/747269/thumbnail/thumbnail_IMAG21_f487b8a6-b31e-4651-b76b-796de5a981c6.jpg'),
  ('폭군 아빠들 때문에 폐업합니다', '웹소설', '카카오페이지', 'https://page-images.kakaoentcdn.com/download/resource?kid=l8Dvm/hyQ9RC7Lzo/r7fl6m9k7Iqe7Q1fPhFAlK&filename=o1/dims/resize/384'),
  ('폭군 아빠들 때문에 폐업합니다', '웹툰', '카카오페이지', 'https://page-images.kakaoentcdn.com/download/resource?kid=2RMFz/hAL17pt5AN/haJOK3aTbYh1kiP0W9BfY0&filename=o1/dims/resize/384'),
  ('내가 키운 S급들', '웹소설', '네이버 시리즈', 'https://comicthumb-phinf.pstatic.net/20220607_2/pocket_1654590840362zXuI5_JPEG/Sgrade.jpg?type=m260'),
  ('내가 키운 S급들', '웹툰', '네이버 웹툰', 'https://shared-comic.pstatic.net/thumb/webtoon/784248/thumbnail/thumbnail_IMAG21_5ec2a5b8-167a-497b-8316-5bb38abe6f74.jpg'),
  ('갓 오브 하이스쿨', '웹툰', '네이버 웹툰', 'https://shared-comic.pstatic.net/thumb/webtoon/318995/thumbnail/thumbnail_IMAG21_38f18e00-09f2-4a0c-b36a-3aa56dfe0b3b.jpg'),
  ('나 혼자 탑에서 농사', '웹소설', '네이버 시리즈', 'https://comicthumb-phinf.pstatic.net/20231023_238/pocket_1698047369399hTxDo_JPEG/482084.jpg?type=m260'),
  ('나 혼자 탑에서 농사', '웹툰', '네이버 웹툰', 'https://shared-comic.pstatic.net/thumb/webtoon/808389/thumbnail/thumbnail_IMAG21_b429c638-a6df-470d-bbb0-7c6dce13813b.jpg'),
  ('록사나 : 여주인공의 오빠를 지키는 방법', '웹툰', '리디북스', 'https://img.ridicdn.net/cover/4921003375/xxlarge#1'),
  ('여주인공의 오빠를 지키는 방법', '웹소설', '카카오페이지', 'https://page-images.kakaoentcdn.com/download/resource?kid=0nRTB/hyATp9Y7UH/MzbRkgWIfzS9Nrf77K5EY1&filename=o1/dims/resize/384'),
  ('국경의 아샤', '웹툰', '리디북스', 'https://img.ridicdn.net/cover/4158001339/xxlarge#1'),
  ('안녕, 나의 폐하', '웹툰', '리디북스', 'https://img.ridicdn.net/cover/777191810/xxlarge#1'),
  ('아르카디아', '웹툰', '리디북스', 'https://img.ridicdn.net/cover/297094530/xxlarge#1'),
  ('아르카디아', '웹소설', '리디북스', 'https://img.ridicdn.net/cover/3551000010/xxlarge#1'),
  ('메리 배드 엔딩을 위한 공략집', '웹소설', '리디북스', 'https://img.ridicdn.net/cover/1239011972/xxlarge#1'),
  ('메리 배드 엔딩을 위한 공략집', '웹툰', '리디북스', 'https://img.ridicdn.net/cover/3092056675/xxlarge#1'),
  ('쓰레기의 사정', '웹툰', '리디북스', 'https://img.ridicdn.net/cover/5719000145/xxlarge#1'),
  ('쓰레기의 사정', '웹소설', '리디북스', 'https://img.ridicdn.net/cover/4763000003/xxlarge#1'),
  ('플레이어로 살아남는 방법', '웹소설', '리디북스', 'https://img.ridicdn.net/cover/2336004237/xxlarge#1'),
  ('플레이어로 살아남는 방법(외전)', '웹소설', '리디북스', 'https://img.ridicdn.net/cover/2336006623/xxlarge#1'),
  ('플레이어로 살아남는 방법(외전)', '웹툰', '리디북스', 'https://img.ridicdn.net/cover/5922000217/xxlarge#1'),
  ('괴담에 떨어져도 출근을 해야 하는구나', '웹소설', '카카오페이지', 'https://page-images.kakaoentcdn.com/download/resource?kid=5oIxI/dJMcafAt0tk/JNjUDemODsPkOiHKChxAZ1&filename=o1/dims/resize/384'),
  ('전생자 생활백서', '웹소설', '카카오페이지', 'https://page-images.kakaoentcdn.com/download/resource?kid=vKkI8/hAKLEbrDBq/ubE7Tl9fHu4k5YOUxQ3wj1&filename=o1/dims/resize/384'),
  ('이세계 착각 헌터', '웹툰', '리디북스', 'https://img.ridicdn.net/cover/5289000149/xxlarge#1'),
  ('이세계 착각 헌터', '웹소설', '리디북스', 'https://img.ridicdn.net/cover/5211000001/xxlarge#1'),
  ('이번 생은 가주가 되겠습니다', '웹소설', '카카오페이지', 'https://page-images.kakaoentcdn.com/download/resource?kid=b9Vx9a/hySXGzS16M/jVvcgEbkThb6AFLijCfgxK&filename=o1/dims/resize/384'),
  ('이번 생은 가주가 되겠습니다', '웹툰', '카카오페이지', 'https://page-images.kakaoentcdn.com/download/resource?kid=SOvFC/dJMcaaUVxKE/TFaVuMuu4rut6IJw9C7UxK&filename=o1/dims/resize/384'),
  ('빙의자를 위한 특혜', '웹소설', '카카오페이지', 'https://page-images.kakaoentcdn.com/download/resource?kid=fI6UJ/hAJrQxx7P3/c5mhUkTnsb51YlBtgag5Sk&filename=o1/dims/resize/384'),
  ('빙의자를 위한 특혜 [외전] [특별판]', '웹소설', '카카오페이지', 'https://page-images.kakaoentcdn.com/download/resource?kid=ggszf/dJMb9NhtOKA/xFkn3kdt0W2po6t0tbdB90&filename=o1/dims/resize/384'),
  ('빙의자를 위한 특혜', '웹툰', '카카오페이지', 'https://page-images.kakaoentcdn.com/download/resource?kid=im61X/dJMb9WSYDRK/3bIXfcs72K79ezJ784PckK&filename=o1/dims/resize/384'),
  ('남편을 내 편으로 만드는 방법', '웹툰', '카카오페이지', 'https://page-images.kakaoentcdn.com/download/resource?kid=ik6AD/dJMcajx0ZAQ/j0WnOIyKV3yhrZ2pdZsirK&filename=o1/dims/resize/384'),
  ('남편을 내 편으로 만드는 방법', '웹소설', '카카오페이지', 'https://page-images.kakaoentcdn.com/download/resource?kid=beIzcb/hyATyzj1Uz/Vhg1u9ZNW1WvHDzQ7qHLhk&filename=o1/dims/resize/384'),
  ('히어로즈 플랜비', '웹툰', '레진코믹스', 'https://ccdn.lezhin.com/v2/comics/312/images/tall.jpg?updated=1785903931460'),
  ('박한후의 매니저', '웹툰', '리디북스', 'https://img.ridicdn.net/cover/1746019139/xxlarge#1'),
  ('남주의 첫날밤을 가져가버렸다', '웹소설', '네이버 시리즈', 'https://comicthumb-phinf.pstatic.net/20190225_254/pocket_1551055584612C4urb_JPEG/_-_.jpg?type=m480'),
  ('남주의 첫날밤을 가져가버렸다', '웹툰', '네이버 시리즈', 'https://comicthumb-phinf.pstatic.net/20200707_135/pocket_1594105677773xvC6m_JPEG/__690x100.jpg?type=m480'),
  ('백작가의 망나니가 되었다', '웹소설', '카카오페이지', 'https://page-images.kakaoentcdn.com/download/resource?kid=Crp7Y/dJMb9VzDmqd/JGRaLSNEFOXBtyk7qYmKpk&filename=o1/dims/resize/384'),
  ('백작가의 망나니가 되었다', '웹툰', '카카오페이지', 'https://page-images.kakaoentcdn.com/download/resource?kid=ooxqn/dJMcag6ypQJ/ZtCKlS9BZj4eGpr43OwXJ1&filename=o1/dims/resize/384')
) as x(title, kind, platform, cover_url)
join public.platforms p on p.name = x.platform
where w.title = x.title and w.kind = x.kind
  and (w.cover_url is distinct from x.cover_url or w.cover_platform_id is distinct from p.id);

-- 줄거리 (S26): 줄거리를 적은 줄의 연재처가 출처. 이미 있는 작품도 줄거리만 채운다
update public.works w set synopsis = x.synopsis, synopsis_platform_id = p.id
from (values
  ('악녀를 구매해 주셔서 감사합니다', '웹소설', '네이버 시리즈', '“내가 왜 200골드야! 거지들아!”

악행을 일삼다가 집안의 몰락과 함께 노예로 전락한 악녀, 벨락쉬나.
비천한 노예가 되어 노예 시장에 선 것만도 죽고 싶을 지경인데,
주인님이라는 놈이 하는 소리가 걸작이다.

“나와 잠자리하고, 아이를 임신하고, 출산하는 것.
그게 너의 용도다.”

응. 내 인생은 끝났구나.
악녀에게 어울리는 배드 엔딩 중의 배드 엔딩…… 이라고 생각했는데.

“말 먹이로 쓰는 귀리 비스킷이 이것보다 낫겠군.”
“어떻게 나한테 중고 드레스를 입힐 생각을 할 수가 있죠?”
“또 같은 실수를 하면 채찍질을 해 줄 테니 그리 알아라!”

패악을 부리면 부릴수록.

“치아가 아주 튼튼하세요! 그 딱딱한 워터 비스킷을 와그작와그작 씹던걸요.”
“가시 돋친 잡초 같은 영애라니! 북부에 잘 어울리세요!”
“저희들은 딱, 레이디 같은 안주인을 모시고 싶었답니다!”

사람들이 나를 따른다……?
도대체 왜?!'),
  ('악녀를 구매해 주셔서 감사합니다', '웹툰', '네이버 웹툰', '"내가 왜 200골드야! 거지들아!"

악녀라는 이름값을 하다 하루아침에 노예 시장에 선 벨락쉬나.
그녀를 사 간 북부의 주인은 자신과 결혼하는 것만이 그녀의 용도라 선언한다.

어차피 끝난 인생, 마음껏 패악이나 부려 보자 했건만...

"저희들은 딱, 레이디 같은 안주인을 모시고 싶었답니다!"
북부 사람들의 반응이 어딘가 이상하다!

#로맨스
#능력녀
#로맨틱코미디
#악녀
#계약연애
#직진남
#인외존재
#로판
#소설원작'),
  ('천마는 평범하게 살 수 없다', '웹소설', '네이버 시리즈', '천마 백중혁, 드미트리 가문의 장남으로 눈을 뜨다.
드미트리의 얼간이, 차남에게 밀린 장남.
세간의 평판은 중요하지 않다.
천마, 아니, 로만 드미트리는 앞으로 평범하게 살 수 없다.
압도하는 천마 판타지!

#판타지
#천마
#소설원작'),
  ('천마는 평범하게 살 수 없다', '웹툰', '네이버 웹툰', '천마 백중혁, 드미트리 가문의 장남으로 눈을 뜨다.
드미트리의 얼간이, 차남에게 밀린 장남.
세간의 평판은 중요하지 않다.
천마, 아니, 로만 드미트리는 앞으로 평범하게 살 수 없다.
압도하는 천마 판타지!

#판타지
#천마
#소설원작'),
  ('화산귀환', '웹소설', '네이버 시리즈', '대 화산파 13대 제자. 천하삼대검수(天下三代劍手). 매화검존(梅花劍尊) 청명(靑明)
천하를 혼란에 빠뜨린 고금제일마 천마(天魔)의 목을 치고 십만대산의 정상에서 영면. 백 년의 시간을 뛰어넘어 아이의 몸으로 다시 살아나다.

그런데...... 뭐? 화산이 망해? 이게 뭔 개소리야!?
망했으면 살려야 하는 게 인지상정.

"망해? 내가 있는데? 누구 맘대로!"

언제고 매화는 지기 마련.
하지만 시린 겨울이 지나고 봄이 오면 매화는 다시 만산에 흐드러지게 피어난다.

"그런데 화산이 다시 살기 전에 내가 먼저 뒈지겠다! 망해도 적당히 망해야지, 이놈들아!"

쫄딱 망해버린 화산파를 살리기 위한 매화검존 청명의 고군분투가 시작된다.'),
  ('화산귀환 특별 외전', '웹소설', '네이버 시리즈', '대화산파 십삼 대 제자. 천하삼대검수 매화검존 청명.
백 년의 시간을 뛰어넘어 아이의 몸으로 살아난 뒤, 쫄딱 망해 버린 화산파를 다시 살려 놓았는데......

어……. 장문사형? 사형 집 망했다는데?

이번엔 몰락해 버린 장문사형, 청문의 가문을 살리기 위한 청명의 고군분투가 시작된다.'),
  ('화산귀환', '웹툰', '네이버 웹툰', '대 화산파 13대 제자.천하삼대검수 매화검존 청명.
천하를 혼란에 빠뜨린 고금제일마 천마의 목을 치고 십만대산의 정상에서 영면.
백 년의 시간을 뛰어넘어 아이의 몸으로 다시 살아나다.
......뭐? 화산이 망해? 이게 뭔 개소리야!?

#무협/사극
#명작
#개그
#세계관
#동양풍판타지
#회귀
#힘숨찐
#판무
#이세계
#먼치킨
#소설원작'),
  ('폐업 직전 한의사는 전생에 신의였다', '웹소설', '네이버 시리즈', '유튜브를 보다 전생 체험을 했는데 신의였던 전생이 떠올랐다.

#현대판타지
#무협
#천재
#전생
#환생
#힐링
#한의사
#각성'),
  ('전지적 독자 시점', '웹소설', '네이버 시리즈', '[오직 나만이, 이 세계의 결말을 알고 있다.]
무려 3149편에 달하는 장편 판타지 소설, ''멸망한 세계에서 살아남는 세 가지 방법''이 현실이 되어버렸다.
그리고 그 작품을 완독한 이는 단 한 명뿐이었다.'),
  ('전지적 독자 시점', '웹툰', '네이버 웹툰', '이건 내가 아는 그 전개다''
한순간에 세계가 멸망하고, 새로운 세상이 펼쳐졌다.
오직 나만이 완주했던 소설 세계에서 평범했던 독자의 새로운 삶이 시작된다.

#판타지
#레드아이스 스튜디오
#게임
#세계관
#아포칼립스
#게임판타지
#헌터물
#이능력배틀물
#먼치킨
#구원서사
#소설원작'),
  ('폭군 아빠들 때문에 폐업합니다', '웹소설', '카카오페이지', '폭군이라고 불리는 제국의 황제,
신전 건립 이래 피도 눈물도 없다는 철혈의 대신관,
역대 가장 강한 대마법사라는 마탑주,
뒷세계를 지배하는 흑막 공작까지.

언제부터 세상에 딸 바보들이 이렇게 많아졌어?
이 미친 인간들은 왜 하루도 빠짐없이 기상천외한 물건을 주문하는 거냐고!

“아바마마의 환심을 사야 해요. 그래야…, 절 죽이지 않을 거예여.”
“난중에 팔묜 돈 대는 거여. 저는 돈 모아서 이 집을 나갈꼬예여.”
“언니, 어떻게 하면 그 애를 엿 먹일 수 있을까요?”
“요런 채고급 다이몽이 이쓰면 머합미까? 이미 결말은 정해져 있는걸….”

그리고 그 자식들은 하나같이 왜 이렇게 난해한 것인지.
나는 폭주하는 주문과 각종 협박, 난해한 아이들을 견디지 못하고
3대째 이어져 오던 장난감 공방을 폐업하기로 했다.

그러나 공방을 불태운 다음 날,
“절대 불에 타지 않는 나무로 만들어진 새 공방입니다, 사장님.”
다섯 번째 공방이 눈앞에서 번쩍거렸다.

*

"내 딸 못살리면 너도 죽는다"에서 "너"에 대한 얘기는 왜 없었을까?
권력자들의 돈지랄로 인해 정해진 기일에 완벽한 물건을 만들어야 하는 소시민 여주의 애환이 담긴,

하라쇼 장편 로맨스 판타지 <폭군 아빠들 때문에 폐업합니다!>

#나름_역하렘'),
  ('폭군 아빠들 때문에 폐업합니다', '웹툰', '카카오페이지', '폭군이라고 불리는 제국의 황제,
신전 건립 이래 피도 눈물도 없다는 철혈의 대신관,
역대 가장 강한 대마법사라는 마탑주,
뒷세계를 지배하는 흑막 공작까지.

언제부터 세상에 딸 바보들이 이렇게 많아졌어?
이 미친 인간들은 왜 하루도 빠짐없이 기상천외한 물건을 주문하는 거냐고!

“아바마마의 환심을 사야 해요. 그래야…, 절 죽이지 않을 거예여.”
“난중에 팔묜 돈 대는 거여. 저는 돈 모아서 이 집을 나갈꼬예여.”
“언니, 어떻게 하면 그 애를 엿 먹일 수 있을까요?”
“요런 채고급 다이몽이 이쓰면 머합미까? 이미 결말은 정해져 있는걸….”

그리고 그 자식들은 하나같이 왜 이렇게 난해한 것인지.
나는 폭주하는 주문과 각종 협박, 난해한 아이들을 견디지 못하고
3대째 이어져 오던 장난감 공방을 폐업하기로 했다.

그러나 공방을 불태운 다음 날,
“절대 불에 타지 않는 나무로 만들어진 새 공방입니다, 사장님.”
다섯 번째 공방이 눈앞에서 번쩍거렸다.

*

"내 딸 못살리면 너도 죽는다"에서 "너"에 대한 얘기는 왜 없었을까?
권력자들의 돈지랄로 인해 정해진 기일에 완벽한 물건을 만들어야 하는 소시민 여주의 애환이 담긴,

하라쇼 장편 로맨스 판타지 <폭군 아빠들 때문에 폐업합니다!>

#나름_역하렘'),
  ('내가 키운 S급들', '웹소설', '네이버 시리즈', 'F급 헌터.

그것도 잘나가는 S급 동생 발목이나 잡는 쓸모없고 찌질한 F급 형.

개판 된 인생 대충 살다가 결국 동생 목숨까지 잡아먹고 회귀한 내게 주어진 칭호,

''완벽한 양육자''.

그래, 이번에는 나대지 말고 얌전히 잘난놈들 뒷바라지나 해 주자.

라고 생각했는데, S급들이 좀 이상하다.'),
  ('내가 키운 S급들', '웹툰', '네이버 웹툰', 'F급 헌터.
그것도 잘나가는 S급 동생 발목이나 잡는 쓸모없고 찌질한 F급 형.
개판된 인생 대충 살다가 결국 동생 목숨까지 잡아먹고 회귀한 내게 주어진 칭호,
''완벽한 양육자''.
그래, 이번에는 나대지 말고 얌전히 잘난놈들 뒷바라지나 해 주자.
라고 생각했는데, S급들이 좀 이상하다.

#판타지
#현대판타지
#현대
#상태창
#크리처
#우정
#던전물
#세계관
#회귀
#헌터물
#이능력배틀물
#먼치킨
#소설원작'),
  ('갓 오브 하이스쿨', '웹툰', '네이버 웹툰', '전국, 전세계 고등학생 중 가장 쎈 녀석을 뽑는 대회가 열린다.
허구 100% 막장 액션의 끝!! 기대하시라!!!

#판타지
#몰아보기
#명작
#이능력배틀물
#먼치킨
#완결판타지'),
  ('나 혼자 탑에서 농사', '웹소설', '네이버 시리즈', '[2022 지상최대 웹소설 공모전 최우수상]

탑에 조난당했다.
나 구해줄 사람?'),
  ('나 혼자 탑에서 농사', '웹툰', '네이버 웹툰', '어느 날 갑자기 도시에 나타난 정체불명의 탑.
사람들은 그곳을 던전이라고 부르기로 했다.
그리고 그곳은 험한 지형과 위험한 몬스터들로 가득했지만
수많은 보물이 기다리는 기회의 땅이기도 하다.
평범한 삶을 살고 있던 청년 세준은 우연한 기회로
던전에 초대받게 되고 자신도 부자가 될 생각에 기뻤지만
어딘지 알 수 없는 탑의 숨겨진 공간에 조난당하고 만다.
가진 거라곤 씨앗 몇 개와 몸뚱어리뿐.
이제 세준은 농사를 짓고, 자원을 수집하며
자신만의 생존 전략을 모색해야만 한다!

#판타지
#농사
#가족
#판타지
#지금추천작
#무해한
#햇살캐
#힐링'),
  ('록사나 : 여주인공의 오빠를 지키는 방법', '웹툰', '리디북스', '어쩌다 보니 19금 역하렘 소설에 빙의했다.
문제는 내가 악역 서브남의 누나가 되었다는 건데...
망할 아버지가 기어이 여자 주인공의 오빠를 납치해 왔다.

이제 여주인공의 가문에 복수 당해 몰락할 일만 남은 건가.
아아, 데드 플래그 피하기 진짜 힘들다.

"이번 장난감에는 저도 흥미가 있어요."

오빠, 이렇게 된 이상 내가 지켜줄게요.
그러니까 이 은혜는 나중에 꼭 갚아요, 알았죠?'),
  ('여주인공의 오빠를 지키는 방법', '웹소설', '카카오페이지', '어쩌다보니 19금 역하렘 소설에 빙의했다.
문제는 내가 악역 서브남의 누나가 되었다는 건데…
망할 아버지가 기어이 여자 주인공의 오빠를 납치해 왔다.

이제 여주인공 가문에 복수 당해 몰락할 일만 남은 건가.
아아, 데드 플래그 피하기 진짜 힘들다.

“이번 장난감에는 저도 흥미가 있어요.”

오빠, 이렇게 된 이상 내가 지켜줄게요.
그러니까 이 은혜는 나중에 꼭 갚아요, 알았죠?'),
  ('국경의 아샤', '웹툰', '리디북스', '“태어난 왕녀가 국왕을 죽일 것이다.”
예언 속에 태어난 왕녀 르네는 왕대비의 학대와 아버지의 죽음을 겪은 끝에 왕궁에서 쫓겨난다.
죽음의 위기에 처한 르네를 구한 것은 국경의 부족민 에던.
에던은 르네에게 새로운 이름과, 새로운 삶을 선물한다.

르네는 부족에서 점차 사랑을 알게 되며 행복한 나날을 보낸다. 하지만 성년이 된 그녀 앞에 아버지 죽음의 진실과 새로운 위협이 다가오는데…

과연 르네는 사랑과 진실을 모두 지켜낼 수 있을까?'),
  ('안녕, 나의 폐하', '웹툰', '리디북스', '고대 이집트에 관심이 많은 의대생 장이현.
그는 유적을 보기 위해 이집트로 답사를 떠났다가
넓은 유적에서 길을 잃고 도굴꾼들과 맞닥뜨리게 된다.
이현은 그들에게 붙잡혀 석관 안에 갇히게 되었지만
숨 막히는 위기 속에서 가까스로 탈출에 성공한다.
그리고 석관 앞에 서 있던, 마치 살아 숨 쉬는 것 같은 조각상과 마주하게 되는데.
넋을 잃고 조각상을 바라보던 이현은 곧 정신을 차리고 길을 찾아 헤매지만
머지않아 또다시 도굴꾼들과 마주치고 만다.
결국 수적으로도 체력적으로도 싸움에서 밀리던 절체절명의 순간
이현의 눈앞에서 그 ‘석상’이 살아 숨 쉬며 다가오는데……!

“당신이 ‘폭군’이라 불려도 난 포기하지 않아.
이번에야말로 당신을 지킬 거야!”

신비로운 고대 이집트로 타임 슬립,
그곳에서 펼쳐지는 매력적인 이야기가 지금 시작됩니다!'),
  ('아르카디아', '웹툰', '리디북스', '실종된 할머니를 찾기 위해 고향에 돌아온 반 클라크. 그에게 수상한 임무가 주어진다.

1년간 ‘그것’을 아무에게도 뺏기지 않고 지킬 것.

할머니가 쪽지와 함께 맡긴 미심쩍은 세포는 예상과 달리 기함할 속도로 자라나고,
반은 임무 완수 시에 주어질 백만 달러만 보고 베이비시터의 길에 뛰어든다. 그런데 이게 무슨 일인가.

“그럼 가르쳐 줘.”
“어?”
“글 가르쳐 준 것처럼, 키스도 가르쳐 줘.”

무럭무럭 자라난 디아가 배은망덕한 접근을 하기 시작한다.

“나 반이 처음이야. 따먹으면 반도 좋을 텐데.”
“…너 뭐라고 했냐?”
“나 어려. 탱탱하고 힘도 좋아. 거기도 크고. 크면 좋다고….”

새파랗게 어린 디아의 저돌적인 공격에 반은 어처구니없으면서도 혼란스럽다.
제 손으로 키운 소년의 유혹을 거듭 거부하나 이끌리는 마음을 감출 수 없다.
마침내 디아를 보내야 할 시기가 다가오고, 반은 갈림길에 선다.
백만 달러냐, 소년이냐.
둘 중 하나를 선택해야 하는 반의 갈등은 깊어지는데….'),
  ('아르카디아', '웹소설', '리디북스', '실종된 할머니를 찾기 위해 고향에 돌아온 반 클라크. 그에게 수상한 임무가 주어진다.

1년간 ‘그것’을 아무에게도 뺏기지 않고 지킬 것.

할머니가 쪽지와 함께 맡긴 미심쩍은 세포는 예상과 달리 기함할 속도로 자라나고, 반은 임무 완수 시에 주어질 백만 달러만 보고 베이비시터의 길에 뛰어든다. 그런데 이게 무슨 일인가.

“그럼 가르쳐 줘.”
“어?”
“글 가르쳐 준 것처럼, 키스도 가르쳐 줘.”

무럭무럭 자라난 디아가 배은망덕한 접근을 하기 시작한다.

“나 반이 처음이야. 따먹으면 반도 좋을 텐데.”
“…너 뭐라고 했냐?”
“나 어려. 탱탱하고 힘도 좋아. 거기도 크고. 크면 좋다고….”

새파랗게 어린 디아의 저돌적인 공격에 반은 어처구니없으면서도 혼란스럽다. 제 손으로 키운 소년의 유혹을 거듭 거부하나 이끌리는 마음을 감출 수 없다. 마침내 디아를 보내야 할 시기가 다가오고, 반은 갈림길에 선다. 백만 달러냐, 소년이냐. 둘 중 하나를 선택해야 하는 반의 갈등은 깊어지는데….'),
  ('메리 배드 엔딩을 위한 공략집', '웹소설', '리디북스', '세컨드 월드라고 불리는 가상현실에서 이루어지는 수상한 연애 시뮬레이션 게임.

그곳에 초대받은 유일한 플레이어, 서 지아.

그녀는 게임 회사와의 계약을 이행하기 위해, 모든 엔딩을 클리어해가며 공략집을 써야 하는데.

하필이면 장르가 배드 엔딩밖에 없는 고수위 피폐물이다. 게다가 배경은 고대 국가 히타이트라니.

과연 지아는 모든 엔딩을 클리어하고, 공략집까지 완성할 수 있을까?

[본편 발췌]

“네, 이 게임에는 해피 엔딩이 없습니다.”

지아의 속마음을 곧장 되받아치는 것처럼, 태을이 빠르게 설명했다.

“운이 좋으면 메리 배드 엔딩, 혹은 배드 엔딩뿐입니다.”
“그럼 플레이어들의 목표는…….”
“메리 배드 엔딩이죠.”

미팅 룸에 댕 하는 종소리가 울리는 것 같았다. 메리 배드 엔딩이 무엇인가. 공략 캐릭터만 행복해하고 정작 플레이어는 정신적 피해를 보는, 그런 피폐한 결말이 아니던가.

“잠깐만요. 메리 배드 엔딩이란 건…….”
“통상 생각하시는 그런 엔딩이 맞습니다. 공략 캐릭터들에게 집착 당하고 감금당하고, 감시당하는, 꿈도 희망도 미래도 없는, 그래서 보통의 플레이어들에게는 행복하지 않은 결말 말입니다. 물론 저희가 타겟팅한 플레이어에게는 더없이 행복한 결말일 겁니다.”

지아는 아무 말도 할 수 없었다. 누군가 그녀가 꿈에 그리던 게임을 만들어 선물해준 것 같았으니까.'),
  ('메리 배드 엔딩을 위한 공략집', '웹툰', '리디북스', '세컨드 월드라고 불리는 가상현실에서 이루어지는 수상한 연애 시뮬레이션 게임.

그곳에 초대받은 유일한 플레이어, 서 지아.

그녀는 게임 회사와의 계약을 이행하기 위해, 모든 엔딩을 클리어해가며 공략집을 써야 하는데.

하필이면 장르가 배드 엔딩밖에 없는 고수위 피폐물이다. 게다가 배경은 고대 국가 히타이트라니.

과연 지아는 모든 엔딩을 클리어하고, 공략집까지 완성할 수 있을까?'),
  ('쓰레기의 사정', '웹툰', '리디북스', '쓰레기 전남친과의 이별 후 친구 김해다와 카페를 운영하며 하루하루를 평탄하게 흘려보내던 정은교.
그런 그녀의 잔잔한 삶에 파문을 일으키는 존재가 생겼다.

“선배, 좋아해요. 첫눈에 반했어.”

이재헌, 어리고 잘생겼으며 어딘가 비틀린 구석이 있는 듯한 남자.
자신에게 거침없이 다가오는 재헌에게 은교도 끌림을 느끼기 시작하지만...
새로운 인연만으로도 충분히 흔들리고 있던 은교의 삶에 점차 더 큰 파란이 일기 시작한다.'),
  ('쓰레기의 사정', '웹소설', '리디북스', '감히, 강탈당한 나의 첫사랑을 되돌려 받아야겠다고 생각한 것뿐이다.
단지, 그 뿐.
하지만 그녀에겐 고작해야 외로움을 달래 줄 어린애일 뿐이었다.

“나 외로운가 봐요.”

다시 냄비를 인덕션에 올려 레벨을 올리자, 미미한 진동음이 두 사람의 침묵 사이사이 스며든다.
답지않게 멍하니 그녀를 보던 이재헌이 일어났다.

“그래서 나더러 샤워하고 가라고 꼬셨구나.”

라면 두개를 꺼낸 그녀의 미간이 볼썽사납게 구겨진다.

“내가요?”
“나 어떤 놈인지 알잖아요.”
“그래서요?”
“겉과 속이 다른 놈인 거 알면서 왜 잘해 줘요? 혹시, 그날…. 봤어요?”

이재헌의 목소리와 눈빛이 바뀌었다. 다가온 그가 양팔 사이에 그녀를 가둔다. 등을 보이고 있던 은교의 몸이 굳으며 목덜미에 오싹한 소름이 돋아났다.

“선배, 좋아해요. 첫눈에 반했어.”

나른한 목소리가 귓가에 내려앉는다. 그것도 짓궂게 비틀린, 진심이 느껴지지 않는 꾸며진 음성이었다.

“나랑 소개팅했으면, 우리 이미 잤겠죠.”'),
  ('플레이어로 살아남는 방법', '웹소설', '리디북스', '#안보이는데서챙겨주공 #오해했공 #알고보면질투심하공 #게임인줄알았을때부터사랑했수 #후회공 #처음부터도망수 #오해했수 #구원수 #최약체수

베타 테스트는 끝!
정식 서버 플레이는 현실 세계다!

많은 것이 베일에 싸여 감춰진 제국 건국육성 게임 ''엘릭스''.
플레이어가 ''왕''이 되어 가신들과 함께 나라를 꾸려가는 이 게임은, 플레이하기 전 진행되는 적성검사를 토대로 플레이어의 캐릭터 종족이 정해진다.
그렇게 정해진 캐릭터로 게임에 입장하면, 플레이어에겐 ''대공''이라는 도우미 가신이 하나 붙는다.
그게 바로 제국 건국 게임, ''엘릭스''의 시작이었다.
엘릭스는 플레이어들이 제국을 건국함에 있어 폭정, 나태, 비정을 일삼으면 폭동, 쿠데타, 암살 등으로 제국이 패망하는 난이도 극악의 게임이었다. 다른 플레이어의 침략으로 망하기도 했다.
그럼에도 많은 사람들은 엘릭스에 열광했고, 도취되었다.
그렇게 6개월, 게임의 오픈베타 테스트가 끝나고 정식 서비스 소식이 세상에 전해졌다. 많은 사람은 열광하고 기대했다.
그러나 그건 결코 열광할 일도, 기대할 일도, 기다릴 일도 아니었다.

그래. 그건 결코, 열광할 만한 일이 아니었다.

[미리보기]

“열흘을 주지.”

목을 잡아 조른 손이 갑갑했다. 발 끝이 땅에 아슬아슬하게 닿았다.

접기 전 들었던 그 말. 증오가 가득하던 그 표정을 세현은 아직도 잊지 못했다. 몇 번이고 구했던 용서와 몇 번이고 청했던 대화는 증오의 말 앞에 전부 짓밟혔다. 그래서 접기로 했던 거고, 그래서 그 날 갈 수가 없던 것이다.

또 다시 그 표정을 마주하게 될까봐. 다시 증오한다는 소리를 듣게 될까봐 말이다.

“얌전히 제 발로 오는 게 좋을 거다. 사지를 끊어 데려가기 전에.”'),
  ('플레이어로 살아남는 방법(외전)', '웹소설', '리디북스', '#안보이는데서챙겨주공 #오해했공 #알고보면질투심하공 #게임인줄알았을때부터사랑했수 #후회공 #처음부터도망수 #오해했수 #구원수 #최약체수

베타 테스트는 끝!
정식 서버 플레이는 현실 세계다!

많은 것이 베일에 싸여 감춰진 제국 건국육성 게임 ''엘릭스''.
플레이어가 ''왕''이 되어 가신들과 함께 나라를 꾸려가는 이 게임은, 플레이하기 전 진행되는 적성검사를 토대로 플레이어의 캐릭터 종족이 정해진다.
그렇게 정해진 캐릭터로 게임에 입장하면, 플레이어에겐 ''대공''이라는 도우미 가신이 하나 붙는다.
그게 바로 제국 건국 게임, ''엘릭스''의 시작이었다.
엘릭스는 플레이어들이 제국을 건국함에 있어 폭정, 나태, 비정을 일삼으면 폭동, 쿠데타, 암살 등으로 제국이 패망하는 난이도 극악의 게임이었다. 다른 플레이어의 침략으로 망하기도 했다.
그럼에도 많은 사람들은 엘릭스에 열광했고, 도취되었다.
그렇게 6개월, 게임의 오픈베타 테스트가 끝나고 정식 서비스 소식이 세상에 전해졌다. 많은 사람은 열광하고 기대했다.
그러나 그건 결코 열광할 일도, 기대할 일도, 기다릴 일도 아니었다.

그래. 그건 결코, 열광할 만한 일이 아니었다.

[미리보기]

“열흘을 주지.”

목을 잡아 조른 손이 갑갑했다. 발 끝이 땅에 아슬아슬하게 닿았다.

접기 전 들었던 그 말. 증오가 가득하던 그 표정을 세현은 아직도 잊지 못했다. 몇 번이고 구했던 용서와 몇 번이고 청했던 대화는 증오의 말 앞에 전부 짓밟혔다. 그래서 접기로 했던 거고, 그래서 그 날 갈 수가 없던 것이다.

또 다시 그 표정을 마주하게 될까봐. 다시 증오한다는 소리를 듣게 될까봐 말이다.

“얌전히 제 발로 오는 게 좋을 거다. 사지를 끊어 데려가기 전에.”'),
  ('플레이어로 살아남는 방법(외전)', '웹툰', '리디북스', '베타 테스트는 끝!
정식 서버 플레이는 현실 세계다!

많은 것이 베일에 싸여 감춰진 제국 건국육성 게임 ''엘릭스''.
플레이어가 ''왕''이 되어 가신들과 함께 나라를 꾸려가는 이 게임은,
플레이하기 전 진행되는 적성검사를 토대로 플레이어의 캐릭터 종족이 정해진다.

그렇게 정해진 캐릭터로 게임에 입장하면,
플레이어에겐 ''대공''이라는 도우미 가신이 하나 붙는다.

그게 바로 제국 건국 게임, ''엘릭스''의 시작이었다.
엘릭스는 플레이어들이 제국을 건국함에 있어 폭정, 나태,
비정을 일삼으면 폭동, 쿠데타, 암살 등으로 제국이 패망하는
난이도 극악의 게임이었다. 다른 플레이어의 침략으로 망하기도 했다.

그럼에도 많은 사람들은 엘릭스에 열광했고, 도취되었다.

그렇게 6개월, 게임의 오픈베타 테스트가 끝나고
정식 서비스 소식이 세상에 전해졌다. 많은 사람은 열광하고 기대했다.

그러나 그건 결코 열광할 일도, 기대할 일도, 기다릴 일도 아니었다.

그래. 그건 결코, 열광할 만한 일이 아니었다.'),
  ('괴담에 떨어져도 출근을 해야 하는구나', '웹소설', '카카오페이지', '소중한 연차까지 내고 갈 정도로 좋아하던 ''어떤 현대판타지'' 팝업 이벤트.
그리고 그날, 그 현판 속으로 빙의당했다.
무려 유명 대기업에 막 취직한 신입사원으로!

복지 좋고 연봉 좋고 직속 상사들까지 친절하고 유능한 꿈의 직장.
나만이 아는 세계관 정보들을 잘 활용해 초고속 승진을 거듭하는 나!
행복하냐고요?

집에 보내주세요, 제발.

※특이사항 : 장르가 괴담임.'),
  ('전생자 생활백서', '웹소설', '카카오페이지', '본원혈교의 하늘을 바로잡아 일인지하 만인지상에 오른 혈천중정 설운휘.
절대 권력의 중심에서 멸시받던 만년설궁의 서자 시절로 돌아오다.'),
  ('이세계 착각 헌터', '웹툰', '리디북스', '내게는 작은 비밀이 있다.
내 고향은 저 멀리 떨어진 외계 행성이라는 사실.
휴일 없이 죽도록 일해도 무급에, 숨쉬듯 하는 야근까지.
그래, 난 거지같은 직장을 때려치기 위해 ''지구''라는 먼 행성으로 도망쳤다.
그것도 영혼 상태로!
그런데...
하필 굶어 죽은 몸으로 환생이라니!

지구에 불시착한 외계인 기려는 정체를 들키지 않고 무사히 적응할 수 있을까?'),
  ('이세계 착각 헌터', '웹소설', '리디북스', '[나는 F급 헌터로 환생했다.
...쟤들이 그렇게 취급을 안 해줘서 문제지.]'),
  ('이번 생은 가주가 되겠습니다', '웹소설', '카카오페이지', '[단독 선공개]

제국에서 제일가는 부자 가문의 사생아로 환생한 피렌티아.
이대로 탄탄대로일 줄 알았건만.
아버지는 돌아가시고, 친척들에게 문전박대에, 잘나가던 가문마저 쫄딱 망해 버리기까지…….

그런데 이거 진짜인가?
술을 좀(많이) 마셨다가 마차에 치였는데,
다시 눈을 뜨니 일곱 살로 돌아왔다?

거기다 이전 생에 가문의 원수였던 찬바람 쌩쌩 불던 2황자가
대형견처럼 나를 쫄래쫄래 쫓아다닌다!

“나보단 티아 네가 더 예뻐.”
“……놀려 지금?”
“아니. 진심인데.”

좋아,  2황자도 가문도 다 내 거다!
이번 생은 내가 가주 하든가 해야지.

#회귀 #환생 #당찬녀 #똑똑녀
#일시적 역키잡 #끈 떨어진 아기 황자 #몇년 뒤에는 쑥쑥 커서 능력남
#초식계 미남 아빠 #팔불출 할아버지'),
  ('이번 생은 가주가 되겠습니다', '웹툰', '카카오페이지', '“…한번 해 보자. 내가 가주가 되는 거야.”

제국에서 제일가는 가문, 롬바르디의 사생아로 환생한 피렌티아.
게다가 이 가문은 막대한 부는 물론 외교와 문화까지 통달한
말그대로 제국의 역사 자체!

금수저 오브 금수저 인생 당첨!
앞으로는 탄탄대로일 거라 생각했는데….
아버지는 돌아가시고, 친척들은 문전박대,
거기다 그 잘나가던 가문까지 쫄딱 망해 버릴 줄이야!!

분통을 터트리며 술을 조금(?) 많이 마시며 돌아가는 길,
마차에 치여버리기까지!

“이건 해도 해도 너무하잖아….”

하지만 원망도 잠시, 눈을 뜨니 일곱 살로 돌아왔다?!
사랑하는 아버지를 다시 보는 것도 믿기지 않는데,
내가 아버지와 가문을 살릴 수도 있다고?

거기다 회귀 전 가문의 원수,
2황자가 대형견마냥 졸졸 쫓아다니기까지?!

좋아, 이렇게 된 거 2황자도 가문도 다 내 거다!

환생에 회귀까지, 인생 3회차 피렌티아의 가주되기 프로젝트!'),
  ('빙의자를 위한 특혜', '웹소설', '카카오페이지', '대국민 빙의 유행 시대.
뽀짝한 육아물 여주로 태어나 어화둥둥 사랑만 받고 싶었건만.
기피대상 1호! 고구마물 부동의 1위! <세구회>라는 무한회귀물에 빙의했다.

가뜩이나 생존 난이도 S급에서 곧 망할 백작가 영애도 아닌
사용인의 어린 딸이라는 엑스트라, 아일렛이 되었으나.

모자라지만 착한 오빠와 아빠라는 화목한 울타리에,
살기 바빠 만들어본 적 없던 취향 꼭 맞는 절친도 생겼고,
대놓고 편애하는 빙의관리국 신들까지 의외로 든든한 삶이네?

거기에 사망 직전 우연히 들어둔 ''빙의생명보험'' 패키지로
초고속 성장까지 이루며 열심히 원작을 파괴해나갔다.

그렇게 남부럽지 않은 특혜를 듬뿍 받으며 고구마밭에 사이다 주러 왔는데.

"너 흙 묻은 손으로 얼굴 닦았어."
"……."
"놀라지 마. 친절해야 할 의무가 있어서 그래."

아직은 잘생긴 새싹고구마에 불과한 남주, 테실리드.
얘 왜 나한텐 내숭 안 떠는 거야?

이린비 장편 로맨스판타지 소설, <빙의자를 위한 특혜>'),
  ('빙의자를 위한 특혜 [외전] [특별판]', '웹소설', '카카오페이지', '<빙의자를 위한 특혜> 아일렛과 테실리드의 달콤한 신혼 생활기!'),
  ('빙의자를 위한 특혜', '웹툰', '카카오페이지', '※사후 세계를 대비하세요!

죽기 직전에 받은 이상한 스팸문자.
죽은 줄 알고 눈떠보니 빙의심사국이다.

정말 사후 세계가 있다고?
책 속으로 빙의될 거라고?

"특별히 선호하는 장르가 있으신가요?"

전생에 덕질로 모든 장르를 섭렵한 나.
다음 생은 귀염 뽀짝한 여자아이가 되어 무한한 사랑을 독차지하는 육아물을 희망했건만.

내가 빙의될 책은ㅡ
생존 난이도 S급,
고구마 가득한 무한회귀물 <세상을 구할 때까지 회귀>다.

거기에서 빙의될 캐릭터는ㅡ
주인공에게 갑질하는 망나니 귀족가ㅡ에서 갑질 당하는 평민 하인의 딸?!

하지만 죽기 직전에 가입한 <빙의생명보험 풀패키지>덕분에 특급 특혜를 얻게 되는데...

덕력에서 얻은 센스와, 보험 특혜와, 신의 편애와 총애로
고구마 가득한 S급 생존물에서 살아남는 이야기!'),
  ('남편을 내 편으로 만드는 방법', '웹툰', '카카오페이지', '판타지 소설 속 남편의 손에 죽는 악역 조연, ‘루드베키아’가 되었다. 이 세계의 망할 아버지는 내 정략결혼 상대를 또 물어왔다. 문제는 그 상대가 바로 날 죽이게 될 남편이라는 것! 일단은 살길을 찾아야 한다. 북부 사람들에게 최대한 무해하게 보이면서 원작에서 내가 죽일 남편의 여동생도 지키고, 남편에겐 사랑에 빠진 척하면 목숨은 살려주지 않을까? “전 당신한테 반해버렸어요!” 그러니까 제발 살려줘!'),
  ('남편을 내 편으로 만드는 방법', '웹소설', '카카오페이지', '소설 속 남편의 손에 죽는 악녀가 되었다. 정확히는 아버지와 오빠에게 정략결혼의 도구로 이용당하다 죽는 악역 조연으로. 어느 날, 망할 아버지가 기어이 내 다섯 번째 신랑을 물어왔다. 문제는 그 상대가 바로 날 죽일 남편이자, 훗날 가문을 몰락시킬 북부 최고의 성기사라는 것. 일단은 살길을 찾아야 한다. 원작에선 내가 죽일 시누이를 살릴 방법을 찾는 데 앞서, 남편의 냉대, 북부인들의 경멸과 견제, 공작가 사람들의 멸시 등등 난관이 많지만, 이곳 사람들한테 무해하게 보이다 보면 나중에 목숨은 살려주지 않을까. “전 당신한테 반해버렸어요!” 그러니까 제발 살려줘! #악역 빙의 #내숭연기만렙여주 #겉과속다른여주 #계략여주 #정략결혼 #후회남 #선결혼후연애'),
  ('히어로즈 플랜비', '웹툰', '레진코믹스', '인디고 작가의 틴에이저 히어로물 [내츄럴스]가 본격적인 스케일로 다시 돌아왔다.'),
  ('박한후의 매니저', '웹툰', '리디북스', '고아인 찬솔은 미친놈으로 소문나있고 자신과 같은 왕따인
아웃사이더 한후와 친해져 처음으로 또래친구를 사귀게 된다.

찬솔은 한후에게 계속 옆에 있겠다는 말을 하지만
모종의 사건으로 행방불명 되고, 한후는 약속을 지키지 않은 채
사라진 찬솔에게 깊은 분노를 느끼며 칼을 갈게 되는데....'),
  ('남주의 첫날밤을 가져가버렸다', '웹소설', '네이버 시리즈', '이름도 가물가물한 뽀시래기 조연에 빙의해 버렸다.
나름 귀족이니 엔딩 보는 그날까지 마음껏 해피 라이프를 만끽해야지, 라고 생각했는데, 빙의 이틀 차에 내가 하룻밤을 보낸 사람이…….

“남녀가 첫날밤을 치렀으니, 당연히 서로 책임을 져야겠지?”

소설 속 최강 집착남, 남주였다!'),
  ('남주의 첫날밤을 가져가버렸다', '웹툰', '네이버 시리즈', '하룻밤 실수로 최강 집착남과 악녀의 타깃이 됐다!

소설 속 엑스트라인 백작 영애 리플리로 빙의 된 여주인공.
이왕 이렇게 된 거 전생에 경험하지 못한 귀족의 화려하고 풍족한 삶을 만끽하기로 한다.
파티장 구석에서 혼자 술을 즐긴 것까진 기억나는데…
다음날 깨어보니 남주의 침대에 누워있는 것 아닌가!
첫날밤을 함께 했으니 자신을 책임지라는 남주의 폭탄 발언에 악녀의 타깃이 되어버린 리플리.
여주의 운명을 알기에 남주에게서 벗어나려고 사고도 내고 안 씻어도 보고 별짓을 다 해 본다.
그럼에도 변함없는 남주의 일편단심에 마음이 흔들리기 시작한다.'),
  ('백작가의 망나니가 되었다', '웹소설', '카카오페이지', '눈을 떠보니 소설 속이었다. 그것도 망나니로 유명한 백작가 도련님 몸으로. 하지만, 그렇다고 망나니가 될 순 없잖아?'),
  ('백작가의 망나니가 되었다', '웹툰', '카카오페이지', '눈을 떠보니 소설 속이었다. 그것도 망나니로 유명한 백작가의 도련님 몸으로…. 그리고, 소설 속에서 나를 박살 냈던 막강한 주인공 최한이 곧 여기로 온다.')
) as x(title, kind, platform, synopsis)
join public.platforms p on p.name = x.platform
where w.title = x.title and w.kind = x.kind
  and (w.synopsis is distinct from x.synopsis or w.synopsis_platform_id is distinct from p.id);

commit;
