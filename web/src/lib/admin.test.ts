// 관리자 화면 계산: 입력 칸 ↔ 보낼 값, 보낸 칸만 고치기, 필수 칸, 쪽 수. (docs/api.md 의 /admin)
import { describe, expect, it } from "vitest";
import {
  adminErrorText, appendPage, badNumbers, changedBody, createBody, FOREIGNER_FIELDS, hiddenParam, missingRequired, needsRelogin, replaceItem,
  SPOT_FIELDS, toDraft,
} from "./admin";

const SPOT = {
  id: 4, title: "천지연폭포", category: "관광지", area: "서귀포시", address: "", lat: 33.2, lng: 126.5,
  image_url: null, image_credit: null, image_source_url: null, overview: "", one_liner: "폭포",
  theme_tags: ["폭포"], indoor: false, hidden: false, source: "sample",
};

describe("toDraft", () => {
  it("null 은 빈 글자, 숫자는 글자, 켜고 끄는 칸 · 테마는 그대로", () => {
    const draft = toDraft(SPOT_FIELDS, SPOT);
    expect(draft.image_url).toBe("");
    expect(draft.lat).toBe("33.2");
    expect(draft.indoor).toBe(false);
    expect(draft.theme_tags).toEqual(["폭포"]);
  });

  it("새로 추가할 때는 모두 빈 값", () => {
    const draft = toDraft(FOREIGNER_FIELDS);
    expect(draft.slug).toBe("");
    expect(draft.free).toBe(false);
  });
});

describe("changedBody", () => {
  it("바뀐 칸만 보낸다", () => {
    const original = toDraft(SPOT_FIELDS, SPOT);
    const draft = { ...original, one_liner: "  폭포 앞 산책 ", indoor: true };
    expect(changedBody(SPOT_FIELDS, original, draft)).toEqual({ one_liner: "폭포 앞 산책", indoor: true });
  });

  it("아무것도 안 바꾸면 빈 본문", () => {
    const original = toDraft(SPOT_FIELDS, SPOT);
    expect(changedBody(SPOT_FIELDS, original, { ...original })).toEqual({});
  });

  it("숫자 칸은 숫자로, 비운 숫자 · 사진 경로는 보내지 않는다", () => {
    const original = toDraft(SPOT_FIELDS, SPOT);
    expect(changedBody(SPOT_FIELDS, original, { ...original, lat: "33.5" })).toEqual({ lat: 33.5 });
    expect(changedBody(SPOT_FIELDS, original, { ...original, lat: "" })).toEqual({});
  });

  it("출처는 비우면 빈 글자로 보낸다(서버가 '출처 없음'으로 저장)", () => {
    const original = toDraft(SPOT_FIELDS, { ...SPOT, image_credit: "홍길동" });
    expect(changedBody(SPOT_FIELDS, original, { ...original, image_credit: "" })).toEqual({ image_credit: "" });
  });

  it("slug 처럼 추가할 때만 쓰는 칸은 고쳐도 보내지 않는다", () => {
    const original = toDraft(FOREIGNER_FIELDS, { slug: "seongsan", ko: "성산일출봉" });
    expect(changedBody(FOREIGNER_FIELDS, original, { ...original, slug: "other" })).toEqual({});
  });
});

describe("createBody", () => {
  it("채운 칸만 보내고, 비운 글 칸 · 숫자 칸은 뺀다", () => {
    const draft = { ...toDraft(SPOT_FIELDS), title: "새 오름", category: "관광지", area: "동부", theme_tags: ["오름"] };
    expect(createBody(SPOT_FIELDS, draft)).toEqual({
      title: "새 오름", category: "관광지", area: "동부", theme_tags: ["오름"], indoor: false,
    });
  });
});

describe("missingRequired · badNumbers", () => {
  it("추가할 때는 slug 까지 필수", () => {
    const draft = { ...toDraft(FOREIGNER_FIELDS), ko: "한라산" };
    expect(missingRequired(FOREIGNER_FIELDS, draft, true)).toEqual(["slug(주소 이름)", "소리 나는 대로", "영어 이름", "권역", "종류"]);
  });

  it("고칠 때는 slug 를 보지 않는다", () => {
    const draft = toDraft(FOREIGNER_FIELDS, { ko: "한라산", roman: "Hallasan", en: "Hallasan", area: "제주시", kind: "오름·산" });
    expect(missingRequired(FOREIGNER_FIELDS, draft, false)).toEqual([]);
  });

  it("숫자 칸에 글자를 넣으면 알려 준다", () => {
    expect(badNumbers(SPOT_FIELDS, { ...toDraft(SPOT_FIELDS), lat: "북쪽" })).toEqual(["위도"]);
  });
});

describe("목록 도우미", () => {
  it("숨김 거르기 → hidden 쿼리", () => {
    expect(hiddenParam("all")).toBeUndefined();
    expect(hiddenParam("shown")).toBe(false);
    expect(hiddenParam("hidden")).toBe(true);
  });

  it("더 보기: 받은 것 뒤에 이어 붙이고 다음 커서를 바꾼다", () => {
    const first = appendPage([], { items: [{ id: 1 }, { id: 2 }], next_cursor: 2 });
    expect(first).toEqual({ items: [{ id: 1 }, { id: 2 }], nextCursor: 2 });
    const more = appendPage(first.items, { items: [{ id: 3 }], next_cursor: null });
    expect(more).toEqual({ items: [{ id: 1 }, { id: 2 }, { id: 3 }], nextCursor: null });
  });

  it("더 보기: 그사이 바뀌어 같은 줄이 또 와도 한 번만", () => {
    expect(appendPage([{ id: 1 }, { id: 2 }], { items: [{ id: 2 }, { id: 3 }], next_cursor: 3 }).items.map((i) => i.id)).toEqual([1, 2, 3]);
  });

  it("고친 줄만 제자리에서 바꾼다", () => {
    const items = [{ id: 1, hidden: false }, { id: 2, hidden: false }, { id: 3, hidden: false }];
    expect(replaceItem(items, { id: 2, hidden: true })).toEqual([{ id: 1, hidden: false }, { id: 2, hidden: true }, { id: 3, hidden: false }]);
  });

  it("오류 글: 서버가 준 까닭이 있으면 그 글", () => {
    expect(adminErrorText(409, "같은 slug 의 명소가 이미 있습니다.")).toBe("같은 slug 의 명소가 이미 있습니다.");
    expect(adminErrorText(403, "무엇이든")).toBe("관리자만 쓸 수 있어요.");
    expect(adminErrorText(null)).toContain("서버에 연결하지 못했어요");
  });

  it("401 만 다시 로그인으로 푼다(새로 고침으로는 같은 토큰이라 되풀이됨)", () => {
    expect(needsRelogin(401)).toBe(true);
    expect(needsRelogin(403)).toBe(false);
    expect(needsRelogin(500)).toBe(false);
    expect(needsRelogin(null)).toBe(false);
  });
});
