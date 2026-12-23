import "server-only";

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();
let lastSweep = 0;

/**
 * Client IP as seen by the nearest proxy. Azure App Service appends the real
 * client address (with a port) as the last X-Forwarded-For entry, so earlier,
 * client-supplied entries are ignored.
 */
export function clientIp(request: Request) {
  const hops = request.headers.get("x-forwarded-for")?.split(",") ?? [];
  const last = hops[hops.length - 1]?.trim();
  if (!last) return "local";
  if (last.startsWith("[")) return last.slice(1, last.indexOf("]")); // [ipv6]:port
  return /^\d+\.\d+\.\d+\.\d+:\d+$/.test(last) ? last.split(":")[0] : last;
}

/**
 * Fixed-window, in-memory limiter. Suitable for the single-instance SQLite
 * deployment; returns the seconds to wait when the limit is exceeded.
 */
export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  if (now - lastSweep > 60_000) {
    lastSweep = now;
    for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
  }
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true as const };
  }
  bucket.count += 1;
  if (bucket.count > limit)
    return {
      ok: false as const,
      retryAfter: Math.ceil((bucket.resetAt - now) / 1000),
    };
  return { ok: true as const };
}

export function tooManyRequests(retryAfter: number, error?: string) {
  return Response.json(
    { error: error ?? "Too many requests. Please wait a moment and try again." },
    { status: 429, headers: { "Retry-After": String(retryAfter) } },
  );
}
