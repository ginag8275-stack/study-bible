// ============================================================================
// localStorage.ts — Generic typed localStorage wrapper
//
// All stored data uses the `sssb_` key prefix to prevent collisions.
// Handles quota exceeded errors and corrupted data gracefully.
// ============================================================================

const KEY_PREFIX = 'sssb_';

export interface StorageResult<T> {
  data: T | null;
  error: string | null;
}

// ============================================================================
// Public API
// ============================================================================

/**
 * Retrieve a typed value from localStorage.
 * Returns `null` if the key doesn't exist, the data is corrupted, or
 * we're running server-side.
 */
export function getItem<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(KEY_PREFIX + key);
    if (raw === null) return null;
    return JSON.parse(raw) as T;
  } catch {
    // Corrupted data — remove the offending key so it doesn't keep failing
    try {
      localStorage.removeItem(KEY_PREFIX + key);
    } catch {
      // ignore
    }
    return null;
  }
}

/**
 * Store a typed value in localStorage.
 * Returns `true` on success, `false` if quota was exceeded.
 * Silently no-ops server-side.
 */
export function setItem<T>(key: string, value: T): boolean {
  if (typeof window === 'undefined') return false;
  try {
    localStorage.setItem(KEY_PREFIX + key, JSON.stringify(value));
    return true;
  } catch (err) {
    // Quota exceeded — data was not saved
    if (
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED')
    ) {
      console.warn(`[sssb] localStorage quota exceeded for key "${key}"`);
      return false;
    }
    // Unknown error — rethrow so consumers can decide
    throw err;
  }
}

/**
 * Remove a key from localStorage.
 * Safe to call with non-existent keys; safe server-side.
 */
export function removeItem(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(KEY_PREFIX + key);
  } catch {
    // ignore
  }
}

// ============================================================================
// Key helpers for the feature sets
// ============================================================================

/** Build a verse ID string used as part of storage keys: "John:3:16" */
export function verseId(bookId: string, chapter: number, verse: number): string {
  return `${bookId}:${chapter}:${verse}`;
}

export const STORAGE_KEYS = {
  highlights: 'highlights',
  bookmarks: 'bookmarks',
  notes: 'notes',
  readingPosition: 'reading-position',
} as const;
