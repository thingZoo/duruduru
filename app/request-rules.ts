// 작품 추가 요청 규칙 (S4). 화면과 서버가 함께 쓴다. 제목 100자는 가정.
export const REQUEST_TITLE_MAX = 100;

export type RequestState = { error: string | null; sent: boolean; title: string };
