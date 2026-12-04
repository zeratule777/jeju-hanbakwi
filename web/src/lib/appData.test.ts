// 앱(app/assets/foreigner/foreigner.json)의 문구 · 데이터가 웹 원본과 같은지 확인합니다.
// 웹을 고친 뒤 이 테스트가 실패하면, web 폴더에서 아래처럼 실행해 앱 파일을 새로 만드세요.
//   PowerShell:  $env:UPDATE_APP_DATA=1; npx vitest run src/lib/appData.test.ts; Remove-Item Env:UPDATE_APP_DATA
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { appImagePath, buildAppData } from "./appData";
import { messagesFor } from "./i18n/messages";

const APP_FILE = path.resolve(import.meta.dirname, "../../../app/assets/foreigner/foreigner.json");

describe("앱 데이터 내보내기", () => {
  it("웹 사진 주소를 앱 사진 경로로 바꾼다", () => {
    expect(appImagePath("/hero/S001.jpg")).toBe("assets/foreigner/hero/S001.jpg");
    expect(appImagePath("/foreigner-spots/udo.jpg")).toBe("assets/foreigner/spots/udo.jpg");
    expect(appImagePath("/foreigner-foods/momguk.jpg")).toBe("assets/foreigner/foods/momguk.jpg");
  });

  it("함수 문구를 빈칸 있는 글로 바꾼다", () => {
    const data = buildAppData();
    expect(data.messages.en.speak.voice).toBe("Voice: {name}");
    expect(data.messages.en.spots.stay).toEqual({ minutes: "About {m} min", hours: "About {h} h", hoursMinutes: "About {h} h {m} min" });
    expect(data.messages.ko.spots.stay.hoursMinutes).toBe("약 {h}시간 {m}분");
    expect(data.messages.ja.zones.listTitle).toContain("{zone}");
  });

  it("챗봇 문구를 웹과 같게 내보낸다", () => {
    const data = buildAppData();
    expect(data.messages.ja.chat).toEqual(messagesFor("ja").chat);
    expect(data.messages.en.chat.examples).toHaveLength(3);
  });

  it("음식 10가지와 음식 칸 문구를 앱 사진 경로로 내보낸다", () => {
    const data = buildAppData();
    expect(data.foods).toHaveLength(10);
    expect(data.foods[0].photo.src).toBe("assets/foreigner/foods/momguk.jpg");
    expect(data.foods[0].gallery[0].src).toBe("assets/foreigner/foods/momguk-1.jpg"); // 갤러리 사진도 앱 경로로
    expect(data.foods.find((food) => food.id === "bing-tteok")!.gallery).toEqual([]);
    expect(data.messages.ja.foods.ingredients).toBe("主な材料");
  });

  it("지도 · 음식 카드처럼 앱이 다르게 움직이는 곳은 앱용 문장을 넣는다(웹 문장은 그대로)", () => {
    const data = buildAppData();
    for (const lang of ["ko", "en", "zh", "zht", "ja"] as const) {
      const web = messagesFor(lang);
      const app = data.messages[lang];
      expect(app.page.demoLead).toBe(web.app.demoLead);
      expect(app.page.timeLead).toBe(web.app.timeLead);
      expect(app.show.noMap).toBe(web.app.noMap);
      expect(app.foods.lead).toBe(web.app.foodsLead);
      expect(app.foods.tapHint).toBe(web.app.foodsTapHint);
      expect(app.page.timeLead, `${lang}: 웹 문장과 같으면 앱에 틀린 안내가 나감`).not.toBe(web.page.timeLead);
      expect(app).not.toHaveProperty("app"); // 바꿔 넣었으니 따로 보내지 않음
    }
    expect(data.messages.en.page.timeLead).not.toContain("move the map");
    expect(data.messages.ko.foods.lead).toContain("카드를 누르면");
  });

  it("앱 파일이 웹 원본과 같다", () => {
    const json = `${JSON.stringify(buildAppData(), null, 2)}\n`;
    if (process.env.UPDATE_APP_DATA === "1") writeFileSync(APP_FILE, json, "utf8");
    expect(existsSync(APP_FILE)).toBe(true);
    expect(readFileSync(APP_FILE, "utf8")).toBe(json);
  });
});
