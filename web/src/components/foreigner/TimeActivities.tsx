"use client";

// 낮과 밤, 시간대별로 즐길 거리. 낮/밤 칩으로 바꾸고, 활동을 누르면 오른쪽 지도가 그곳으로 바뀝니다.
// 고르고 정렬하는 계산은 lib/foreignerIdeas.ts 의 activitiesFor, 문구는 lib/i18n 의 화면 언어 문구를 씁니다.
import { useState } from "react";
import { Moon, Sun } from "lucide-react";
import { chip } from "@/components/ui";
import { GoogleMapFrame } from "./GoogleMapFrame";
import { LocalNames } from "./LocalNames";
import { SKY_STARS, skyOpacity } from "@/lib/daySky";
import { TIME_ACTIVITIES, activitiesFor, type DayPeriod } from "@/lib/foreignerIdeas";
import type { PageLang } from "@/lib/i18n/lang";
import { messagesFor } from "@/lib/i18n/messages";

const PERIODS: DayPeriod[] = ["day", "night"];
const PERIOD_ICON = { day: Sun, night: Moon };
// 낮은 감귤빛 아침 하늘, 밤은 현무암 차콜 하늘(색 값은 토큰 그대로). 두 층을 겹쳐 두고 투명도만 바꿉니다.
const SKY_LAYER: Record<DayPeriod, string> = {
  day: "bg-linear-to-r from-primary/20 to-sand",
  night: "bg-linear-to-r from-ink to-secondary",
};
const BAND_TEXT: Record<DayPeriod, string> = { day: "text-ink", night: "text-white" };

