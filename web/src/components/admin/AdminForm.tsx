"use client";

// 여행지 추가 · 고치기 입력 칸. 칸 목록(lib/admin.ts 의 SPOT_FIELDS · FOREIGNER_FIELDS)대로 그립니다.
// 고칠 때는 바뀐 칸만 서버로 보냅니다(changedBody). 필수 칸이 비었거나 숫자 칸이 틀리면 저장 단추를 막습니다.
import { useState } from "react";
import { badNumbers, changedBody, createBody, missingRequired, toDraft, type Draft, type FieldDef } from "@/lib/admin";
import { btnOutline, btnPrimary, card, chip, inputClass } from "@/components/ui";

type Props = {
  title: string;
  fields: FieldDef[];
  /** 고칠 한 줄. 없으면 새로 추가 */
  row: Record<string, unknown> | null;
  saving: boolean;
  error: string | null;
  onSave: (body: Record<string, unknown>) => void;
  onCancel: () => void;
};

const MAX_TAGS = 5;

export function AdminForm({ title, fields, row, saving, error, onSave, onCancel }: Props) {
  const creating = row === null;
  const [original] = useState<Draft>(() => toDraft(fields, row));
  const [draft, setDraft] = useState<Draft>(original);

  const visible = fields.filter((field) => creating || !field.createOnly);
  const missing = missingRequired(fields, draft, creating);
  const notNumbers = badNumbers(fields, draft);
  const body = creating ? createBody(fields, draft) : changedBody(fields, original, draft);
  const nothingChanged = !creating && Object.keys(body).length === 0;
  const blocked = saving || missing.length > 0 || notNumbers.length > 0 || nothingChanged;

  const set = (key: string, value: Draft[string]) => setDraft((prev) => ({ ...prev, [key]: value }));

  return (
    <form
      className={`${card} space-y-4 p-5`}
      onSubmit={(event) => {
        event.preventDefault();
        if (!blocked) onSave(body);
      }}
    >
      <h2 className="text-lg font-bold">{title}</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        {visible.map((field) => {
          const id = `admin-${field.key}`;
          const value = draft[field.key];
          const wide = field.type === "textarea" || field.type === "tags";
          return (
            <div key={field.key} className={wide ? "sm:col-span-2" : undefined}>
              {field.type === "bool" ? (
                <label htmlFor={id} className="flex items-center gap-2 text-sm font-semibold">
                  <input id={id} type="checkbox" checked={value === true} onChange={(e) => set(field.key, e.target.checked)} />
                  {field.label}
                </label>
              ) : field.type === "tags" ? (
                <fieldset>
                  <legend className="mb-1 text-sm font-semibold">{field.label}</legend>
                  <div className="flex flex-wrap gap-2">
                    {field.options?.map((option) => {
                      const tags = value as string[];
                      const on = tags.includes(option);
                      return (
                        <button
                          key={option}
                          type="button"
                          aria-pressed={on}
                          disabled={!on && tags.length >= MAX_TAGS}
                          className={`${chip(on)} disabled:opacity-40`}
                          onClick={() => set(field.key, on ? tags.filter((t) => t !== option) : [...tags, option])}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              ) : (
                <>
                  <label htmlFor={id} className="mb-1 block text-sm font-semibold">
                    {field.label}
                    {field.required && <span className="text-primary"> *</span>}
                    {field.hint && <span className="ml-2 font-normal text-muted">{field.hint}</span>}
                  </label>
                  {field.type === "select" ? (
                    <select id={id} value={value as string} onChange={(e) => set(field.key, e.target.value)} className={inputClass}>
                      <option value="">고르세요</option>
                      {field.options?.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  ) : field.type === "textarea" ? (
                    <textarea
                      id={id}
                      rows={3}
                      value={value as string}
                      onChange={(e) => set(field.key, e.target.value)}
                      className="w-full rounded-card border border-line bg-surface px-4 py-2.5 text-sm"
                    />
                  ) : (
                    <input
                      id={id}
                      inputMode={field.type === "number" ? "decimal" : undefined}
                      value={value as string}
                      onChange={(e) => set(field.key, e.target.value)}
                      className={inputClass}
                    />
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>

      {missing.length > 0 && <p className="text-sm text-muted">필수 칸을 채워 주세요: {missing.join(", ")}</p>}
      {notNumbers.length > 0 && <p className="text-sm text-primary">숫자로 적어 주세요: {notNumbers.join(", ")}</p>}
      {error && (
        <p role="alert" className="text-sm font-semibold text-primary">
          {error}
        </p>
      )}

      <div className="flex gap-2">
        <button type="submit" disabled={blocked} className={btnPrimary}>
          {saving ? "저장 중..." : creating ? "추가하기" : nothingChanged ? "바뀐 칸 없음" : "고친 칸 저장"}
        </button>
        <button type="button" onClick={onCancel} className={btnOutline}>
          닫기
        </button>
      </div>
    </form>
  );
}
