// 컬렉션 규칙 (S10, D-06). 화면과 서버가 함께 쓴다.
export const TITLE_MAX = 30;
export const DESCRIPTION_MAX = 100;

export type CollectionFormState = {
  error: string | null;
  title: string;
  description: string;
  saved?: boolean;
};

// 제목·소개 길이 확인. 문제가 없으면 null
export function checkCollectionText(title: string, description: string) {
  const titleLength = Array.from(title).length;
  if (titleLength === 0) return "제목을 입력해 주세요.";
  if (titleLength > TITLE_MAX) return `제목은 ${TITLE_MAX}자까지 쓸 수 있어요.`;
  if (Array.from(description).length > DESCRIPTION_MAX) {
    return `소개는 ${DESCRIPTION_MAX}자까지 쓸 수 있어요.`;
  }
  return null;
}

// 컬렉션 키워드는 정해 둔 목록에서 최대 3개 (S12, D-06 가정)
export const KEYWORD_MAX = 3;
export const KEYWORD_LIMIT_MESSAGE = `${KEYWORD_MAX}개까지 고를 수 있어요`;
