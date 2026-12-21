// 연재 요일 (S17). 화면과 서버가 함께 쓴다. 표시 순서는 월요일부터.
export const WEEK = ["월", "화", "수", "목", "금", "토", "일"] as const;
export type Weekday = (typeof WEEK)[number];

export function isWeekday(v: unknown): v is Weekday {
  return typeof v === "string" && (WEEK as readonly string[]).includes(v);
}

// 한국 날짜(YYYY-MM-DD)의 요일
export function weekdayOf(date: string): Weekday {
  const sundayFirst = ["일", "월", "화", "수", "목", "금", "토"] as const;
  return sundayFirst[new Date(`${date}T00:00:00Z`).getUTCDay()];
}
