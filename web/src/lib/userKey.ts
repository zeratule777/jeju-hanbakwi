// 사용자가 넣은 본인 Gemini 키를 이 브라우저에만 저장합니다. (서버 · DB 에는 저장하지 않음 — docs/api.md 의 POST /chat)
// 오늘 무료 횟수를 다 쓴 뒤에 이 키로 묻습니다. 개인 창 · 저장 막힘에서는 저장이 안 될 수 있어 모든 읽기 · 쓰기를 try 로 감쌉니다.

const STORAGE_KEY = "jeju-hanbakwi.gemini-key";

/** 저장소 모양(테스트에서는 가짜를 넣습니다). */
type KeyStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function browserStorage(): KeyStorage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

/** 키 모양(서버와 같은 규칙: 영문 · 숫자 · - · _ · . 20~200자 — 새 키는 "AQ." 로 시작). 붙여 넣을 때 섞인 빈칸은 지웁니다. */
export function cleanUserKey(raw: string): string | null {
  const key = raw.replace(/\s+/g, "");
  return /^[A-Za-z0-9_.-]{20,200}$/.test(key) ? key : null;
}

export function loadUserKey(storage: KeyStorage | null = browserStorage()): string | null {
  try {
    return cleanUserKey(storage?.getItem(STORAGE_KEY) ?? "");
  } catch {
    return null;
  }
}

/** 저장에 성공하면 다듬은 키, 모양이 틀리면 null(저장하지 않음). */
export function saveUserKey(raw: string, storage: KeyStorage | null = browserStorage()): string | null {
  const key = cleanUserKey(raw);
  if (!key) return null;
  try {
    storage?.setItem(STORAGE_KEY, key);
  } catch {
    // 저장이 막혀도 이번 화면에서는 쓸 수 있게 키를 돌려줍니다.
  }
  return key;
}

export function clearUserKey(storage: KeyStorage | null = browserStorage()): void {
  try {
    storage?.removeItem(STORAGE_KEY);
  } catch {
    // 지울 수 없으면 할 일이 없습니다.
  }
}

/** 화면에 보여 줄 때는 앞 4 · 뒤 4 글자만(어깨 너머로 키가 보이지 않게). */
export function maskUserKey(key: string): string {
  return `${key.slice(0, 4)}…${key.slice(-4)}`;
}
