/**
 * One shared, in-memory allowance per visitor, used by every route that costs
 * money (local search and Gemini summaries). Counts requests per IP in a
 * fixed time window.
 *
 * It resets when the server restarts and isn't shared between server
 * instances, so it's a guard against runaway costs, not a hard guarantee.
 * Pair it with quota caps in Google Cloud.
 */

/** Paid requests each visitor may make per window, across all routes. */
const LIMIT = 25;
const WINDOW_MS = 10 * 60_000;
const MAX_TRACKED = 10_000;

type Window = { count: number; resetAt: number };

// Kept on globalThis so every route shares one count, even if the bundler
// gives each route its own copy of this module.
const store = globalThis as typeof globalThis & {
  __visitorWindows?: Map<string, Window>;
};
const windows = (store.__visitorWindows ??= new Map<string, Window>());

function visitorId(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  return (
    forwarded?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

/** Counts one paid request for this visitor; false once they're over. */
export function isAllowed(request: Request): boolean {
  const ip = visitorId(request);
  const now = Date.now();
  const current = windows.get(ip);

  if (!current || current.resetAt <= now) {
    if (windows.size >= MAX_TRACKED) {
      for (const [key, value] of windows) {
        if (value.resetAt <= now) windows.delete(key);
      }
      if (windows.size >= MAX_TRACKED) windows.clear();
    }
    windows.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }

  current.count += 1;
  return current.count <= LIMIT;
}
