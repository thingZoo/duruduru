// 닉네임 규칙 (S2와 같게, D-03). 2~12자는 가정.
export const NICKNAME_MIN = 2;
export const NICKNAME_MAX = 12;

export type NicknameEditState = { error: string | null; nickname: string; saved?: boolean };
