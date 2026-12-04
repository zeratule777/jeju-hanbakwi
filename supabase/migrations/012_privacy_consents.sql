-- 012_privacy_consents.sql — 개인정보 수집·이용 동의 기록 (docs/privacy.md, docs/api.md 의 /me/consent)
-- 챗봇을 쓰려고 처음 로그인한 사람이 "어느 버전의 동의서에 · 언제" 동의했는지 남깁니다.
-- 서버는 지금 버전에 동의하고 철회하지 않은 줄이 있어야 /chat 을 쓰게 합니다.
-- Supabase SQL Editor · Vercel Storage > Query 어디서나 그대로 붙여 넣고 실행합니다. (명령 하나 · 여러 번 실행해도 안전)
-- 실행 뒤 확인: select count(*) from public.privacy_consents;  → 0 (처음)
do $consent$
begin
  -- 동의할 때마다 한 줄. 철회하면 지우지 않고 withdrawn_at 을 적어 "동의했다가 철회함"이 남게 합니다.
  create table if not exists public.privacy_consents (
    id            bigint generated always as identity primary key,
    user_id       uuid not null references auth.users (id) on delete cascade,  -- 계정을 지우면 기록도 지움
    version       text not null,                                               -- 동의서 버전(예: 2026-12-04)
    agreed_at     timestamptz not null default now(),
    withdrawn_at  timestamptz                                                  -- 철회한 시각(없으면 아직 유효)
  );

  -- "이 사람의 아직 유효한 동의"를 빨리 찾습니다.
  create index if not exists privacy_consents_user_idx on public.privacy_consents (user_id, agreed_at desc);

  -- 화면은 이 표를 직접 읽지 못합니다. 서버(service_role)만 읽고 씁니다.
  alter table public.privacy_consents enable row level security;
  revoke all on public.privacy_consents from anon, authenticated;
  grant all on public.privacy_consents to service_role;

  -- PostgREST(Supabase 의 API)가 새 표를 바로 알아보게 합니다.
  perform pg_notify('pgrst', 'reload schema');
end
$consent$;
