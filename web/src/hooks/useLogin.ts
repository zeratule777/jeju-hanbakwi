"use client";

// 구글 로그인 상태: 로그인 토큰(서버에 보낼 것) · 이메일 · 로그인 / 로그아웃.
// Supabase 는 로그인에만 씁니다(AGENTS.md). 데이터 · 횟수는 모두 우리 서버(/chat)가 정합니다.
// main 브랜치의 AuthProvider 에서 챗봇에 필요한 만큼만 가져왔습니다.
import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { getSupabase, supabaseConfigured } from "@/lib/supabase";

export function useLogin() {
  const [session, setSession] = useState<Session | null>(null);
  // 설정이 없으면 확인할 세션도 없으므로 처음부터 loading=false
  const [loading, setLoading] = useState(supabaseConfigured);

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;
    // 처음 열 때의 세션(구글에서 돌아온 직후 주소의 토큰도 여기서 처리됩니다)
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    // 로그인 · 로그아웃 · 토큰 갱신이 일어날 때마다 알려 줍니다.
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  /** 구글 로그인 뒤 지금 보던 화면으로 돌아옵니다(Supabase 의 Redirect URLs 에 이 주소가 있어야 함). */
  const signIn = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) return;
    await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.href.split("#")[0] } });
  }, []);

  const signOut = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    // Supabase 에 닿지 못하면 이 기기에 저장된 로그인만이라도 지웁니다.
    if (error) await supabase.auth.signOut({ scope: "local" });
  }, []);

  return {
    configured: supabaseConfigured,
    loading,
    token: session?.access_token ?? null,
    email: session?.user.email ?? null,
    signIn,
    signOut,
  };
}
