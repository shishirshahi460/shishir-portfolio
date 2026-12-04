import { formatYear } from "@/lib/utils";
import type { PublicEducation } from "@/types/content";

function period(e: PublicEducation) {
  const start = formatYear(e.startDate);
  const end = e.current ? "Present" : formatYear(e.endDate);
  if (!start && !end) return "";
  return [start, end].filter(Boolean).join(" – ");
}

export function EducationList({ items }: { items: PublicEducation[] }) {
  return (
    <ul className="divide-y divide-border border-y border-border">
      {items.map((e) => (
        <li
          key={`${e.institution}-${e.degree}`}
          className="flex flex-col gap-1 py-5 sm:flex-row sm:items-baseline sm:justify-between"
        >
          <div>
            <h3 className="text-base font-semibold">
              {e.degree}
              {e.field ? `, ${e.field}` : ""}
            </h3>
            <p className="text-sm text-muted-foreground">
              {e.institution}
              {e.location ? ` · ${e.location}` : ""}
            </p>
            {e.description && <p className="mt-2 text-sm">{e.description}</p>}
          </div>
          {period(e) && <p className="text-sm text-muted-foreground">{period(e)}</p>}
        </li>
      ))}
    </ul>
  );
}