// 개인정보 동의 계산 · 다섯 언어 문구. (docs/privacy.md, docs/api.md 의 /me/consent)
import { describe, expect, it } from "vitest";
import { canAgree, CONSENT_VERSION, consentStateFrom, fillVersion } from "./consent";
import { FOREIGN_LANGS, type PageLang } from "./i18n/lang";
import { messagesFor } from "./i18n/messages";

const HANGUL = /\p{Script=Hangul}/u;
const ALL: PageLang[] = ["ko", ...FOREIGN_LANGS];

describe("consentStateFrom", () => {
  it("지금 버전에 동의했으면 agreed, 아니면 needed", () => {
    expect(consentStateFrom({ version: CONSENT_VERSION, agreed: true, agreed_at: "2026-12-04T00:00:00+00:00" })).toBe("agreed");
    expect(consentStateFrom({ version: CONSENT_VERSION, agreed: false, agreed_at: null })).toBe("needed");
  });

  it("서버의 버전이 화면과 다르면(배포 어긋남) 동의를 받지 않고 stale", () => {
    expect(consentStateFrom({ version: "2099-01-01", agreed: false, agreed_at: null })).toBe("stale");
    expect(consentStateFrom({ version: "2099-01-01", agreed: true, agreed_at: "x" })).toBe("stale");
  });
});

describe("canAgree", () => {
  it("필수 두 칸을 모두 골라야 하고, 저장 중에는 막는다", () => {
    expect(canAgree(true, true, false)).toBe(true);
    expect(canAgree(true, false, false)).toBe(false);
    expect(canAgree(false, true, false)).toBe(false);
    expect(canAgree(true, true, true)).toBe(false);
  });
});

describe("처리방침 · 동의 문구", () => {
  it("{v} 를 동의서 버전으로 채운다", () => {
    expect(fillVersion("버전 {v}")).toBe(`버전 ${CONSENT_VERSION}`);
  });

  it("다섯 언어 모두 같은 개수의 절 · 항목 · 동의 줄, 빈 문구 없음, 버전 빈칸 있음", () => {
    const ko = messagesFor("ko").privacy;
    for (const lang of ALL) {
      const t = messagesFor(lang).privacy;
      expect(t.version, lang).toContain("{v}");
      expect(t.sections.map((s) => s.items.length), lang).toEqual(ko.sections.map((s) => s.items.length));
      expect(t.consent.rows.length, lang).toBe(ko.consent.rows.length);
      const texts = [t.link, t.title, t.sample, t.back, ...t.sections.flatMap((s) => [s.title, ...s.items]),
        ...t.consent.rows.flatMap((r) => [r.label, r.value]), ...Object.values(t.consent).filter((v) => typeof v === "string"), ...Object.values(t.inChat)];
      for (const text of texts) expect(String(text).trim(), lang).toBeTruthy();
    }
  });

  it("외국어 처리방침 · 동의 창에는 한글이 섞이지 않았다", () => {
    for (const lang of FOREIGN_LANGS) {
      expect(HANGUL.test(JSON.stringify(messagesFor(lang).privacy)), lang).toBe(false);
    }
  });

  it("동의서는 국외 이전(Google · Gemini)과 거부할 권리를 알린다", () => {
    for (const lang of ALL) {
      const c = messagesFor(lang).privacy.consent;
      expect(c.agreeTransfer, lang).toMatch(/Gemini/);
      expect(c.rows.map((r) => r.value).join(" "), lang).toMatch(/Google/);
    }
  });
});
