// 커서 방식 목록에서 되풀이되는 계산. (서버 services/paging.py 와 짝)
// 서버는 { items, next_cursor } 를 주고, 화면은 '더 보기'를 누를 때마다 next_cursor 로 다음 묶음을 받아 뒤에 붙입니다.

export type CursorPage<T> = { items: T[]; next_cursor: number | null };

/** 받은 목록 뒤에 다음 묶음을 이어 붙입니다. 같은 id 가 또 오면(그사이 추가 · 숨김) 한 번만 둡니다. */
export function appendPage<T extends { id: number | string }>(items: T[], page: CursorPage<T>): { items: T[]; nextCursor: number | null } {
  const seen = new Set(items.map((item) => item.id));
  return { items: [...items, ...page.items.filter((item) => !seen.has(item.id))], nextCursor: page.next_cursor };
}
