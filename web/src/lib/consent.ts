// 개인정보 수집 · 이용 동의의 계산(순수 함수). 화면 없이 테스트합니다. 서버 약속은 docs/api.md 의 /me/consent, 글은 docs/privacy.md.

/**
 * 이 화면이 보여 주는 동의서의 버전. 서버 services/consent.py 의 CONSENT_VERSION 과 같아야 합니다.
 * 동의서 글을 바꾸면 서버 · 이 값 · 앱(foreigner.json, appData 로 다시 만듦)을 함께 올립니다.
 */
export const CONSENT_VERSION = "2026-12-04";

/** GET · POST /me/consent 의 응답 */
export type ConsentStatus = { version: string; agreed: boolean; agreed_at: string | null };

/**
 * 동의 상태(화면이 무엇을 보여 줄지).
 * signedOut 로그인 전 · checking 확인 중 · needed 동의 창 · agreed 챗봇 사용 가능
 * stale 화면의 동의서가 서버보다 옛것(409) · error 서버에 닿지 못함
 */
export type ConsentState = "signedOut" | "checking" | "needed" | "agreed" | "stale" | "error";

/** 서버 응답 → 상태. 서버의 지금 버전이 이 화면의 버전과 다르면(배포가 어긋남) 동의를 받을 수 없으니 stale. */
export function consentStateFrom(status: ConsentStatus): ConsentState {
  if (status.version !== CONSENT_VERSION) return "stale";
  return status.agreed ? "agreed" : "needed";
}

/** 필수 두 칸(수집 · 이용, 국외 이전)을 모두 골라야 '동의하고 계속'을 누를 수 있습니다. */
export function canAgree(collect: boolean, transfer: boolean, saving: boolean): boolean {
  return collect && transfer && !saving;
}

/** 문구 안의 {v} 를 동의서 버전으로 바꿉니다(앱과 같은 문구를 쓰려고 함수 대신 빈칸 글로 둠). */
export function fillVersion(template: string, version: string = CONSENT_VERSION): string {
  return template.replace("{v}", version);
}
