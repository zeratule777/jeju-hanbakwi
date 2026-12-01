// 외국인 여행자 화면의 한국어 견본(/foreigner). 한글 옆에 영어 · 중국어 · 일본어 뜻을 모두 보여 줍니다.
// 여행자는 홈(/)에서 언어를 골라 /foreigner/en · zh · ja 로 들어갑니다.
import type { Metadata } from "next";
import { ForeignerPage } from "@/components/foreigner/ForeignerPage";
import { FOREIGNER } from "@/lib/brand";

export const metadata: Metadata = { title: FOREIGNER.homeCardTitle, description: FOREIGNER.lead };

export default function ForeignerKoreanPage() {
  return <ForeignerPage lang="ko" />;
}
