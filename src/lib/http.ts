import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { env } from "@/lib/env";

/** Request ko IP, hash gareko IP (save garna), ra browser info */
export async function getRequestMeta() {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || h.get("x-real-ip") || "unknown";
  const salt = env.SESSION_SECRET ?? "portfolio-dev-salt";
  const ipHash = createHash("sha256").update(`${salt}:${ip}`).digest("hex");
  return { ip, ipHash, userAgent: (h.get("user-agent") ?? "").slice(0, 300) };
}