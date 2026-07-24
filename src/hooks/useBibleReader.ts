'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import {
  getChapterVerses,
  getNextChapter,
  getPrevChapter,
  hasChapterData,
  formatReference,
} from '@/lib/bible/utils';
import type { VerseData } from '@/lib/bible/data';

// ============================================================================
// Types
// ============================================================================

export interface SelectedWord {
  verseNumber: number;
  wordPosition: number;
  englishWord: string;
  strongsNumber: string | null;
}

export interface BibleReaderState {
  bookId: string;
  chapter: number;
  verses: VerseData[];
  highlightedVerse: number | null;
  selectedWord: SelectedWord | null;
  loading: boolean;
  error: string | null;
  reference: string;
}

// ============================================================================
// Persistence
// ============================================================================

const STORAGE_KEY = 'sssb-reading-position';

interface ReadingPosition {
  bookId: string;
  chapter: number;
}

function loadPosition(): ReadingPosition {
  if (typeof window === 'undefined') return { bookId: 'John', chapter: 1 };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ReadingPosition;
      if (parsed.bookId && typeof parsed.chapter === 'number') return parsed;
    }
  } catch {
    // ignore corrupted data
  }
  return { bookId: 'John', chapter: 1 };
}

function savePosition(bookId: string, chapter: number): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ bookId, chapter }));
  } catch {
    // silently fail if storage full
  }
}

// ============================================================================
// Hook
// ============================================================================

export function useBibleReader() {
  const initialPos = useRef(loadPosition());
  const [state, setState] = useState<BibleReaderState>(() => {
    const verses = getChapterVerses(initialPos.current.bookId, initialPos.current.chapter);
    return {
      bookId: initialPos.current.bookId,
      chapter: initialPos.current.chapter,
      verses,
      highlightedVerse: null,
      selectedWord: null,
      loading: false,
      error:
        verses.length === 0 &&
        !hasChapterData(initialPos.current.bookId, initialPos.current.chapter)
          ? `No seed data for ${formatReference(initialPos.current.bookId, initialPos.current.chapter)}. Only John 1–5 is available in the demo.`
          : null,
      reference: formatReference(initialPos.current.bookId, initialPos.current.chapter),
    };
  });

  // ---- Navigation ----

  const goTo = useCallback((bookId: string, chapter: number) => {
    const verses = getChapterVerses(bookId, chapter);
    const ref = formatReference(bookId, chapter);
    setState({
      bookId,
      chapter,
      verses,
      highlightedVerse: null,
      selectedWord: null,
      loading: false,
      error:
        verses.length === 0 && !hasChapterData(bookId, chapter)
          ? `No seed data for ${ref}. Only John 1–5 is available in the demo.`
          : null,
      reference: ref,
    });
    savePosition(bookId, chapter);
  }, []);

  const nextChapter = useCallback(() => {
    const next = getNextChapter(state.bookId, state.chapter);
    if (next) goTo(next.bookId, next.chapter);
  }, [state.bookId, state.chapter, goTo]);

  const prevChapter = useCallback(() => {
    const prev = getPrevChapter(state.bookId, state.chapter);
    if (prev) goTo(prev.bookId, prev.chapter);
  }, [state.bookId, state.chapter, goTo]);

  // ---- Interactions ----

  const highlightVerse = useCallback((verseNumber: number | null) => {
    setState((s) => ({ ...s, highlightedVerse: verseNumber }));
  }, []);

  const selectWord = useCallback((word: SelectedWord | null) => {
    setState((s) => ({ ...s, selectedWord: word }));
  }, []);

  // Re-persist on page visibility change (in case user switches tabs)
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        savePosition(state.bookId, state.chapter);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [state.bookId, state.chapter]);

  return {
    ...state,
    goTo,
    nextChapter,
    prevChapter,
    highlightVerse,
    selectWord,
  };
}
