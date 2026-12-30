// shortcut: per-process memory rate limit; move to a shared store (e.g. Redis) when running multiple serverless instances.
const requestLog = new Map<string, number[]>();

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  now = Date.now()
): { allowed: boolean; retryAfterSec: number } {
  const cutoff = now - windowMs;
  const recent = (requestLog.get(key) ?? []).filter(
    (timestamp) => timestamp > cutoff
  );

  if (recent.length >= limit) {
    requestLog.set(key, recent);
    const retryAfterSec = Math.max(
      1,
      Math.ceil((recent[0] + windowMs - now) / 1000)
    );
    return { allowed: false, retryAfterSec };
  }

  recent.push(now);
  requestLog.set(key, recent);

  if (requestLog.size > 1000) {
    for (const [entryKey, timestamps] of requestLog) {
      if (timestamps[timestamps.length - 1] <= cutoff) {
        requestLog.delete(entryKey);
      }
    }
  }

  return { allowed: true, retryAfterSec: 0 };
}

export function resetRateLimitStore() {
  requestLog.clear();
}
