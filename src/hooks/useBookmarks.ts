'use client';

import { useState, useCallback, useEffect } from 'react';
import { getItem, setItem, verseId, STORAGE_KEYS } from '@/lib/storage/localStorage';

// ============================================================================
// Types
// ============================================================================

export interface Bookmark {
  bookId: string;
  chapter: number;
  verse: number;
  /** Composite verse ID for convenience: "John:3:16" */
  verseId: string;
  /** Optional user-supplied label */
  label?: string;
  createdAt: string;
}

// ============================================================================
// Hook
// ============================================================================

/**
 * useBookmarks — per-verse bookmarks persisted to localStorage.
 *
 * Bookmarks are stored as an array of { bookId, chapter, verse, verseId, label?, createdAt }
 * objects. Adding a bookmark for an already-bookmarked verse is a no-op.
 */
export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const stored = getItem<Bookmark[]>(STORAGE_KEYS.bookmarks);
    setBookmarks(stored ?? []);
    setLoaded(true);
  }, []);

  // Persist whenever bookmarks change (skip initial mount)
  const persistRef = { current: false };
  useEffect(() => {
    if (!persistRef.current) {
      persistRef.current = true;
      return;
    }
    setItem(STORAGE_KEYS.bookmarks, bookmarks);
  }, [bookmarks]);

  // ---- Public API ----

  /**
   * Add a bookmark for a verse. No-op if already bookmarked.
   */
  const addBookmark = useCallback(
    (bookId: string, chapter: number, verse: number, label?: string) => {
      const id = verseId(bookId, chapter, verse);
      setBookmarks((prev) => {
        if (prev.some((b) => b.verseId === id)) return prev;
        return [
          ...prev,
          { bookId, chapter, verse, verseId: id, label, createdAt: new Date().toISOString() },
        ];
      });
    },
    []
  );

  /**
   * Remove a bookmark for a verse.
   */
  const removeBookmark = useCallback((bookId: string, chapter: number, verse: number) => {
    const id = verseId(bookId, chapter, verse);
    setBookmarks((prev) => prev.filter((b) => b.verseId !== id));
  }, []);

  /**
   * Toggle a bookmark on/off.
   */
  const toggleBookmark = useCallback(
    (bookId: string, chapter: number, verse: number, label?: string) => {
      const id = verseId(bookId, chapter, verse);
      setBookmarks((prev) => {
        if (prev.some((b) => b.verseId === id)) {
          return prev.filter((b) => b.verseId !== id);
        }
        return [
          ...prev,
          { bookId, chapter, verse, verseId: id, label, createdAt: new Date().toISOString() },
        ];
      });
    },
    []
  );

  /**
   * Check whether a verse is bookmarked.
   */
  const isBookmarked = useCallback(
    (bookId: string, chapter: number, verse: number): boolean => {
      const id = verseId(bookId, chapter, verse);
      return bookmarks.some((b) => b.verseId === id);
    },
    [bookmarks]
  );

  /**
   * Get all bookmarks, sorted by most recent first.
   */
  const getAllBookmarks = useCallback((): Bookmark[] => {
    return [...bookmarks].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [bookmarks]);

  return {
    bookmarks,
    loaded,
    addBookmark,
    removeBookmark,
    toggleBookmark,
    isBookmarked,
    getAllBookmarks,
  };
}
