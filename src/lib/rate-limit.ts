import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { env } from "@/lib/env";

type Options = { prefix: string; limit: number; windowSeconds: number };
export type RateLimitResult = { success: boolean; remaining: number; resetInSeconds: number };

const limiters = new Map<string, Ratelimit>();
const memory = new Map<string, { count: number; resetAt: number }>();

function getUpstash(opts: Options) {
  if (!env.UPSTASH_REDIS_REST_URL || !env.UPSTASH_REDIS_REST_TOKEN) return null;
  const cacheKey = `${opts.prefix}:${opts.limit}:${opts.windowSeconds}`;
  let limiter = limiters.get(cacheKey);
  if (!limiter) {
    limiter = new Ratelimit({
      redis: new Redis({
        url: env.UPSTASH_REDIS_REST_URL,
        token: env.UPSTASH_REDIS_REST_TOKEN,
      }),
      limiter: Ratelimit.slidingWindow(
        opts.limit,
        `${opts.windowSeconds} s` as `${number} s`
      ),
      prefix: `rl:${opts.prefix}`,
    });
    limiters.set(cacheKey, limiter);
  }
  return limiter;
}

/** Development ra Upstash nabhaeko bela matra (serverless ma instance bich share hudaina) */
function memoryLimit(key: string, opts: Options): RateLimitResult {
  const now = Date.now();
  const entry = memory.get(key);
  if (!entry || entry.resetAt <= now) {
    memory.set(key, { count: 1, resetAt: now + opts.windowSeconds * 1000 });
    return { success: true, remaining: opts.limit - 1, resetInSeconds: opts.windowSeconds };
  }
  entry.count += 1;
  return {
    success: entry.count <= opts.limit,
    remaining: Math.max(0, opts.limit - entry.count),
    resetInSeconds: Math.ceil((entry.resetAt - now) / 1000),
  };
}

export async function rateLimit(identifier: string, opts: Options): Promise<RateLimitResult> {
  const upstash = getUpstash(opts);
  if (upstash) {
    try {
      const { success, remaining, reset } = await upstash.limit(identifier);
      return {
        success,
        remaining,
        resetInSeconds: Math.max(1, Math.ceil((reset - Date.now()) / 1000)),
      };
    } catch (error) {
      console.error("[rate-limit] Upstash error, memory fallback", error);
    }
  }
  return memoryLimit(`${opts.prefix}:${identifier}`, opts);
}