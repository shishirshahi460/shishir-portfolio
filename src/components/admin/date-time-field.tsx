"use client";

import { useState, useSyncExternalStore } from "react";

const subscribe = () => () => {};

function toLocalInput(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Browser ko local samay dekhaune, server lai UTC (ISO) pathaune */
export function DateTimeField({
  name,
  label,
  defaultIso = "",
  error,
}: {
  name: string;
  label: string;
  defaultIso?: string;
  error?: string;
}) {
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const [iso, setIso] = useState(defaultIso);

  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-foreground">{label}</label>
      {mounted ? (
        <input
          type="datetime-local"
          value={iso ? toLocalInput(iso) : ""}
          onChange={(e) => setIso(e.target.value ? new Date(e.target.value).toISOString() : "")}
          className="w-full rounded-md border border-input bg-card px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
      ) : (
        <div className="h-[2.65rem] rounded-md border border-input bg-card" />
      )}
      <input type="hidden" name={name} value={iso} />
      {error && <p className="mt-1.5 text-xs text-destructive">{error}</p>}
    </div>
  );
}