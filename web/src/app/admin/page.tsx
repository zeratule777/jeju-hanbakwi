"use client";

// 관리자 화면: 탐색 관광지 · 외국인 명소 · 사용자 세 표를 탭으로.
// 관리자인지는 서버(/me 의 is_admin, ADMIN_EMAILS)가 정합니다. 화면이 숨기는 것은 편의이고, 막는 일은 서버의 /admin 이 합니다.
import { useState } from "react";
import { PlaceAdmin } from "@/components/admin/PlaceAdmin";
import { UserAdmin } from "@/components/admin/UserAdmin";
import { Loading } from "@/components/States";
import { btnOutline, btnPrimary, card } from "@/components/ui";
import { useMe } from "@/hooks/useAdmin";
import { useLogin } from "@/hooks/useLogin";

const TABS = [
  { value: "foreigner-spots", label: "외국인 명소" },
  { value: "spots", label: "탐색 관광지" },
  { value: "users", label: "사용자" },
] as const;

type Tab = (typeof TABS)[number]["value"];

function Notice({ children }: { children: React.ReactNode }) {
  return <div className={`${card} mx-auto max-w-md space-y-4 p-6 text-center`}>{children}</div>;
}

export default function AdminPage() {
  const login = useLogin();
  const me = useMe(login.token);
  const [tab, setTab] = useState<Tab>("foreigner-spots");

  let body: React.ReactNode;
  if (!login.configured) {
    body = <Notice>로그인 설정(NEXT_PUBLIC_SUPABASE_URL · ANON_KEY)이 없어 관리자 화면을 쓸 수 없어요.</Notice>;
  } else if (login.loading) {
    body = <Loading text="로그인을 확인하는 중이에요..." />;
  } else if (me.status === "signedOut") {
    body = (
      <Notice>
        <p>관리자 계정(구글)으로 로그인해 주세요.</p>
        <button type="button" className={btnPrimary} onClick={login.signIn}>
          구글로 로그인
        </button>
      </Notice>
    );
  } else if (me.status === "error") {
    body = (
      <Notice>
        <p role="alert">{me.message}</p>
        {me.relogin ? (
          // 만료된 로그인을 이 기기에서 지우고 구글 로그인을 새로 받습니다(새로 고침은 같은 토큰이라 되풀이됨).
          <button
            type="button"
            className={btnPrimary}
            onClick={async () => {
              await login.signOut();
              await login.signIn();
            }}
          >
            다시 로그인
          </button>
        ) : (
          <button type="button" className={btnOutline} onClick={() => window.location.reload()}>
            다시 확인
          </button>
        )}
      </Notice>
    );
  } else if (me.status === "checking") {
    body = <Loading text="관리자인지 확인하는 중이에요..." />;
  } else if (!me.me.is_admin) {
    body = (
      <Notice>
        <p>{me.me.email} 계정은 관리자가 아니에요.</p>
        <button type="button" className={btnOutline} onClick={login.signOut}>
          로그아웃
        </button>
      </Notice>
    );
  } else {
    const token = login.token as string; // 여기까지 왔으면 로그인한 상태
    body = (
      <div className="space-y-5">
        <div role="tablist" aria-label="관리할 것" className="flex gap-1 border-b border-line">
          {TABS.map((t) => (
            <button
              key={t.value}
              type="button"
              role="tab"
              aria-selected={tab === t.value}
              onClick={() => setTab(t.value)}
              className={`-mb-px border-b-2 px-4 py-2 text-sm font-semibold ${
                tab === t.value ? "border-primary text-primary" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        {/* key: 탭을 바꾸면 검색어 · 쪽을 처음부터 */}
        {tab === "users" ? <UserAdmin key="users" token={token} myId={me.me.id} /> : <PlaceAdmin key={tab} kind={tab} token={token} />}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-2xl font-extrabold">관리자</h1>
        {me.status === "ready" && (
          <p className="text-sm text-muted">
            {me.me.email}{" "}
            <button type="button" className="underline" onClick={login.signOut}>
              로그아웃
            </button>
          </p>
        )}
      </div>
      <p className="text-sm text-muted">여행지는 지우지 않고 숨깁니다(찜 · 일정이 가리키고 있어서). 숨긴 곳과 정지한 계정은 언제든 되돌릴 수 있어요.</p>
      {body}
    </div>
  );
}
