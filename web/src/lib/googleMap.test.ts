import { describe, expect, it } from "vitest";
import { googleMapEmbedUrl, googleMapLinkUrl } from "./googleMap";

describe("googleMapEmbedUrl", () => {
  it("장소 이름·언어·확대 정도를 담은 퍼가기 주소를 만든다", () => {
    const url = new URL(googleMapEmbedUrl("성산일출봉", "ko", 13));
    expect(url.origin + url.pathname).toBe("https://www.google.com/maps");
    expect(url.searchParams.get("q")).toBe("성산일출봉");
    expect(url.searchParams.get("hl")).toBe("ko");
    expect(url.searchParams.get("z")).toBe("13");
    expect(url.searchParams.get("output")).toBe("embed");
  });

  it("언어를 주지 않으면 영어 지도", () => {
    expect(new URL(googleMapEmbedUrl("협재해수욕장")).searchParams.get("hl")).toBe("en");
  });

  it("띄어쓰기·특수문자가 있어도 주소가 깨지지 않는다", () => {
    const url = new URL(googleMapEmbedUrl("제주 동문재래시장 & 야시장"));
    expect(url.searchParams.get("q")).toBe("제주 동문재래시장 & 야시장");
  });
});

describe("googleMapLinkUrl", () => {
  it("구글 지도 검색 주소(api=1)를 만든다", () => {
    const url = new URL(googleMapLinkUrl("천지연폭포"));
    expect(url.pathname).toBe("/maps/search/");
    expect(url.searchParams.get("api")).toBe("1");
    expect(url.searchParams.get("query")).toBe("천지연폭포");
  });
});
