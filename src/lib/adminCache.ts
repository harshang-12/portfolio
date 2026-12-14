"use client";

interface CacheEntry<T> {
  data: T;
  updatedAt: number;
}

const memoryCache = new Map<string, CacheEntry<unknown>>();
const inFlight = new Map<string, Promise<unknown>>();

const DEFAULT_TTL_MS = 60_000;

/**
 * Read a cached value if it exists and is not older than ttlMs.
 */
export function getAdminCache<T>(key: string, ttlMs = DEFAULT_TTL_MS): T | undefined {
  const entry = memoryCache.get(key);
  if (!entry) return undefined;
  if (Date.now() - entry.updatedAt > ttlMs) {
    memoryCache.delete(key);
    return undefined;
  }
  return entry.data as T;
}

/**
 * Store a value in the in-memory admin cache.
 */
export function setAdminCache<T>(key: string, data: T): void {
  memoryCache.set(key, { data, updatedAt: Date.now() });
}

/**
 * Invalidate all cache entries whose key starts with the given prefix.
 */
export function invalidateAdminCache(prefix?: string): void {
  if (!prefix) {
    memoryCache.clear();
    return;
  }
  for (const key of memoryCache.keys()) {
    if (key.startsWith(prefix)) {
      memoryCache.delete(key);
    }
  }
}

/**
 * Deduplicated JSON fetch with in-memory caching for admin routes.
 */
export async function fetchAdminJson<T>(url: string, cacheKey = url): Promise<T> {
  const pending = inFlight.get(cacheKey);
  if (pending) return pending as Promise<T>;

  const request = fetch(url)
    .then(async (res) => {
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || `Request failed (${res.status})`);
      }
      setAdminCache(cacheKey, data);
      return data as T;
    })
    .finally(() => {
      inFlight.delete(cacheKey);
    });

  inFlight.set(cacheKey, request);
  return request;
}
