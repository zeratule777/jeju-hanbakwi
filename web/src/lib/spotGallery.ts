// 명소 자세히 보기 창의 사진 갤러리 계산. 화면 없이 테스트하려고 순수 함수로 뺐습니다.
import type { ForeignerSpotDto } from "./types";

/** 갤러리에 보여 줄 사진 한 장. 사진마다 출처(저작자 · 라이선스)가 달라 함께 들고 다닙니다. */
export type GalleryItem = { src: string; credit: string | null; sourceUrl: string | null };

/**
 * 대표 사진(웹이 내주는 사진)을 맨 앞에, 그다음 서버가 내준 갤러리 사진을 이어 붙입니다.
 * 주소가 빈 사진은 뺍니다. 서버가 꺼져 내장 샘플을 쓸 때는 갤러리가 비어 대표 사진 한 장만 남습니다.
 */
export function galleryItems(spot: Pick<ForeignerSpotDto, "image_url" | "image_credit" | "image_source_url" | "gallery">): GalleryItem[] {
  const items: GalleryItem[] = [];
  if (spot.image_url) items.push({ src: spot.image_url, credit: spot.image_credit, sourceUrl: spot.image_source_url });
  for (const photo of spot.gallery ?? []) {
    if (photo.image_url) items.push({ src: photo.image_url, credit: photo.image_credit || null, sourceUrl: photo.image_source_url });
  }
  return items;
}

/** 이전(-1) · 다음(+1)으로 옮긴 번호. 끝에서 반대쪽으로 돌지 않습니다(손가락으로 넘기는 줄과 같게). */
export function stepIndex(index: number, delta: number, count: number): number {
  if (count <= 0) return 0;
  return Math.min(Math.max(index + delta, 0), count - 1);
}
