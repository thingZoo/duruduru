// 표지 주소 규칙 (S23, D-10). 화면·서버·변환 스크립트·DB가 같은 규칙을 쓴다.
export const COVER_URL_MAX = 500; // (가정)

export function coverUrlProblem(url: string): string | null {
  if (!url) return "표지 주소를 넣어 주세요.";
  if (!/^https:\/\/\S+$/.test(url)) return "https:// 로 시작하고 띄어쓰기가 없어야 해요.";
  if (url.length > COVER_URL_MAX) return `${COVER_URL_MAX}자까지 넣을 수 있어요. 지금 ${url.length}자예요.`;
  return null;
}