export function TimeActivities({ lang }: { lang: PageLang }) {
  const messages = messagesFor(lang);
  const t = messages.time;
  const areas = messages.spots.areas;
  const [period, setPeriod] = useState<DayPeriod>("day");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const list = activitiesFor(TIME_ACTIVITIES, period);
  // 고른 것이 없거나 낮↔밤을 바꿔 목록에 없으면 첫 활동을 보여 줍니다.
  const selected = list.find((activity) => activity.id === selectedId) ?? list[0];
  const Icon = PERIOD_ICON[period];
  const sky = skyOpacity(period);
  // 활동의 권역은 서버와 같은 한글 이름(동부 …)이라 화면 언어로 바꿔 보여 줍니다.
  const areaName = (zone: string) => areas[zone as keyof typeof areas] ?? zone;

  return (
    // 밤이면 아래 일정 칸도 어두워집니다(A안). 색은 globals.css 의 --night-*, 바뀌는 속도는 .night-fade.
    // data-period 를 달아 두고, 안쪽은 group-data-[period=night]: 로 밤 색을 고릅니다.
    <div data-period={period} className="night-fade group overflow-hidden rounded-card border border-line bg-surface shadow-sm data-[period=night]:border-(--night-line) data-[period=night]:bg-(--night-panel)">
      {/* 오른쪽 pr-16 은 해 · 달 자리 — 글자 · 단추와 겹치지 않게 비워 둡니다. */}
      <div
        className={`sky-fade relative isolate flex flex-wrap items-center justify-between gap-3 overflow-hidden py-4 pl-5 pr-16 ${BAND_TEXT[period]}`}
      >
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          {PERIODS.map((key) => (
            <span key={key} className={`sky-fade absolute inset-0 ${SKY_LAYER[key]}`} style={{ opacity: sky[key] }} />
          ))}
          {SKY_STARS.map((star) => (
            <span
              key={`${star.x}-${star.y}`}
              className="sky-fade absolute rounded-full bg-white"
              style={{ left: `${star.x}%`, top: `${star.y}%`, width: star.size, height: star.size, opacity: sky.night * 0.85 }}
            />
          ))}
          {/* 해: 귤빛 동그라미, 달: 흰 동그라미에서 한쪽을 도려낸 초승달(.sky-moon) */}
          <span
            className="sky-fade absolute right-5 top-1/2 h-9 w-9 -translate-y-1/2 rounded-full bg-(--sky-sun)"
            style={{ opacity: sky.day }}
          />
          <span
            className="sky-fade absolute right-5 top-1/2 h-9 w-9 -translate-y-1/2 sky-moon rounded-full bg-white/90"
            style={{ opacity: sky.night }}
          />
        </span>
        <p className="flex items-center gap-2 font-semibold">
          <Icon size={20} aria-hidden="true" />
          {t.leads[period]}
        </p>
        <div className="flex gap-2" role="group" aria-label={t.periodsLabel}>
          {PERIODS.map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={period === key}
              onClick={() => {
                setPeriod(key);
                setSelectedId(null);
              }}
              className={chip(period === key)}
            >
              {t.periods[key]}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 || !selected ? (
        <p className="night-fade p-8 text-center text-muted group-data-[period=night]:text-(--night-muted)">{t.empty}</p>
      ) : (
        <div className="grid gap-5 p-5 md:grid-cols-[1fr_1.1fr]">
          {/* 시간 순서 타임라인: 왼쪽 세로줄 + 동그라미 */}
          <ol className="night-fade relative space-y-3 border-l-2 border-line pl-5 group-data-[period=night]:border-(--night-line)">
            {list.map((activity) => {
              const active = activity.id === selected.id;
              const text = t.items[activity.id];
              return (
                <li key={activity.id} className="relative">
                  <span
                    className={`night-fade absolute -left-[27px] top-4 h-3 w-3 rounded-full ring-4 ring-surface group-data-[period=night]:ring-(--night-panel) ${
                      active ? "bg-primary group-data-[period=night]:bg-(--sky-sun)" : "bg-line group-data-[period=night]:bg-(--night-line)"
                    }`}
                    aria-hidden="true"
                  />
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedId(activity.id)}
                    className={`night-fade w-full rounded-xl border p-3 text-left ${
                      active
                        ? "border-primary bg-primary/5 group-data-[period=night]:border-(--sky-sun) group-data-[period=night]:bg-(--night-card-on)"
                        : "border-line hover:border-primary group-data-[period=night]:border-(--night-line) group-data-[period=night]:bg-(--night-card) group-data-[period=night]:hover:border-(--sky-sun)"
                    }`}
                  >
                    <p className="night-fade text-xs font-semibold text-muted group-data-[period=night]:text-(--night-muted)">
                      {text.slot} · {text.hours}
                    </p>
                    <p lang="ko" className="night-fade mt-0.5 font-bold group-data-[period=night]:text-(--night-ink)">
                      {activity.ko}
                    </p>
                    <LocalNames item={activity} lang={lang} className="night-fade text-sm text-muted group-data-[period=night]:text-(--night-muted)" />
                    <span className="night-fade mt-2 inline-flex rounded-pill bg-secondary/10 px-2.5 py-0.5 text-xs font-medium text-secondary group-data-[period=night]:bg-(--night-chip) group-data-[period=night]:text-(--night-chip-ink)">
                      {areaName(activity.zone)}
                    </span>
                    {active && <p className="night-fade mt-2 break-keep border-t border-line pt-2 text-sm group-data-[period=night]:border-(--night-line) group-data-[period=night]:text-(--night-ink)">💡 {text.tip}</p>}
                  </button>
                </li>
              );
            })}
          </ol>

          {/* 좁은 화면에서는 지도를 목록 위로 올려, 활동을 누르면 바로 보이게 합니다.
              지도와 그 링크 · 단추는 밤에도 밝은 색 그대로라, 밤엔 밝은 판(불 켜진 창)에 얹어 읽기 쉽게 둡니다. */}
          <div className="night-fade order-first space-y-2 rounded-xl md:sticky md:top-4 md:order-none md:self-start group-data-[period=night]:bg-surface group-data-[period=night]:p-3">
            <p className="text-sm font-semibold">
              <span lang="ko">{selected.ko}</span> <span className="font-normal text-muted">· {areaName(selected.zone)}</span>
            </p>
            <GoogleMapFrame query={selected.mapQuery} label={selected.ko} lang={lang} />
          </div>
        </div>
      )}
      <p className="night-fade px-5 pb-4 text-xs text-muted group-data-[period=night]:text-(--night-muted)">{t.note}</p>
    </div>
  );
}
