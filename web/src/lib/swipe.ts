// 가로로 넘겨 보는 카드 줄의 계산. 화면 없이 테스트하려고 순수 함수로 뺐습니다.

/** 지금 가로 위치(scrollLeft)에서 가장 가까운 카드 번호. 카드 한 칸 폭(stride)은 카드 폭 + 간격. */
export function nearestIndex(scrollLeft: number, stride: number, count: number): number {
  if (count <= 0 || stride <= 0) return 0;
  const index = Math.round(scrollLeft / stride);
  return Math.min(Math.max(index, 0), count - 1);
}

/** 끝까지 넘겼는지. 끝에서는 '다음' 버튼을 끄려고 씁니다(소수점 오차 1px 허용). */
export function atEnd(scrollLeft: number, clientWidth: number, scrollWidth: number): boolean {
  return scrollLeft + clientWidth >= scrollWidth - 1;
}
