// 상태 기록에 쓸 수 있는 상태 4개 (S7, D-08). 화면과 서버가 함께 쓴다.
export const STATUSES = ["보고싶어요", "보는 중", "완독", "하차"] as const;
export type ReadingStatus = (typeof STATUSES)[number];
// 화면에 보이는 이름 (2026-12-15). DB에는 위 값 그대로 저장한다.
export const STATUS_LABEL: Record<ReadingStatus, string> = {
  보고싶어요: "볼거에요",
  "보는 중": "보는 중",
  완독: "봤어요",
  하차: "하차",
};
export const statusLabel = (s: string) => STATUS_LABEL[s as ReadingStatus] ?? s;
export type StatusState = { error: string | null };

// 한 줄 평 (S9, D-08)
export const REVIEW_MAX = 200;
export type ReviewState = {
  error: string | null;
  body: string;
  isPublic: boolean;
  hasSpoiler: boolean;
};
