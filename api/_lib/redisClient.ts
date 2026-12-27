export interface RedisClient {
  get<T = string>(key: string): Promise<T | null>;
  setEx(key: string, value: string, ttlSeconds: number): Promise<void>;
  del(key: string): Promise<void>;
  incrWithExpiry(key: string, ttlSeconds: number): Promise<number>;
}

/**
 * Serverless-safe HTTP Redis client (Upstash Redis REST API).
 * Scales to millions of concurrent clicks without TCP connection-pool exhaustion.
 */
export function createUpstashRedisClient(
  url = process.env.UPSTASH_REDIS_REST_URL,
  token = process.env.UPSTASH_REDIS_REST_TOKEN,
): RedisClient | null {
  if (!url || !token) return null;

  const baseUrl = url.replace(/\/$/, '');

  async function command<T>(args: (string | number)[]): Promise<T | null> {
    const res = await fetch(baseUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(args),
    });
    if (!res.ok) {
      throw new Error(`Redis REST error: ${res.status}`);
    }
    const payload = (await res.json()) as { result: T | null };
    return payload.result;
  }

  return {
    async get<T = string>(key: string): Promise<T | null> {
      const raw = await command<string>(['GET', key]);
      if (raw === null || raw === undefined) return null;
      try {
        return JSON.parse(raw) as T;
      } catch {
        return raw as unknown as T;
      }
    },
    async setEx(key: string, value: string, ttlSeconds: number): Promise<void> {
      await command(['SET', key, value, 'EX', ttlSeconds]);
    },
    async del(key: string): Promise<void> {
      await command(['DEL', key]);
    },
    async incrWithExpiry(key: string, ttlSeconds: number): Promise<number> {
      const count = (await command<number>(['INCR', key])) ?? 1;
      if (count === 1) {
        await command(['EXPIRE', key, ttlSeconds]);
      }
      return count;
    },
  };
}
