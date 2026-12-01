"use client";

// 낮과 밤, 시간대별로 즐길 거리. 낮/밤 칩으로 바꾸고, 활동을 누르면 오른쪽 지도가 그곳으로 바뀝니다.
// 고르고 정렬하는 계산은 lib/foreignerIdeas.ts 의 activitiesFor, 문구는 lib/i18n 의 화면 언어 문구를 씁니다.
import { useState } from "react";
import { Moon, Sun } from "lucide-react";
import { chip } from "@/components/ui";
import { GoogleMapFrame } from "./GoogleMapFrame";
import { LocalNames } from "./LocalNames";
import { TIME_ACTIVITIES, activitiesFor, type DayPeriod } from "@/lib/foreignerIdeas";
import type { PageLang } from "@/lib/i18n/lang";
import { messagesFor } from "@/lib/i18n/messages";

const PERIODS: DayPeriod[] = ["day", "night"];
const PERIOD_ICON = { day: Sun, night: Moon };
// 낮은 감귤빛 아침 하늘, 밤은 현무암 차콜 하늘처럼 머리 띠 색만 바꿉니다(색 값은 토큰 그대로).
const PERIOD_BAND: Record<DayPeriod, string> = {
  day: "bg-linear-to-r from-primary/20 to-sand text-ink",
  night: "bg-linear-to-r from-ink to-secondary text-white",
};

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
  // 활동의 권역은 서버와 같은 한글 이름(동부 …)이라 화면 언어로 바꿔 보여 줍니다.
  const areaName = (zone: string) => areas[zone as keyof typeof areas] ?? zone;

  return (
    <div className="overflow-hidden rounded-card border border-line bg-surface shadow-sm">
      <div className={`flex flex-wrap items-center justify-between gap-3 px-5 py-4 ${PERIOD_BAND[period]}`}>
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
        <p className="p-8 text-center text-muted">{t.empty}</p>
      ) : (
        <div className="grid gap-5 p-5 md:grid-cols-[1fr_1.1fr]">
          {/* 시간 순서 타임라인: 왼쪽 세로줄 + 동그라미 */}
          <ol className="relative space-y-3 border-l-2 border-line pl-5">
            {list.map((activity) => {
              const active = activity.id === selected.id;
              const text = t.items[activity.id];
              return (
                <li key={activity.id} className="relative">
                  <span
                    className={`absolute -left-[27px] top-4 h-3 w-3 rounded-full ring-4 ring-surface ${active ? "bg-primary" : "bg-line"}`}
                    aria-hidden="true"
                  />
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedId(activity.id)}
                    className={`w-full rounded-xl border p-3 text-left transition-colors ${
                      active ? "border-primary bg-primary/5" : "border-line hover:border-primary"
                    }`}
                  >
                    <p className="text-xs font-semibold text-muted">
                      {text.slot} · {text.hours}
                    </p>
                    <p lang="ko" className="mt-0.5 font-bold">
                      {activity.ko}
                    </p>
                    <LocalNames item={activity} lang={lang} className="text-sm text-muted" />
                    <span className="mt-2 inline-flex rounded-pill bg-secondary/10 px-2.5 py-0.5 text-xs font-medium text-secondary">
                      {areaName(activity.zone)}
                    </span>
                    {active && <p className="mt-2 break-keep border-t border-line pt-2 text-sm">💡 {text.tip}</p>}
                  </button>
                </li>
              );
            })}
          </ol>

          {/* 좁은 화면에서는 지도를 목록 위로 올려, 활동을 누르면 바로 보이게 합니다. */}
          <div className="order-first space-y-2 md:sticky md:top-4 md:order-none md:self-start">
            <p className="text-sm font-semibold">
              <span lang="ko">{selected.ko}</span> <span className="font-normal text-muted">· {areaName(selected.zone)}</span>
            </p>
            <GoogleMapFrame query={selected.mapQuery} label={selected.ko} lang={lang} />
          </div>
        </div>
      )}
      <p className="px-5 pb-4 text-xs text-muted">{t.note}</p>
    </div>
  );
}
