"use client";

// 개인정보 수집 · 이용 동의 상태: 로그인하면 서버(/me/consent)에 물어 동의 창을 띄울지 정하고, 동의 · 철회를 보냅니다.
// 챗봇은 질문이 Google(Gemini)로 가므로 지금 버전 동의가 있어야 쓸 수 있습니다(서버도 403 으로 막음).
// 로그인 토큰은 useLogin 이 줍니다. 계산은 lib/consent.ts, 서버 부르기는 lib/api.ts.
import { useCallback, useEffect, useState } from "react";
import { agreeConsent, ConsentError, fetchConsent, withdrawConsent } from "@/lib/api";
import { CONSENT_VERSION, consentStateFrom, type ConsentState } from "@/lib/consent";

export function useConsent(token: string | null) {
  // 토큰마다 확인한 결과를 적어 두고, 지금 토큰의 것이 아니면 '확인 중'으로 봅니다(effect 안에서 상태를 먼저 비우지 않으려고).
  const [result, setResult] = useState<{ token: string; state: ConsentState } | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!token) return;
    let alive = true;
    fetchConsent(token)
      .then((status) => alive && setResult({ token, state: consentStateFrom(status) }))
      // 서버가 꺼져 있으면 동의 창을 띄우지 않고 '확인 못 함'으로 둡니다(화면은 그대로 씀).
      .catch(() => alive && setResult({ token, state: "error" }));
    return () => {
      alive = false;
    };
  }, [token, retry]);

  const state: ConsentState = !token ? "signedOut" : result?.token === token ? result.state : "checking";

  /** 필수 두 칸을 고른 뒤 '동의하고 계속'. 화면이 보여 준 버전을 보냅니다. */
  const agree = useCallback(async () => {
    if (!token) return;
    setSaving(true);
    setSaveFailed(false);
    try {
      const status = await agreeConsent(token, CONSENT_VERSION);
      setResult({ token, state: consentStateFrom(status) });
    } catch (caught) {
      if (caught instanceof ConsentError && caught.status === 409) setResult({ token, state: "stale" });
      else setSaveFailed(true);
    } finally {
      setSaving(false);
    }
  }, [token]);

  /** 동의 철회. 성공하면 다시 동의가 필요한 상태(동의 창)가 됩니다. */
  const withdraw = useCallback(async () => {
    if (!token) return;
    try {
      await withdrawConsent(token);
      setResult({ token, state: "needed" });
    } catch {
      setSaveFailed(true);
    }
  }, [token]);

  /** 챗봇이 403(동의 없음)을 받았을 때 — 서버 기준으로 다시 확인합니다. */
  const recheck = useCallback(() => setRetry((n) => n + 1), []);

  return { state, saving, saveFailed, agree, withdraw, recheck };
}
