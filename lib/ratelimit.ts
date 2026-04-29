import { Redis } from "@upstash/redis";
import { createHash } from "node:crypto";

const url = process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN;
const salt = process.env.RATELIMIT_SALT;

export const rateLimitConfigured = Boolean(url && token && salt);

const redis = rateLimitConfigured
  ? new Redis({ url: url!, token: token! })
  : null;

function todayUTC(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Hash IP with daily-rotating salt. Result is irreversible and changes
 * every UTC day — we cannot correlate visits across days.
 */
function hashIp(ip: string): string {
  const dayKey = `${salt}:${todayUTC()}`;
  return createHash("sha256").update(`${ip}|${dayKey}`).digest("hex").slice(0, 32);
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  limit: number;
  resetAt: number;
}

export async function checkRateLimit(ip: string, quota: number): Promise<RateLimitResult> {
  if (!redis) {
    return { allowed: false, remaining: 0, limit: quota, resetAt: 0 };
  }
  const key = `rl:${todayUTC()}:${hashIp(ip)}`;
  const count = await redis.incr(key);
  if (count === 1) {
    await redis.expire(key, 60 * 60 * 24);
  }
  const ttl = await redis.ttl(key);
  return {
    allowed: count <= quota,
    remaining: Math.max(0, quota - count),
    limit: quota,
    resetAt: Date.now() + (ttl > 0 ? ttl : 60 * 60 * 24) * 1000,
  };
}

export function getClientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]!.trim();
  const real = req.headers.get("x-real-ip");
  if (real) return real.trim();
  return "0.0.0.0";
}
