// 작품 장르 글자 (D-10 수정: 장르 여러 개). 적은 순서대로 "현대판타지·무협"
export type WorkGenreRow = { position: number; genres: { name: string } | null };

export function genreText(rows: WorkGenreRow[]) {
  const names = [...rows]
    .sort((a, b) => a.position - b.position)
    .map((r) => r.genres?.name)
    .filter((n): n is string => Boolean(n));
  return names.length ? names.join("·") : "장르 없음";
}
