import "server-only";
import { Resend } from "resend";
import { env } from "@/lib/env";
import { siteConfig } from "@/lib/site";

export type ContactEmailInput = {
  name: string;
  email: string;
  subject: string;
  message: string;
  source: string;
};

export function emailFrom() {
  return env.EMAIL_FROM ?? `${siteConfig.name} <onboarding@resend.dev>`;
}

export function emailTo() {
  return env.CONTACT_TO_EMAIL ?? siteConfig.email;
}

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const oneLine = (value: string) => value.replace(/[\r\n]+/g, " ").trim();

function wrap(title: string, bodyHtml: string) {
  return `<!doctype html><html><body style="margin:0;background:#f4f6f8;padding:24px;font-family:Arial,Helvetica,sans-serif;color:#1c2530">
<div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #dde3ea;border-radius:10px;padding:28px">
<h1 style="margin:0 0 16px;font-size:20px">${escapeHtml(title)}</h1>
${bodyHtml}
</div></body></html>`;
}

export async function sendContactEmails(input: ContactEmailInput) {
  const result = { notified: false, autoReplied: false };

  if (!env.RESEND_API_KEY) {
    console.warn("[email] RESEND_API_KEY chhaina, email pathaiyena");
    return result;
  }

  const resend = new Resend(env.RESEND_API_KEY);
  const from = emailFrom();
  const name = oneLine(input.name);
  const subject = oneLine(input.subject);

  // 1) Tapai lai notification
  const notification = await resend.emails.send({
    from,
    to: emailTo(),
    replyTo: input.email,
    subject: `[Portfolio] ${subject}`,
    text: `From: ${name} <${input.email}>\nType: ${input.source}\n\n${input.message}`,
    html: wrap(
      "New message from your portfolio",
      `<p style="margin:0 0 6px"><strong>Name:</strong> ${escapeHtml(name)}</p>
<p style="margin:0 0 6px"><strong>Email:</strong> ${escapeHtml(input.email)}</p>
<p style="margin:0 0 6px"><strong>Type:</strong> ${escapeHtml(input.source)}</p>
<p style="margin:0 0 6px"><strong>Subject:</strong> ${escapeHtml(subject)}</p>
<hr style="border:none;border-top:1px solid #dde3ea;margin:16px 0" />
<p style="margin:0;white-space:pre-wrap;line-height:1.6">${escapeHtml(input.message)}</p>`
    ),
  });
  if (notification.error) {
    console.error("[email] notification failed", notification.error);
  } else {
    result.notified = true;
  }

  // 2) Pathaune lai auto-reply: verified domain bhayepachi matra
  //    (onboarding@resend.dev le aru lai email pathauna didaina)
  if (!from.includes("resend.dev")) {
    const reply = await resend.emails.send({
      from,
      to: input.email,
      replyTo: emailTo(),
      subject: "Thanks for your message",
      text: `Hi ${name},\n\nThank you for reaching out. I have received your message and will reply within 24 hours.\n\n${siteConfig.name}`,
      html: wrap(
        "Thanks for your message",
        `<p style="line-height:1.6">Hi ${escapeHtml(name)},</p>
<p style="line-height:1.6">Thank you for reaching out. I have received your message and will reply within 24 hours.</p>
<p style="margin-top:24px">${escapeHtml(siteConfig.name)}</p>`
      ),
    });
    if (reply.error) {
      console.error("[email] auto-reply failed", reply.error);
    } else {
      result.autoReplied = true;
    }
  }

  return result;
}