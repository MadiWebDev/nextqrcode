interface RedisIntegerResponse {
  result: number | null;
}

interface RedisPipelineResponse {
  result: RedisIntegerResponse[];
}

interface MemoryBucket {
  count: number;
  windowStart: number;
}

interface RateLimitOptions {
  limit?: number;
  windowMs?: number;
}

interface RateLimitResult {
  ok: boolean;
  success: boolean;
  remaining: number;
}

const DEFAULT_LIMIT = 60;
const DEFAULT_WINDOW_MS = 60_000;
const MAX_MEMORY_KEYS = 10_000;
const CLEANUP_INTERVAL_MS = 60_000;

const memoryStore = new Map<string, MemoryBucket>();
let lastCleanup = Date.now();

function isRedisConfigured(): boolean {
  return Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0];
    if (first) return first.trim();
  }
  const realIp = req.headers.get('x-real-ip');
  if (realIp) return realIp.trim();
  return 'unknown';
}

function cleanupMemoryStore(now: number, windowMs: number): void {
  if (now - lastCleanup < CLEANUP_INTERVAL_MS) return;
  lastCleanup = now;
  for (const [key, bucket] of memoryStore) {
    if (now - bucket.windowStart >= windowMs) memoryStore.delete(key);
  }
  if (memoryStore.size > MAX_MEMORY_KEYS) {
    const entries = [...memoryStore.entries()].sort((a, b) => a[1].windowStart - b[1].windowStart);
    const excess = memoryStore.size - MAX_MEMORY_KEYS;
    for (let i = 0; i < excess; i++) {
      const entry = entries[i];
      if (entry) memoryStore.delete(entry[0]);
    }
  }
}

function memoryRateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  cleanupMemoryStore(now, windowMs);

  const existing = memoryStore.get(key);
  if (!existing || now - existing.windowStart >= windowMs) {
    memoryStore.set(key, { count: 1, windowStart: now });
    return { ok: true, success: true, remaining: limit - 1 };
  }

  existing.count += 1;
  const remaining = Math.max(0, limit - existing.count);
  const ok = existing.count <= limit;
  return { ok, success: ok, remaining };
}

async function redisRateLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<RateLimitResult> {
  const url = process.env.UPSTASH_REDIS_REST_URL as string;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN as string;
  const ttlSeconds = Math.max(1, Math.ceil(windowMs / 1000));

  const body = JSON.stringify([
    ['INCR', key],
    ['TTL', key],
  ]);

  const res = await fetch(`${url}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body,
  });
  if (!res.ok) throw new Error(`Upstash rate-limit request failed: ${res.status}`);

  const data = (await res.json()) as RedisPipelineResponse;
  const count = data.result?.[0]?.result ?? null;
  const ttl = data.result?.[1]?.result ?? null;
  if (count === null) throw new Error('Upstash rate-limit returned no count');

  if (ttl === null || ttl <= 0) {
    await fetch(`${url}/expire/${encodeURIComponent(key)}/${ttlSeconds}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  const ok = count <= limit;
  return { ok, success: ok, remaining: Math.max(0, limit - count) };
}

export async function rateLimit(
  key: string,
  opts: RateLimitOptions = {}
): Promise<RateLimitResult> {
  const limit = opts.limit ?? DEFAULT_LIMIT;
  const windowMs = opts.windowMs ?? DEFAULT_WINDOW_MS;

  if (isRedisConfigured()) {
    try {
      return await redisRateLimit(key, limit, windowMs);
    } catch {
      return memoryRateLimit(key, limit, windowMs);
    }
  }
  return memoryRateLimit(key, limit, windowMs);
}
