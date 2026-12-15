/**
 * Simple in-memory, per-visitor rate limiter. Counts requests per IP in a
 * fixed time window. It resets when the server restarts and isn't shared
 * between server instances, so it's a guard against runaway costs, not a
 * hard guarantee. Pair it with quota caps in Google Cloud.
 */

type Window = { count: number; resetAt: number };

const MAX_TRACKED = 10_000;

export function createRateLimiter(limit: number, windowMs: number) {
  const windows = new Map<string, Window>();

  return function isAllowed(request: Request): boolean {
    const forwarded = request.headers.get("x-forwarded-for");
    const ip =
      forwarded?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";

    const now = Date.now();
    const current = windows.get(ip);
    if (!current || current.resetAt <= now) {
      if (windows.size >= MAX_TRACKED) {
        for (const [key, value] of windows) {
          if (value.resetAt <= now) windows.delete(key);
        }
        if (windows.size >= MAX_TRACKED) windows.clear();
      }
      windows.set(ip, { count: 1, resetAt: now + windowMs });
      return true;
    }

    current.count += 1;
    return current.count <= limit;
  };
}
