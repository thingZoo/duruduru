"""작품 입력 CSV(data/works_template.csv 모양)를 DB에 넣는 SQL로 바꾼다.

쓰는 법:
    python3 scripts/works_csv_to_sql.py 채운파일.csv > supabase/seed/works_YYYYMMDD.sql

- (예시)로 시작하는 줄은 건너뛴다.
- 칸이 잘못되면 몇째 줄이 왜 틀렸는지 알려 주고 SQL을 만들지 않는다.
- 만든 SQL은 여러 번 실행해도 같은 작품·연재처가 두 번 들어가지 않는다.
- 이미 있는 연재처 줄은 CSV 값으로 고친다(2026-12-22). 단 CSV "확인한 날"이 DB 확인일보다
  같거나 나중일 때만. 운영자가 화면(S17)에서 더 최근에 고친 값을 옛날 CSV가 덮지 않게 한다.
  "메모"가 빈 줄은 있던 메모를 지우지 않는다.
- "표지 주소"(S23): 적은 줄의 연재처가 표지 출처가 된다. 한 작품에 한 줄만.
  이미 있는 작품도 표지 칸만 채운다. 표지 주소가 빈 줄은 이미 있는 표지를 지우지 않는다.
- "줄거리"(S26): 표지와 같다. 적은 줄의 연재처가 출처. 한 작품에 한 줄만. 빈 줄은 있던 줄거리를 지우지 않는다.
"""

import csv
import re
import sys
from datetime import date

COLUMNS = ["제목", "종류", "장르", "작가", "연재처", "링크", "완결", "총 회차",
           "연재 요일", "최신화 날짜", "공식 휴재", "휴재 시작일", "확인한 날", "메모"]
KINDS = {"웹툰", "웹소설"}
ROLES = {"글", "그림", "원작"}
OPTIONAL = ["휴재 종료일", "표지 주소", "줄거리"]  # 예전 양식에는 없는 칸이라 없어도 된다
ALIASES = {"표지 주소": ["표지주소"]}  # 띄어쓰기만 다른 칸 이름도 받아 준다
COVER_MAX = 500  # 표지 주소 최대 길이 (가정, DB와 같게)
SYNOPSIS_MAX = 1000  # 줄거리 최대 글자 수 (가정, DB와 같게)
DAYS = ["월", "화", "수", "목", "금", "토", "일"]
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
AUTHOR_RE = re.compile(r"^(.+?)\(([^()]+)\)$")


def read_rows(path):
    for encoding in ("utf-8-sig", "cp949"):
        try:
            with open(path, newline="", encoding=encoding) as f:
                return list(csv.DictReader(f))
        except UnicodeDecodeError:
            continue
    sys.exit("파일 글자를 읽지 못했어요. 'CSV UTF-8'로 다시 저장해 주세요.")


def q(value):
    """SQL 글자 값. 비어 있으면 null."""
    if value is None or value == "":
        return "null"
    return "'" + str(value).replace("'", "''") + "'"


def yes_no(value, line, name, errors):
    v = (value or "").strip().upper()
    if v in ("", "X", "N", "아니오"):
        return False
    if v in ("O", "Y", "예"):
        return True
    errors.append(f"{line}째 줄 [{name}]: O 또는 X로 적어 주세요 (지금: {value})")
    return False


def clean_synopsis(text):
    """줄 끝 띄어쓰기를 없애고, 빈 줄이 여러 개 이어지면 하나로 줄인다."""
    lines = [line.strip() for line in text.replace("\r\n", "\n").replace("\r", "\n").split("\n")]
    out = []
    for line in lines:
        if line or (out and out[-1]):
            out.append(line)
    return "\n".join(out).strip()


def cell(raw, name):
    for key in [name] + ALIASES.get(name, []):
        if raw.get(key):
            return raw[key]
    return ""


def check_date(value, line, name, errors):
    v = (value or "").strip()
    if not v:
        return None
    if not DATE_RE.match(v):
        errors.append(f"{line}째 줄 [{name}]: 2026-12-11 모양으로 적어 주세요 (지금: {v})")
        return None
    try:
        date.fromisoformat(v)
    except ValueError:
        errors.append(f"{line}째 줄 [{name}]: 없는 날짜예요 (지금: {v})")
        return None
    return v


