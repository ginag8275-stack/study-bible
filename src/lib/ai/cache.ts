/**
 * AI response caching layer.
 *
 * Simple in-memory LRU cache with TTL for repeated queries.
 * Uses the normalized query string as the cache key.
 */

import type { AiResponse } from './types';

interface CacheEntry {
  response: AiResponse;
  timestamp: number;
}

const cache = new Map<string, CacheEntry>();
const MAX_CACHE_SIZE = 500;
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

/**
 * Normalize a query string for cache lookup.
 */
function normalizeQuery(query: string): string {
  return query.toLowerCase().trim().replace(/\s+/g, ' ');
}

/**
 * Retrieve a cached response if it exists and hasn't expired.
 */
export function getCachedResponse(query: string): AiResponse | null {
  const key = normalizeQuery(query);
  const entry = cache.get(key);

  if (!entry) return null;

  if (Date.now() - entry.timestamp > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }

  // Move to end (LRU refresh)
  cache.delete(key);
  cache.set(key, entry);
  return entry.response;
}

/**
 * Store a response in the cache.
 */
export function setCachedResponse(
  query: string,
  response: AiResponse
): void {
  const key = normalizeQuery(query);

  // Evict oldest if at capacity
  if (cache.size >= MAX_CACHE_SIZE) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey) cache.delete(oldestKey);
  }

  cache.set(key, { response, timestamp: Date.now() });
}

/**
 * Clear all cached responses.
 */
export function clearCache(): void {
  cache.clear();
}

/**
 * Return current cache size (for debugging / admin).
 */
export function cacheSize(): number {
  return cache.size;
}
