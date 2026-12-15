-- S8. 작품별 상태 인원수와 하차 구간
-- 개인 기록(reading_statuses)은 S7 권한대로 본인만 본다.
-- 이 함수는 누가 남겼는지 빼고 "숫자만" 돌려주는 통로다. 로그인 없이도 부를 수 있다.
-- 기록한 사람이 3명 미만이면 숫자 없이 enough = false만 돌려준다 (가정: 기준 3명).
--
-- 하차 구간: 하차 회차 ÷ 그 작품의 총 회차(연재처 중 가장 큰 값) (가정: 20%씩 5칸)
--   초반 ≤20% < 초중반 ≤40% < 중반 ≤60% < 중후반 ≤80% < 후반
--   총 회차를 모르거나 하차 회차를 안 적은 기록은 구간에서 뺀다.

create function public.work_status_stats(p_work_id bigint)
returns table (
  enough boolean,
  want integer,
  reading integer,
  completed integer,
  dropped integer,
  drop_early integer,
  drop_early_mid integer,
  drop_mid integer,
  drop_mid_late integer,
  drop_late integer
)
language sql
stable
security definer
set search_path = ''
as $$
  with s as (
    select r.status, r.dropped_episode
    from public.reading_statuses r
    where r.work_id = p_work_id
  ),
  total as (
    select max(wp.total_episodes) as eps
    from public.work_platforms wp
    where wp.work_id = p_work_id
  ),
  phase as (
    select case
      when s.dropped_episode * 5 <= total.eps then 1
      when s.dropped_episode * 5 <= total.eps * 2 then 2
      when s.dropped_episode * 5 <= total.eps * 3 then 3
      when s.dropped_episode * 5 <= total.eps * 4 then 4
      else 5
    end as p
    from s, total
    where s.status = '하차' and s.dropped_episode is not null and total.eps > 0
  ),
  c as (select count(*) as n from s)
  select
    c.n >= 3,
    case when c.n >= 3 then (select count(*)::int from s where status = '보고싶어요') end,
    case when c.n >= 3 then (select count(*)::int from s where status = '보는 중') end,
    case when c.n >= 3 then (select count(*)::int from s where status = '완독') end,
    case when c.n >= 3 then (select count(*)::int from s where status = '하차') end,
    case when c.n >= 3 then (select count(*)::int from phase where p = 1) end,
    case when c.n >= 3 then (select count(*)::int from phase where p = 2) end,
    case when c.n >= 3 then (select count(*)::int from phase where p = 3) end,
    case when c.n >= 3 then (select count(*)::int from phase where p = 4) end,
    case when c.n >= 3 then (select count(*)::int from phase where p = 5) end
  from c;
$$;

-- 기본으로 열려 있는 실행 권한을 닫고, 앱(로그인 전·후)에만 연다
revoke all on function public.work_status_stats(bigint) from public;
grant execute on function public.work_status_stats(bigint) to anon, authenticated;
