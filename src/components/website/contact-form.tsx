"use client";

import { useActionState, useEffect, useRef, type ReactNode } from "react";
import { toast } from "sonner";
import { Send } from "lucide-react";
import { submitContact, type ContactState } from "@/actions/contact";
import { buttonClass } from "@/components/ui/button";
import { Turnstile } from "./turnstile";

const initialState: ContactState = { ok: false, message: "" };

const inputClass =
  "w-full rounded-md border border-input bg-card px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20";

function Field({
  label,
  name,
  error,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium text-foreground">
        {label} <span className="text-primary">*</span>
      </label>
      {children}
      {error && (
        <p id={`${name}-error`} className="mt-1.5 text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export function ContactForm({
  source = "contact-form",
  defaultSubject = "",
}: {
  source?: "contact-form" | "hire-me";
  defaultSubject?: string;
}) {
  const [state, action, pending] = useActionState(submitContact, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!state.message) return;
    if (state.ok) {
      toast.success(state.message);
      formRef.current?.reset();
    } else {
      toast.error(state.message);
    }
  }, [state]);

  const err = (name: string) => state.errors?.[name]?.[0];
  const val = (name: string, fallback = "") => state.values?.[name] ?? fallback;

  return (
    <form ref={formRef} action={action} className="space-y-5">
      <input type="hidden" name="source" value={source} />

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" name="name" error={err("name")}>
          <input
            id="name"
            name="name"
            required
            autoComplete="name"
            defaultValue={val("name")}
            aria-describedby={err("name") ? "name-error" : undefined}
            className={inputClass}
            placeholder="Your name"
          />
        </Field>
        <Field label="Email" name="email" error={err("email")}>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            defaultValue={val("email")}
            aria-describedby={err("email") ? "email-error" : undefined}
            className={inputClass}
            placeholder="you@email.com"
          />
        </Field>
      </div>

      <Field label="Subject" name="subject" error={err("subject")}>
        <input
          id="subject"
          name="subject"
          required
          defaultValue={val("subject", defaultSubject)}
          aria-describedby={err("subject") ? "subject-error" : undefined}
          className={inputClass}
          placeholder="Project inquiry / collaboration"
        />
      </Field>

      <Field label="Message" name="message" error={err("message")}>
        <textarea
          id="message"
          name="message"
          required
          rows={6}
          defaultValue={val("message")}
          aria-describedby={err("message") ? "message-error" : undefined}
          className={inputClass}
          placeholder="Tell me about your project or question"
        />
      </Field>

      {/* Honeypot: manche le dekhdaina, bot le bharchha */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {/* Har response pachi naya spam-check widget */}
      <Turnstile key={state.id ?? 0} />

      <button type="submit" disabled={pending} className={buttonClass("primary", "w-full py-3.5")}>
        <Send size={16} />
        {pending ? "Sending..." : "Send message"}
      </button>
    </form>
  );
}