// docs/api.md 의 "자료 모양"을 그대로 옮긴 타입입니다. (임시 데이터 sample-spots.json 도 이 모양입니다)

export type Spot = {
  id: number;
  title: string;
  category: string;
  area: string;
  address: string;
  lat: number;
  lng: number;
  image_url: string | null; // 사진이 없으면 null → 대체 그림
  image_credit: string | null; // 사진 저작자·라이선스. 있으면 상세에서 반드시 표시
  image_source_url: string | null; // 사진 원본 설명 쪽 주소
  overview: string;
  one_liner: string;
  theme_tags: string[];
  indoor: boolean;
};

/** 외국인 여행자용 명소 (내 주제). docs/api.md 의 ForeignerSpot 과 같습니다. */
export type ForeignerSpotDto = {
  id: number;
  slug: string;
  ko: string;
  roman: string;
  en: string;
  zh: string; // 중국어(간체) 이름
  ja: string; // 일본어 이름
  zht: string; // 중국어(번체) 이름
  area: string; // 제주시 · 서귀포시 · 동부 · 서부
  kind: string;
  address: string;
  lat: number | null;
  lng: number | null;
  map_query: string;
  blurb_en: string;
  blurb_zh: string; // 중국어(간체) 한 줄 소개
  blurb_ja: string; // 일본어 한 줄 소개
  blurb_zht: string; // 중국어(번체) 한 줄 소개
  tip_ko: string;
  free: boolean;
  indoor: boolean;
  stay_minutes: number;
  english_sign: boolean;
  image_url: string | null; // 웹(web/public) 기준 사진 경로
  image_credit: string | null;
  image_source_url: string | null;
  gallery: GalleryPhotoDto[]; // 대표 사진 다음으로 넘겨 볼 사진(곳마다 2~5장, 서버 주소까지 붙은 완전한 주소)
};

/** 자세히 보기 창 갤러리의 사진 한 장 (docs/api.md 의 ForeignerSpot.gallery) */
export type GalleryPhotoDto = {
  image_url: string;
  image_credit: string;
  image_source_url: string | null;
};
