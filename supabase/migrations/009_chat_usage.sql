-- 009_chat_usage.sql — 한국어 도우미 챗봇(/chat) 사용 기록
-- 계정마다 무료 3번(서버 키)을 세고, 1분에 6번 넘게 부르지 못하게 하려고 씁니다. (docs/api.md 의 POST /chat)
-- Supabase SQL Editor · Vercel Storage > Query 어디서나 그대로 붙여 넣고 실행합니다. (명령 하나 · 여러 번 실행해도 안전)
-- 실행 뒤 확인: select count(*) from public.chat_usage;  → 0 (처음)
do $chat$
begin
  -- 챗봇에 한 번 물을 때마다 서버가 한 줄씩 적습니다.
  -- 질문 · 답 · 본인 키는 적지 않습니다. "누가 · 언제 · 어떤 키로"만 적습니다.
  create table if not exists public.chat_usage (
    id          bigint generated always as identity primary key,
    user_id     uuid not null references auth.users (id) on delete cascade,  -- 계정을 지우면 기록도 지움
    key_source  text not null check (key_source in ('server', 'user')),      -- 서버 키(무료 횟수) / 본인 키
    created_at  timestamptz not null default now()
  );

  -- "이 사람이 서버 키로 몇 번" · "이 사람이 최근 1분에 몇 번"을 빨리 셉니다.
  create index if not exists chat_usage_user_idx on public.chat_usage (user_id, created_at desc);

  -- 화면은 이 표를 직접 읽지 못합니다. 서버(service_role)만 읽고 씁니다.
  alter table public.chat_usage enable row level security;
  revoke all on public.chat_usage from anon, authenticated;
  grant all on public.chat_usage to service_role;

  -- PostgREST(Supabase 의 API)가 새 표를 바로 알아보게 합니다.
  perform pg_notify('pgrst', 'reload schema');
end
$chat$;
