"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { Save } from "lucide-react";
import { saveResource, type ResourceState } from "@/actions/resource";
import { buttonClass } from "@/components/ui/button";
import type {
  FieldConfig,
  FileValue,
  FormValues,
  ImageValue,
  RepeaterRow,
  ResourceConfig,
} from "@/lib/resources";
import { FileField, GalleryField, ImageField } from "./media-fields";
import { RepeaterField } from "./repeater-field";

const initialState: ResourceState = { ok: false, message: "" };

const inputClass =
  "w-full rounded-md border border-input bg-card px-3 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20";

const WIDE = new Set(["textarea", "lines", "paragraphs", "image", "gallery", "file", "repeater"]);

function Control({
  field,
  value,
  onChange,
  suggestions,
}: {
  field: FieldConfig;
  value: unknown;
  onChange: (value: unknown) => void;
  suggestions: string[];
}) {
  const id = `f-${field.name.replace(/\./g, "-")}`;
  const text = typeof value === "string" ? value : "";

  switch (field.type) {
    case "textarea":
    case "lines":
    case "paragraphs":
      return (
        <textarea
          id={id}
          name={field.name}
          rows={field.type === "textarea" ? 5 : 6}
          value={text}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          className={inputClass}
        />
      );

    case "checkbox":
      return (
        <div>
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input
              id={id}
              type="checkbox"
              name={field.name}
              checked={Boolean(value)}
              onChange={(e) => onChange(e.target.checked)}
              className="h-4 w-4 accent-[var(--primary)]"
            />
            {field.label}
          </label>
          {field.hint && <p className="mt-1 text-xs text-muted-foreground">{field.hint}</p>}
        </div>
      );

    case "select":
      return (
        <select id={id} name={field.name} value={text} onChange={(e) => onChange(e.target.value)} className={inputClass}>
          {!field.required && <option value="">-</option>}
          {field.required && text === "" && <option value="">Choose...</option>}
          {field.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );

    case "image":
      return <ImageField name={field.name} value={value as ImageValue} onChange={onChange} />;

    case "gallery":
      return <GalleryField name={field.name} value={value as ImageValue[]} onChange={onChange} />;

    case "file":
      return <FileField name={field.name} value={value as FileValue} onChange={onChange} />;

    case "repeater":
      return (
        <RepeaterField
          name={field.name}
          subfields={field.subfields ?? []}
          value={value as RepeaterRow[]}
          onChange={onChange}
        />
      );

    case "color":
      return (
        <div className="flex items-center gap-3">
          <input id={id} name={field.name} value={text} onChange={(e) => onChange(e.target.value)} maxLength={7} placeholder="#2fa4d8" className={inputClass} />
          <span
            aria-hidden="true"
            className="h-10 w-10 shrink-0 rounded-md border border-border"
            style={{ background: /^#[0-9a-fA-F]{6}$/.test(text) ? text : "transparent" }}
          />
        </div>
      );

    case "categoryName":
      return (
        <>
          <input id={id} name={field.name} list={`${id}-list`} value={text} onChange={(e) => onChange(e.target.value)} className={inputClass} placeholder="Web, Mobile..." />
          <datalist id={`${id}-list`}>
            {suggestions.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </>
      );

    default:
      return (
        <input
          id={id}
          name={field.name}
          type={
            field.type === "number" ? "number" : field.type === "date" ? "date" : field.type === "email" ? "email" : field.type === "url" ? "url" : "text"
          }
          value={text}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          maxLength={field.type === "text" || field.type === "slug" ? field.max : undefined}
          min={field.min}
          max={field.type === "number" ? field.max : undefined}
          className={inputClass}
        />
      );
  }
}

export function ResourceForm({
  config,
  initial,
  id,
  categorySuggestions = [],
}: {
  config: ResourceConfig;
  initial: FormValues;
  id?: string;
  categorySuggestions?: string[];
}) {
  const [state, action, pending] = useActionState(saveResource.bind(null, config.key), initialState);
  const [values, setValues] = useState<FormValues>(initial);

  useEffect(() => {
    if (!state.message) return;
    if (state.ok) toast.success(state.message);
    else toast.error(state.message);
  }, [state]);

  const errors = state.errors ?? {};

  return (
    <form action={action} className="space-y-8">
      {id && <input type="hidden" name="__id" value={id} />}

      <div className="grid gap-5 md:grid-cols-2">
        {config.fields.map((field) => {
          const wide = field.wide || WIDE.has(field.type);
          return (
            <div key={field.name} className={wide ? "md:col-span-2" : ""}>
              {field.type !== "checkbox" && (
                <div className="mb-1.5 flex items-baseline justify-between gap-2">
                  <label htmlFor={`f-${field.name.replace(/\./g, "-")}`} className="text-sm font-medium text-foreground">
                    {field.label}
                    {field.required && <span className="text-primary"> *</span>}
                  </label>
                  {field.hint && <span className="text-xs text-muted-foreground">{field.hint}</span>}
                </div>
              )}
              <Control
                field={field}
                value={values[field.name]}
                onChange={(next) => setValues((prev) => ({ ...prev, [field.name]: next }))}
                suggestions={categorySuggestions}
              />
              {errors[field.name] && <p className="mt-1.5 text-xs text-destructive">{errors[field.name]}</p>}
            </div>
          );
        })}
      </div>

      <button type="submit" disabled={pending} className={buttonClass("primary", "min-w-40")}>
        <Save size={16} />
        {pending ? "Saving..." : id ? "Save changes" : config.singleton ? "Save" : `Add ${config.label.toLowerCase()}`}
      </button>
    </form>
  );
}