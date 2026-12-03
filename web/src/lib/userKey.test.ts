// 본인 Gemini 키: 모양 검사 · 이 브라우저에만 저장 · 가려 보여 주기. (가짜 저장소로 확인)
import { describe, expect, it } from "vitest";
import { clearUserKey, cleanUserKey, loadUserKey, maskUserKey, saveUserKey } from "./userKey";

const KEY = "AIzaUserOwnKey_0123456789abcdef"; // 모양만 맞춘 가짜 키

function memoryStorage() {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
}

const broken = {
  getItem: () => {
    throw new Error("막힘");
  },
  setItem: () => {
    throw new Error("막힘");
  },
  removeItem: () => {
    throw new Error("막힘");
  },
};

describe("cleanUserKey", () => {
  it("붙여 넣을 때 섞인 빈칸 · 줄바꿈은 지움", () => {
    expect(cleanUserKey(`  ${KEY}\n`)).toBe(KEY);
  });

  it("점이 든 새 모양 키(AQ.…)도 받음", () => {
    expect(cleanUserKey("AQ.FakeNewStyleKey_0123456789-abc")).toBe("AQ.FakeNewStyleKey_0123456789-abc");
  });

  it("서버와 같은 규칙으로 이상한 모양은 거름", () => {
    for (const bad of ["", "short", "a".repeat(19), "key/with/slash_0123456789", "x".repeat(201)]) {
      expect(cleanUserKey(bad)).toBeNull();
    }
  });
});

describe("저장 · 읽기 · 지우기", () => {
  it("저장한 키를 다시 읽고, 지우면 사라짐", () => {
    const storage = memoryStorage();
    expect(loadUserKey(storage)).toBeNull();
    expect(saveUserKey(` ${KEY} `, storage)).toBe(KEY);
    expect(loadUserKey(storage)).toBe(KEY);
    clearUserKey(storage);
    expect(loadUserKey(storage)).toBeNull();
  });

  it("모양이 틀리면 저장하지 않음", () => {
    const storage = memoryStorage();
    expect(saveUserKey("short", storage)).toBeNull();
    expect(storage.data.size).toBe(0);
  });

  it("저장소가 막혀도 죽지 않음(개인 창 등)", () => {
    expect(loadUserKey(broken)).toBeNull();
    expect(saveUserKey(KEY, broken)).toBe(KEY); // 이번 화면에서는 쓸 수 있게
    expect(() => clearUserKey(broken)).not.toThrow();
    expect(loadUserKey(null)).toBeNull();
  });
});

describe("maskUserKey", () => {
  it("앞 4 · 뒤 4 글자만 보여 줌", () => {
    expect(maskUserKey(KEY)).toBe("AIza…cdef");
    expect(maskUserKey(KEY)).not.toContain("UserOwnKey");
  });
});
