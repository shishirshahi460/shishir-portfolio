"use server";

import { z } from "zod";
import { sendContactEmails } from "@/lib/email";
import { getRequestMeta } from "@/lib/http";
import { connectDB } from "@/lib/mongodb";
import { rateLimit } from "@/lib/rate-limit";
import { verifyTurnstile } from "@/lib/turnstile";
import { ContactMessage } from "@/models";
import { contactSchema } from "@/schemas/contact";

export type ContactState = {
  ok: boolean;
  message: string;
  /** Har response ma badalne ID (form ko Turnstile reset garna) */
  id?: number;
  errors?: Record<string, string[] | undefined>;
  values?: Record<string, string>;
};

const field = (formData: FormData, key: string) => String(formData.get(key) ?? "");

export async function submitContact(
  _prev: ContactState,
  formData: FormData
): Promise<ContactState> {
  const id = Date.now();

  // 1) Honeypot: bot le bharne hidden field
  if (field(formData, "website").trim() !== "") {
    return { ok: true, message: "Thank you! Your message has been sent.", id };
  }

  // 2) Validation
  const values = {
    name: field(formData, "name"),
    email: field(formData, "email"),
    subject: field(formData, "subject"),
    message: field(formData, "message"),
    source: field(formData, "source"),
  };
  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) {
    return {
      ok: false,
      id,
      message: "Please fix the highlighted fields.",
      errors: z.flattenError(parsed.error).fieldErrors,
      values,
    };
  }

  const { ip, ipHash, userAgent } = await getRequestMeta();

  // 3) Rate limit: 10 minute ma 3 message
  const limit = await rateLimit(ipHash, { prefix: "contact", limit: 3, windowSeconds: 600 });
  if (!limit.success) {
    const minutes = Math.max(1, Math.ceil(limit.resetInSeconds / 60));
    return {
      ok: false,
      id,
      message: `Too many messages. Please try again in about ${minutes} minute${minutes > 1 ? "s" : ""}.`,
      values,
    };
  }

  // 4) Turnstile (spam / bot)
  const human = await verifyTurnstile(field(formData, "cf-turnstile-response"), ip);
  if (!human) {
    return {
      ok: false,
      id,
      message: "Spam check failed. Please wait for the check to finish and try again.",
      values,
    };
  }

  // 5) Database ma save
  try {
    await connectDB();
    await ContactMessage.create({ ...parsed.data, ipHash, userAgent });
  } catch (error) {
    console.error("[contact] database", error);
    return {
      ok: false,
      id,
      message: "Could not send your message. Please try again or email me directly.",
      values,
    };
  }

  // 6) Email: fail bhaye pani message save bhaisakyo, tyasaile user lai error nadekhaune
  try {
    await sendContactEmails(parsed.data);
  } catch (error) {
    console.error("[contact] email", error);
  }

  return { ok: true, id, message: "Thank you! Your message has been sent." };
}