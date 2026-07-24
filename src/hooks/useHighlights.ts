'use client';

import { useState, useCallback, useEffect } from 'react';
import { getItem, setItem, verseId, STORAGE_KEYS } from '@/lib/storage/localStorage';

// ============================================================================
// Types
// ============================================================================

export interface Highlight {
  /** Composite verse ID: "John:3:16" */
  verseId: string;
  /** Hex color string, e.g., "#FFD700" */
  color: string;
  createdAt: string;
}

export const HIGHLIGHT_COLORS = {
  gold: '#FFD700',
  blue: '#87CEEB',
  pink: '#FFB6C1',
  green: '#98FB98',
} as const;

export type HighlightColor = (typeof HIGHLIGHT_COLORS)[keyof typeof HIGHLIGHT_COLORS];

export const DEFAULT_HIGHLIGHT_COLOR: HighlightColor = HIGHLIGHT_COLORS.gold;

// ============================================================================
// Hook
// ============================================================================

/**
 * useHighlights — per-verse color highlighting persisted to localStorage.
 *
 * Highlights are stored as an array of { verseId, color, createdAt } objects.
 * Adding a highlight for an already-highlighted verse updates the color.
 */
export function useHighlights() {
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const stored = getItem<Highlight[]>(STORAGE_KEYS.highlights);
    setHighlights(stored ?? []);
    setLoaded(true);
  }, []);

  // Persist whenever highlights change (skip initial load)
  const persistRef = { current: false };
  useEffect(() => {
    if (!persistRef.current) {
      persistRef.current = true;
      return;
    }
    setItem(STORAGE_KEYS.highlights, highlights);
  }, [highlights]);

  // ---- Public API ----

  /**
   * Add or update a highlight for a verse.
   * If the verse is already highlighted, its color is updated.
   */
  const addHighlight = useCallback(
    (bookId: string, chapter: number, verse: number, color: HighlightColor = DEFAULT_HIGHLIGHT_COLOR) => {
      const id = verseId(bookId, chapter, verse);
      setHighlights((prev) => {
        const existing = prev.findIndex((h) => h.verseId === id);
        const entry: Highlight = { verseId: id, color, createdAt: new Date().toISOString() };
        if (existing >= 0) {
          const updated = [...prev];
          updated[existing] = entry;
          return updated;
        }
        return [...prev, entry];
      });
    },
    []
  );

  /**
   * Remove a highlight for a verse.
   */
  const removeHighlight = useCallback((bookId: string, chapter: number, verse: number) => {
    const id = verseId(bookId, chapter, verse);
    setHighlights((prev) => prev.filter((h) => h.verseId !== id));
  }, []);

  /**
   * Toggle a highlight on/off. On by default uses gold.
   */
  const toggleHighlight = useCallback(
    (bookId: string, chapter: number, verse: number, color: HighlightColor = DEFAULT_HIGHLIGHT_COLOR) => {
      const id = verseId(bookId, chapter, verse);
      setHighlights((prev) => {
        const existing = prev.findIndex((h) => h.verseId === id);
        if (existing >= 0) {
          return prev.filter((h) => h.verseId !== id);
        }
        return [...prev, { verseId: id, color, createdAt: new Date().toISOString() }];
      });
    },
    []
  );

  /**
   * Get the highlight color for a specific verse, or null if none.
   */
  const getHighlight = useCallback(
    (bookId: string, chapter: number, verse: number): string | null => {
      const id = verseId(bookId, chapter, verse);
      const entry = highlights.find((h) => h.verseId === id);
      return entry?.color ?? null;
    },
    [highlights]
  );

  /**
   * Returns a map of verse number → color for all highlighted verses
   * in a given chapter.
   */
  const getChapterHighlights = useCallback(
    (bookId: string, chapter: number): Record<number, string> => {
      const prefix = `${bookId}:${chapter}:`;
      const result: Record<number, string> = {};
      for (const h of highlights) {
        if (h.verseId.startsWith(prefix)) {
          const verseNum = parseInt(h.verseId.slice(prefix.length), 10);
          if (!isNaN(verseNum)) {
            result[verseNum] = h.color;
          }
        }
      }
      return result;
    },
    [highlights]
  );

  /**
   * Get all highlights for a specific book, grouped by chapter.
   */
  const getBookHighlights = useCallback(
    (bookId: string): Highlight[] => {
      const prefix = `${bookId}:`;
      return highlights.filter((h) => h.verseId.startsWith(prefix));
    },
    [highlights]
  );

  /**
   * Get all highlights, sorted by most recent first.
   */
  const getAllHighlights = useCallback((): Highlight[] => {
    return [...highlights].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [highlights]);

  return {
    highlights,
    loaded,
    addHighlight,
    removeHighlight,
    toggleHighlight,
    getHighlight,
    getChapterHighlights,
    getBookHighlights,
    getAllHighlights,
  };
}
