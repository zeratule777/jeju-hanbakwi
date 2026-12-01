// 구글 지도 주소를 만드는 순수 함수.
// 키가 필요한 Maps API 를 부르지 않고, 누구나 쓰는 '지도 퍼가기(embed)' 주소와 '지도에서 열기' 주소만 만듭니다.
// 그래서 화면에 비밀 키를 둘 필요가 없습니다.

const BASE = "https://www.google.com/maps";

/** 지도 글자 언어: 여행자의 언어(영어 · 중국어 간체 · 중국어 번체 · 일본어), 기사님께 보여 줄 때는 한국어 */
export type MapLang = "en" | "zh-CN" | "zh-TW" | "ja" | "ko";

/** iframe 에 넣을 지도 주소. query 는 장소 이름(한글 그대로 넣어도 됩니다). */
export function googleMapEmbedUrl(query: string, lang: MapLang = "en", zoom = 14): string {
  const params = new URLSearchParams({ q: query, hl: lang, z: String(zoom), output: "embed" });
  return `${BASE}?${params.toString()}`;
}

/** 새 창(또는 휴대폰의 구글 지도 앱)에서 여는 주소. 구글이 공개한 주소 형식(api=1)을 따릅니다. */
export function googleMapLinkUrl(query: string): string {
  const params = new URLSearchParams({ api: "1", query });
  return `${BASE}/search/?${params.toString()}`;
}
