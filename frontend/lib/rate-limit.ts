/**
 * Small fixed-window rate limiter kept in memory.
 *
 * Best effort: on Vercel each warm serverless instance has its own map, so
 * the real ceiling is (limit x instances). That is enough to stop one
 * client from hammering a public endpoint (and, behind it, FMCSA with our
 * key); it is not a security boundary.
 */

export interface RateLimiter {
  /** True if this hit is allowed; false once the key is over the limit. */
  hit(key: string, now?: number): boolean;
}

export function createRateLimiter(opts: { limit: number; windowMs: number; maxKeys?: number }): RateLimiter {
  const maxKeys = opts.maxKeys ?? 5000;
  const windows = new Map<string, { start: number; count: number }>();
  return {
    hit(key: string, now = Date.now()): boolean {
      const w = windows.get(key);
      if (!w || now - w.start >= opts.windowMs) {
        if (windows.size >= maxKeys) {
          // Drop expired entries; if still full, drop the oldest one.
          windows.forEach((v, k) => {
            if (now - v.start >= opts.windowMs) windows.delete(k);
          });
          if (windows.size >= maxKeys) {
            const oldest = windows.keys().next().value;
            if (oldest !== undefined) windows.delete(oldest);
          }
        }
        windows.set(key, { start: now, count: 1 });
        return true;
      }
      w.count += 1;
      return w.count <= opts.limit;
    },
  };
}

/** Client IP from Vercel's forwarding headers; "unknown" if absent. */
export function clientIp(headers: Headers): string {
  const fwd = headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim() || "unknown";
  return headers.get("x-real-ip")?.trim() || "unknown";
}