def main():
    if len(sys.argv) != 2:
        sys.exit("쓰는 법: python3 scripts/works_csv_to_sql.py 채운파일.csv")
    rows = read_rows(sys.argv[1])
    if not rows:
        sys.exit("파일이 비어 있어요.")
    missing = [c for c in COLUMNS if c not in rows[0]]
    if missing:
        sys.exit(f"양식의 칸 이름이 바뀌었어요. 없는 칸: {', '.join(missing)}")

    errors = []
    works = {}        # (제목, 종류) -> {genre, authors}
    platforms = []    # 작품 × 연재처 줄
    seen_pairs = set()
    covers = {}       # (제목, 종류) -> (연재처, 표지 주소, 줄 번호)
    synopses = {}     # (제목, 종류) -> (연재처, 줄거리, 줄 번호)

    for i, raw in enumerate(rows, start=2):  # 1째 줄은 칸 이름
        r = {k: cell(raw, k).strip() for k in COLUMNS + OPTIONAL}
        if not any(r.values()) or r["제목"].startswith("(예시)"):
            continue

        for need in ("제목", "종류", "장르", "연재처", "링크"):
            if not r[need]:
                errors.append(f"{i}째 줄 [{need}]: 꼭 적어야 해요")
        if r["종류"] and r["종류"] not in KINDS:
            errors.append(f"{i}째 줄 [종류]: 웹툰 또는 웹소설로 적어 주세요 (지금: {r['종류']})")
        if r["링크"] and not r["링크"].startswith("https://"):
            errors.append(f"{i}째 줄 [링크]: https:// 로 시작해야 해요")

        authors = []
        for part in [p.strip() for p in r["작가"].split("/") if p.strip()]:
            m = AUTHOR_RE.match(part)
            if not m:
                errors.append(f"{i}째 줄 [작가]: '이름(글)' 모양으로 적어 주세요 (지금: {part})")
                continue
            roles = [x.strip() for x in re.split(r"[·,]", m.group(2)) if x.strip()]
            bad = [x for x in roles if x not in ROLES]
            if not roles or bad:
                errors.append(f"{i}째 줄 [작가]: 역할은 글·그림·원작 중에서 적어 주세요 (지금: {part})")
                continue
            for role in roles:
                authors.append((m.group(1).strip(), role))

        episodes = None
        if r["총 회차"]:
            if not r["총 회차"].isdigit():
                errors.append(f"{i}째 줄 [총 회차]: 숫자만 적어 주세요 (지금: {r['총 회차']})")
            else:
                episodes = int(r["총 회차"])

        days = r["연재 요일"].replace(",", " ").split()
        bad_days = [d for d in days if d not in DAYS]
        if bad_days:
            errors.append(f"{i}째 줄 [연재 요일]: 월~일 중에서 적어 주세요 (지금: {' '.join(bad_days)})")
        days = [d for d in DAYS if d in days]

        completed = yes_no(r["완결"], i, "완결", errors)
        hiatus = yes_no(r["공식 휴재"], i, "공식 휴재", errors)
        latest = check_date(r["최신화 날짜"], i, "최신화 날짜", errors)
        hiatus_on = check_date(r["휴재 시작일"], i, "휴재 시작일", errors)
        checked = check_date(r["확인한 날"], i, "확인한 날", errors)
        if hiatus_on and not hiatus:
            errors.append(f"{i}째 줄 [휴재 시작일]: 공식 휴재가 O일 때만 적어요")
        # 휴재 종료일: 날짜 또는 "미정"(= 비워 둠). 공식 휴재가 O일 때만 적는다.
        hiatus_end = None
        if r["휴재 종료일"]:
            if not hiatus:
                errors.append(f"{i}째 줄 [휴재 종료일]: 공식 휴재가 O일 때만 적어요 (지금: {r['휴재 종료일']})")
            elif r["휴재 종료일"] != "미정":
                hiatus_end = check_date(r["휴재 종료일"], i, "휴재 종료일", errors)
                if hiatus_end and hiatus_on and hiatus_end < hiatus_on:
                    errors.append(f"{i}째 줄 [휴재 종료일]: 휴재 시작일보다 앞설 수 없어요")

        genres = [g.strip() for g in r["장르"].split("/") if g.strip()]
        if len(genres) != len(set(genres)):
            errors.append(f"{i}째 줄 [장르]: 같은 장르를 두 번 적었어요")

        key = (r["제목"], r["종류"])
        if key in works:
            before = works[key]
            if before["genres"] != genres or before["authors"] != authors:
                errors.append(f"{i}째 줄: 같은 작품({r['제목']}, {r['종류']})인데 장르나 작가가 앞 줄과 달라요")
        else:
            works[key] = {"genres": genres, "authors": authors}

        cover = r["표지 주소"]
        if cover:
            if not cover.startswith("https://") or any(c.isspace() for c in cover):
                errors.append(f"{i}째 줄 [표지 주소]: https:// 로 시작하고 띄어쓰기가 없어야 해요")
            elif len(cover) > COVER_MAX:
                errors.append(f"{i}째 줄 [표지 주소]: {COVER_MAX}자까지 쓸 수 있어요 (지금: {len(cover)}자)")
            key_c = (r["제목"], r["종류"])
            if key_c in covers:
                errors.append(f"{i}째 줄 [표지 주소]: 이 작품의 표지는 {covers[key_c][2]}째 줄에 이미 있어요. 한 줄에만 적어 주세요")
            else:
                covers[key_c] = (r["연재처"], cover, i)

        synopsis = clean_synopsis(r["줄거리"])
        if synopsis:
            if len(synopsis) > SYNOPSIS_MAX:
                errors.append(f"{i}째 줄 [줄거리]: {SYNOPSIS_MAX}자까지 쓸 수 있어요 (지금: {len(synopsis)}자)")
            key_s = (r["제목"], r["종류"])
            if key_s in synopses:
                errors.append(f"{i}째 줄 [줄거리]: 이 작품의 줄거리는 {synopses[key_s][2]}째 줄에 이미 있어요. 한 줄에만 적어 주세요")
            else:
                synopses[key_s] = (r["연재처"], synopsis, i)

        pair = (r["제목"], r["종류"], r["연재처"])
        if pair in seen_pairs:
            errors.append(f"{i}째 줄: 같은 작품·연재처 줄이 두 번 있어요 ({r['제목']}, {r['연재처']})")
        seen_pairs.add(pair)

        platforms.append({
            "title": r["제목"], "kind": r["종류"], "platform": r["연재처"], "url": r["링크"],
            "completed": completed, "episodes": episodes, "days": days, "latest": latest,
            "hiatus": hiatus, "hiatus_on": hiatus_on, "hiatus_end": hiatus_end, "checked": checked, "note": r["메모"],
        })

    if errors:
        print("고칠 곳이 있어요:", file=sys.stderr)
        for e in errors:
            print(" - " + e, file=sys.stderr)
        sys.exit(1)
    if not works:
        sys.exit("넣을 작품이 없어요. (예시) 줄 말고 새 줄을 채워 주세요.")

    genres = sorted({g for w in works.values() for g in w["genres"]})
    platform_names = sorted({p["platform"] for p in platforms})
    author_names = sorted({a for w in works.values() for a, _ in w["authors"]})
    today_kst = "(now() at time zone 'Asia/Seoul')::date"

    out = []
    out.append(f"-- 작품 정보 넣기 (scripts/works_csv_to_sql.py로 만듦). 작품 {len(works)}개, 연재처 줄 {len(platforms)}개, 표지 {len(covers)}개, 줄거리 {len(synopses)}개")
    out.append("-- Supabase 대시보드 > SQL Editor에 붙여 넣고 Run. 다시 실행해도 같은 것이 두 번 들어가지 않는다.")
    out.append("-- 이미 있는 연재처 줄은 CSV '확인한 날'이 DB 확인일보다 같거나 나중일 때만 CSV 값으로 고친다.")
    out.append("begin;")
    out.append("")
    out.append("insert into public.genres (name) values")
    out.append(",\n".join(f"  ({q(g)})" for g in genres) + "\non conflict (name) do nothing;")
    out.append("")
    out.append("insert into public.platforms (name) values")
    out.append(",\n".join(f"  ({q(p)})" for p in platform_names) + "\non conflict (name) do nothing;")
    out.append("")
    if author_names:
        out.append("-- 작가: 같은 이름이 이미 있으면 그 사람으로 본다")
        out.append("insert into public.authors (name)")
        out.append("select x.name from (values")
        out.append(",\n".join(f"  ({q(a)})" for a in author_names))
        out.append(") as x(name)")
        out.append("where not exists (select 1 from public.authors a where a.name = x.name);")
        out.append("")
    out.append("-- 작품: 제목+종류가 같은 작품이 이미 있으면 새로 만들지 않는다")
    out.append("insert into public.works (title, kind)")
    out.append("select x.title, x.kind from (values")
    out.append(",\n".join(f"  ({q(t)}, {q(k)})" for (t, k) in works))
    out.append(") as x(title, kind)")
    out.append("where not exists (select 1 from public.works w where w.title = x.title and w.kind = x.kind);")
    out.append("")
    out.append("-- 작품 장르: 적은 순서대로 (D-10 수정, 장르 여러 개)")
    out.append("insert into public.work_genres (work_id, genre_id, position)")
    out.append("select w.id, g.id, x.position from (values")
    out.append(",\n".join(f"  ({q(t)}, {q(k)}, {q(g)}, {n})"
                          for (t, k), w in works.items() for n, g in enumerate(w["genres"], start=1)))
    out.append(") as x(title, kind, genre, position)")
    out.append("join public.works w on w.title = x.title and w.kind = x.kind")
    out.append("join public.genres g on g.name = x.genre")
    out.append("on conflict do nothing;")
    out.append("")
    links = [(t, k, a, role) for (t, k), w in works.items() for a, role in w["authors"]]
    if links:
        out.append("insert into public.work_authors (work_id, author_id, role)")
        out.append("select w.id, (select min(a.id) from public.authors a where a.name = x.author), x.role from (values")
        out.append(",\n".join(f"  ({q(t)}, {q(k)}, {q(a)}, {q(role)})" for t, k, a, role in links))
        out.append(") as x(title, kind, author, role)")
        out.append("join public.works w on w.title = x.title and w.kind = x.kind")
        out.append("on conflict do nothing;")
        out.append("")
    out.append("insert into public.work_platforms")
    out.append("  (work_id, platform_id, url, is_completed, total_episodes, serial_days,")
    out.append("   latest_episode_date, on_official_hiatus, hiatus_started_on, hiatus_ends_on, checked_on, admin_note)")
    out.append("select w.id, p.id, x.url, x.is_completed, x.total_episodes, x.serial_days,")
    out.append("       x.latest_episode_date, x.on_official_hiatus, x.hiatus_started_on, x.hiatus_ends_on, x.checked_on, x.admin_note")
    out.append("from (values")
    vals = []
    for p in platforms:
        days = "'{" + ",".join(p["days"]) + "}'::text[]"
        vals.append(
            f"  ({q(p['title'])}, {q(p['kind'])}, {q(p['platform'])}, {q(p['url'])}, "
            f"{'true' if p['completed'] else 'false'}, "
            f"{p['episodes'] if p['episodes'] is not None else 'null'}::int, {days}, "
            f"{q(p['latest'])}::date, {'true' if p['hiatus'] else 'false'}, {q(p['hiatus_on'])}::date, {q(p['hiatus_end'])}::date, "
            f"{q(p['checked']) + '::date' if p['checked'] else today_kst}, {q(p['note'])})"
        )
    out.append(",\n".join(vals))
    out.append(") as x(title, kind, platform, url, is_completed, total_episodes, serial_days,")
    out.append("       latest_episode_date, on_official_hiatus, hiatus_started_on, hiatus_ends_on, checked_on, admin_note)")
    out.append("join public.works w on w.title = x.title and w.kind = x.kind")
    out.append("join public.platforms p on p.name = x.platform")
    out.append("on conflict (work_id, platform_id) do update set")
    out.append("  url = excluded.url, is_completed = excluded.is_completed, total_episodes = excluded.total_episodes,")
    out.append("  serial_days = excluded.serial_days, latest_episode_date = excluded.latest_episode_date,")
    out.append("  on_official_hiatus = excluded.on_official_hiatus, hiatus_started_on = excluded.hiatus_started_on,")
    out.append("  hiatus_ends_on = excluded.hiatus_ends_on, checked_on = excluded.checked_on,")
    out.append("  admin_note = coalesce(excluded.admin_note, public.work_platforms.admin_note)")
    out.append("where public.work_platforms.checked_on is null or excluded.checked_on >= public.work_platforms.checked_on;")
    out.append("")
    if covers:
        out.append("-- 표지 (S23): 표지 주소를 적은 줄의 연재처가 표지 출처. 이미 있는 작품도 표지만 채운다")
        out.append("update public.works w set cover_url = x.cover_url, cover_platform_id = p.id")
        out.append("from (values")
        out.append(",\n".join(f"  ({q(t)}, {q(k)}, {q(pf)}, {q(u)})" for (t, k), (pf, u, _) in covers.items()))
        out.append(") as x(title, kind, platform, cover_url)")
        out.append("join public.platforms p on p.name = x.platform")
        out.append("where w.title = x.title and w.kind = x.kind")
        out.append("  and (w.cover_url is distinct from x.cover_url or w.cover_platform_id is distinct from p.id);")
        out.append("")
    if synopses:
        out.append("-- 줄거리 (S26): 줄거리를 적은 줄의 연재처가 출처. 이미 있는 작품도 줄거리만 채운다")
        out.append("update public.works w set synopsis = x.synopsis, synopsis_platform_id = p.id")
        out.append("from (values")
        out.append(",\n".join(f"  ({q(t)}, {q(k)}, {q(pf)}, {q(text)})" for (t, k), (pf, text, _) in synopses.items()))
        out.append(") as x(title, kind, platform, synopsis)")
        out.append("join public.platforms p on p.name = x.platform")
        out.append("where w.title = x.title and w.kind = x.kind")
        out.append("  and (w.synopsis is distinct from x.synopsis or w.synopsis_platform_id is distinct from p.id);")
        out.append("")
    out.append("commit;")
    print("\n".join(out))
    print(f"작품 {len(works)}개, 연재처 줄 {len(platforms)}개, 표지 {len(covers)}개, 줄거리 {len(synopses)}개를 SQL로 만들었어요.", file=sys.stderr)


if __name__ == "__main__":
    main()
