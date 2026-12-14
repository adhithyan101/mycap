interface RateLimitEntry {
  lastRequestAt: number;
  minuteTimestamps: number[];
  hourTimestamps: number[];
}

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds?: number;
  message?: string;
}

const COOLDOWN_MS = 2_500;
const MAX_PER_MINUTE = 10;
const MAX_PER_HOUR = 60;
const ONE_MINUTE_MS = 60_000;
const ONE_HOUR_MS = 3_600_000;
const MAX_TRACKED_IPS = 500;

const clientBuckets = new Map<string, RateLimitEntry>();

function pruneStaleEntries(now: number) {
  if (clientBuckets.size <= MAX_TRACKED_IPS) return;
  for (const [ip, entry] of clientBuckets.entries()) {
    if (now - entry.lastRequestAt > ONE_HOUR_MS) {
      clientBuckets.delete(ip);
    }
  }
}

export function extractClientIp(request: Request): string {
  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) {
    const first = forwardedFor.split(',')[0]?.trim();
    if (first) return first;
  }

  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;

  return 'local-client';
}

export function checkGenerationRateLimit(ip: string): RateLimitResult {
  const now = Date.now();
  pruneStaleEntries(now);

  const existing = clientBuckets.get(ip) ?? {
    lastRequestAt: 0,
    minuteTimestamps: [],
    hourTimestamps: [],
  };

  const elapsedSinceLast = now - existing.lastRequestAt;
  if (existing.lastRequestAt > 0 && elapsedSinceLast < COOLDOWN_MS) {
    const retryAfterSeconds = Math.ceil((COOLDOWN_MS - elapsedSinceLast) / 1000);
    return {
      allowed: false,
      retryAfterSeconds,
      message: `Please wait ${retryAfterSeconds} second${retryAfterSeconds === 1 ? '' : 's'} before generating again.`,
    };
  }

  existing.minuteTimestamps = existing.minuteTimestamps.filter(
    (ts) => now - ts < ONE_MINUTE_MS,
  );
  existing.hourTimestamps = existing.hourTimestamps.filter(
    (ts) => now - ts < ONE_HOUR_MS,
  );

  if (existing.minuteTimestamps.length >= MAX_PER_MINUTE) {
    const oldest = existing.minuteTimestamps[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((ONE_MINUTE_MS - (now - oldest)) / 1000),
    );
    return {
      allowed: false,
      retryAfterSeconds,
      message:
        'Too many caption requests in a short time. Please wait a moment and try again.',
    };
  }

  if (existing.hourTimestamps.length >= MAX_PER_HOUR) {
    const oldest = existing.hourTimestamps[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((ONE_HOUR_MS - (now - oldest)) / 1000),
    );
    return {
      allowed: false,
      retryAfterSeconds,
      message:
        'Hourly request limit reached for this session. Please try again later.',
    };
  }

  existing.lastRequestAt = now;
  existing.minuteTimestamps.push(now);
  existing.hourTimestamps.push(now);
  clientBuckets.set(ip, existing);

  return { allowed: true };
}
