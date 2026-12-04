import "server-only";
import { env } from "@/lib/env";

/** Cloudflare Turnstile token server ma verify garne */
export async function verifyTurnstile(token: string, ip?: string): Promise<boolean> {
  const secret = env.TURNSTILE_SECRET_KEY;

  if (!secret) {
    // Development ma skip, production ma band (fail-closed)
    if (env.NODE_ENV === "production") {
      console.error("[turnstile] TURNSTILE_SECRET_KEY production ma set chhaina");
      return false;
    }
    return true;
  }

  if (!token) return false;

  try {
    const body = new URLSearchParams({ secret, response: token });
    if (ip && ip !== "unknown") body.set("remoteip", ip);

    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch (error) {
    console.error("[turnstile]", error);
    return false;
  }
}