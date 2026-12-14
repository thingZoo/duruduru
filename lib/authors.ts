export type WorkAuthorRow = { role: string; authors: { name: string } | null };

const ROLE_ORDER = ["글", "그림", "원작"];

function roleRank(role: string) {
  const i = ROLE_ORDER.indexOf(role);
  return i === -1 ? ROLE_ORDER.length : i;
}

// 작가 줄을 "UMI(글), 슬리피-C(그림), 싱숑(원작)"처럼 보여 준다.
// 한 사람이 여러 역할이면 "SETE(글·그림)"으로 묶는다.
// DB가 돌려주는 순서와 상관없이 역할은 글 → 그림 → 원작 순서로 정렬한다.
export function authorText(rows: WorkAuthorRow[]) {
  const byName = new Map<string, string[]>();
  for (const row of rows) {
    const name = row.authors?.name;
    if (!name) continue;
    byName.set(name, [...(byName.get(name) ?? []), row.role]);
  }
  if (byName.size === 0) return "작가 정보 없음";
  return [...byName]
    .map(([name, roles]) => ({ name, roles: [...roles].sort((a, b) => roleRank(a) - roleRank(b)) }))
    .sort((a, b) => roleRank(a.roles[0]) - roleRank(b.roles[0]))
    .map(({ name, roles }) => `${name}(${roles.join("·")})`)
    .join(", ");
}
