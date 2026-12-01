// 한글 이름 옆에 붙는 '뜻' 줄. 한국어 화면은 영어 · 중국어 · 일본어 셋을, 외국어 화면은 그 언어 하나만 보여 줍니다.
// 서버 DB 가 아직 옛 모양이라 번역이 비어 있으면(빈 문자열 · 없음) 그 줄은 그리지 않습니다.
import { LANG_META, type PageLang, type Translated } from "@/lib/i18n/lang";

export function LocalNames({
  item,
  lang,
  as: Tag = "p",
  className = "",
}: {
  item: Partial<Translated>;
  lang: PageLang;
  as?: "p" | "span";
  className?: string;
}) {
  return (
    <>
      {LANG_META[lang].shows.map((key) =>
        item[key] ? (
          <Tag key={key} lang={LANG_META[key].htmlLang} className={className}>
            {item[key]}
          </Tag>
        ) : null,
      )}
    </>
  );
}
