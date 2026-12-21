// A small per-visitor limit for the order form, so a script can't flood the orders table and the owner's inbox.
// It lives in the server's memory: each server instance counts separately, so treat it as a first line of defence.
// For a hard limit across all instances, add a rate-limit rule in the Vercel Firewall as well.

type Hit = { count: number; resetAt: number };

export function createRateLimiter(limit: number, windowMs: number, now: () => number = Date.now) {
  const hits = new Map<string, Hit>();
  return function allow(key: string): boolean {
    const t = now();
    // forget finished windows so the map can't grow without end
    if (hits.size > 5000) for (const [k, h] of hits) if (h.resetAt <= t) hits.delete(k);
    const h = hits.get(key);
    if (!h || h.resetAt <= t) {
      hits.set(key, { count: 1, resetAt: t + windowMs });
      return true;
    }
    h.count += 1;
    return h.count <= limit;
  };
}

// the visitor's address as the hosting platform reports it (the first entry is the client)
export function clientIp(headers: Headers): string {
  return headers.get("x-forwarded-for")?.split(",")[0]?.trim() || headers.get("x-real-ip")?.trim() || "unknown";
}
