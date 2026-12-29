const DEFAULT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const DEFAULT_MAX_REQUESTS = 10;
const MAX_TRACKED_CLIENTS = 1000;
const MAX_CLIENT_KEY_LENGTH = 64;

const requestLog = new Map<string, number[]>();

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

function pruneExpiredKeys(windowStart: number): void {
  for (const [key, timestamps] of requestLog.entries()) {
    const active = timestamps.filter((ts) => ts > windowStart);
    if (active.length === 0) {
      requestLog.delete(key);
    } else if (active.length !== timestamps.length) {
      requestLog.set(key, active);
    }
  }

  if (requestLog.size >= MAX_TRACKED_CLIENTS) {
    const oldestKey = requestLog.keys().next().value;
    if (oldestKey !== undefined) {
      requestLog.delete(oldestKey);
    }
  }
}

/**
 * Lightweight per-IP sliding-window rate limiter with bounded memory.
 * Note: In multi-instance serverless deployments, pair with a shared KV store
 * (e.g. Upstash Redis) in Phase 9 hardening.
 */
export function checkRateLimit(
  rawClientKey: string,
  maxRequests = DEFAULT_MAX_REQUESTS,
  windowMs = DEFAULT_WINDOW_MS,
): RateLimitResult {
  const clientKey = rawClientKey.slice(0, MAX_CLIENT_KEY_LENGTH) || 'unknown';
  const now = Date.now();
  const windowStart = now - windowMs;

  if (requestLog.size >= MAX_TRACKED_CLIENTS) {
    pruneExpiredKeys(windowStart);
  }

  const recent = (requestLog.get(clientKey) ?? []).filter((ts) => ts > windowStart);

  if (recent.length >= maxRequests) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    requestLog.set(clientKey, recent);
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  requestLog.set(clientKey, recent);
  return { allowed: true, retryAfterSeconds: 0 };
}

export function extractClientKey(headers: Headers): string {
  const realIp = headers.get('x-real-ip')?.trim();
  if (realIp) {
    return realIp.slice(0, MAX_CLIENT_KEY_LENGTH);
  }
  const forwarded = headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) {
      return first.slice(0, MAX_CLIENT_KEY_LENGTH);
    }
  }
  return 'unknown';
}

export function resetRateLimitStoreForTests(): void {
  requestLog.clear();
}
