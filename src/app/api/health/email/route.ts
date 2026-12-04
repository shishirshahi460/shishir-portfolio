import { NextResponse } from "next/server";
import { emailFrom, emailTo, sendContactEmails } from "@/lib/email";
import { siteConfig } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function GET() {
  // Yo test route production ma band
  if (process.env.NODE_ENV === "production") {
    return new NextResponse("Not found", { status: 404 });
  }

  const result = await sendContactEmails({
    name: "Email health check",
    email: siteConfig.email,
    subject: "Email test from shishir-portfolio",
    message: "Yo email Resend sanga kaam gariraheko ki test garna pathaieko ho.",
    source: "health-check",
  });

  return NextResponse.json({ ...result, from: emailFrom(), to: emailTo() });
}