"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { RepeaterRow, SubField } from "@/lib/resources";

const inputClass =
  "w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground outline-none focus:border-primary";

export function RepeaterField({
  name,
  subfields,
  value,
  onChange,
}: {
  name: string;
  subfields: SubField[];
  value: RepeaterRow[];
  onChange: (value: RepeaterRow[]) => void;
}) {
  const blank = (): RepeaterRow =>
    Object.fromEntries(subfields.map((s) => [s.name, s.type === "checkbox" ? true : ""]));

  const update = (index: number, key: string, next: string | boolean) =>
    onChange(value.map((row, i) => (i === index ? { ...row, [key]: next } : row)));

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= value.length) return;
    const next = [...value];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <div className="space-y-3">
      <input type="hidden" name={name} value={JSON.stringify(value)} />

      {value.map((row, index) => (
        <div key={index} className="flex flex-wrap items-end gap-3 rounded-md border border-border bg-card p-3">
          {subfields.map((s) =>
            s.type === "checkbox" ? (
              <label key={s.name} className="flex items-center gap-2 pb-2 text-sm text-foreground">
                <input
                  type="checkbox"
                  checked={Boolean(row[s.name])}
                  onChange={(e) => update(index, s.name, e.target.checked)}
                  className="h-4 w-4 accent-[var(--primary)]"
                />
                {s.label}
              </label>
            ) : (
              <div key={s.name} className={s.type === "number" ? "w-24" : "min-w-[10rem] flex-1"}>
                <label className="mb-1 block text-xs text-muted-foreground">{s.label}</label>
                <input
                  type={s.type === "number" ? "number" : "text"}
                  value={String(row[s.name] ?? "")}
                  onChange={(e) => update(index, s.name, e.target.value)}
                  placeholder={s.placeholder}
                  className={inputClass}
                />
              </div>
            )
          )}
          <div className="flex items-center gap-1 pb-1">
            <button type="button" aria-label="Move up" onClick={() => move(index, -1)} className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground">
              <ArrowUp size={16} />
            </button>
            <button type="button" aria-label="Move down" onClick={() => move(index, 1)} className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground">
              <ArrowDown size={16} />
            </button>
            <button type="button" aria-label="Remove row" onClick={() => onChange(value.filter((_, i) => i !== index))} className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-destructive">
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={() => onChange([...value, blank()])}
        className="inline-flex items-center gap-2 rounded-md border border-dashed border-border px-4 py-2 text-sm text-muted-foreground hover:border-primary hover:text-primary"
      >
        <Plus size={16} /> Add row
      </button>
    </div>
  );
}