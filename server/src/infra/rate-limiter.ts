// Rate limiting behind an interface. The in-memory version suits a single server process;
// with several instances (or serverless), swap in a shared store (Redis, Cloudflare KV/Durable Objects).

export interface RateLimiter {
  /** Records one request for `key`; returns false once the key is over its limit. */
  hit(key: string): boolean;
}

export function createMemoryRateLimiter(options: {
  limit: number;
  windowMs: number;
  now?: () => number;
}): RateLimiter {
  const now = options.now ?? Date.now;
  const hits = new Map<string, number[]>();

  return {
    hit(key) {
      const t = now();
      const recent = (hits.get(key) ?? []).filter((at) => t - at < options.windowMs);
      const allowed = recent.length < options.limit;
      if (allowed) recent.push(t);
      hits.set(key, recent);
      // Keep memory bounded: forget idle clients now and then.
      if (hits.size > 10_000) {
        for (const [k, times] of hits) if (times.every((at) => t - at >= options.windowMs)) hits.delete(k);
      }
      return allowed;
    },
  };
}
