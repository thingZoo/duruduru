// 연재 요일·휴재 기준 최신화 표시 (S6, D-12)
// "휴재"·"중단"·"업데이트 멈춤" 같은 글자는 쓰지 않는다. 날짜만 보여 준다.
//
// 위에서부터 차례로 맞는 것 하나를 고른다.
// | 상황                                         | 표시   |
// |----------------------------------------------|--------|
// | 완결                                         | (없음: 줄에 "완결"이 이미 있음) |
// | 최신화가 오늘이나 어제 올라옴                | "N"    |
// | 공식 휴재 + 종료일이 앞으로                  | "D-5"  |
// | 공식 휴재 + 종료일이 오늘 (아직 안 올라옴)   | "D-day" |
// | 공식 휴재 + 종료일이 지남 (아직 안 올라옴)   | "D+2" (종료일부터) |
// | 공식 휴재 + 종료일 없음                      | "D+22" (휴재 시작일부터) |
// | 연재 요일을 2번 이상 놓침                    | "D+15" (최신화 날짜부터) |
// | 그 밖 (예정대로 연재 중)                     | (없음) |

export type SerialInfo = {
  is_completed: boolean;
  serial_days: string[] | null;
  latest_episode_date: string | null;
  on_official_hiatus: boolean;
  hiatus_started_on: string | null;
  hiatus_ends_on: string | null;
};

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

// 날짜(YYYY-MM-DD) 두 개 사이의 날수
export function daysBetween(from: string, to: string) {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

// 서버가 어느 나라 시간으로 돌든 한국 날짜 기준 오늘 (YYYY-MM-DD)
export function todayInSeoul() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date());
}

// 최신화 다음 날부터 어제까지, 연재 요일이었던 날이 몇 번 있었나
// (오늘이 연재 요일이면 아직 하루가 안 끝났으니 놓친 걸로 세지 않는다)
function missedSerialDays(latest: string, today: string, serialDays: string[]) {
  const days = new Set(serialDays);
  const gap = daysBetween(latest, today);
  let missed = 0;
  for (let i = 1; i < gap; i++) {
    const d = new Date(Date.parse(latest) + i * 86_400_000);
    if (days.has(WEEKDAYS[d.getUTCDay()])) missed++;
  }
  return missed;
}

// 연재처 한 줄 끝에 붙일 표시. 보여 줄 게 없으면 null
export function serialStatusText(p: SerialInfo, today: string): string | null {
  if (p.is_completed) return null;

  // 업로드 시각은 없고 날짜만 있어서, 오늘·어제 올라온 것을 "새로 나옴"으로 본다 (최소 24시간 보임)
  const since = p.latest_episode_date ? daysBetween(p.latest_episode_date, today) : null;
  if (since != null && since >= 0 && since <= 1) return "N";

  if (p.on_official_hiatus) {
    if (p.hiatus_ends_on) {
      const left = daysBetween(today, p.hiatus_ends_on);
      if (left > 0) return `D-${left}`;
      if (left === 0) return "D-day";
      return `D+${-left}`;
    }
    const from = p.hiatus_started_on ?? p.latest_episode_date;
    return from ? `D+${Math.max(0, daysBetween(from, today))}` : null;
  }

  if (since != null && p.serial_days && p.serial_days.length > 0) {
    if (missedSerialDays(p.latest_episode_date!, today, p.serial_days) >= 2) return `D+${since}`;
  }
  return null;
}
