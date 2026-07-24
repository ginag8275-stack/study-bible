'use client';

import { useState, useCallback, useEffect } from 'react';
import { getItem, setItem, verseId, STORAGE_KEYS } from '@/lib/storage/localStorage';

// ============================================================================
// Types
// ============================================================================

export interface Note {
  id: string;
  bookId: string;
  chapter: number;
  verse: number;
  /** Composite verse ID for convenience: "John:3:16" */
  verseId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// Helpers
// ============================================================================

/** Generate a simple UUID v4-like ID */
function generateId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// ============================================================================
// Hook
// ============================================================================

/**
 * useNotes — per-verse private notes persisted to localStorage.
 *
 * Each note has a UUID, is tied to a specific verse, and tracks
 * creation and update timestamps.
 */
export function useNotes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const stored = getItem<Note[]>(STORAGE_KEYS.notes);
    setNotes(stored ?? []);
    setLoaded(true);
  }, []);

  // Persist whenever notes change (skip initial mount)
  const persistRef = { current: false };
  useEffect(() => {
    if (!persistRef.current) {
      persistRef.current = true;
      return;
    }
    setItem(STORAGE_KEYS.notes, notes);
  }, [notes]);

  // ---- Public API ----

  /**
   * Create a note for a verse. Returns the new note's ID.
   */
  const addNote = useCallback(
    (bookId: string, chapter: number, verse: number, content: string): string => {
      const id = generateId();
      const now = new Date().toISOString();
      const vId = verseId(bookId, chapter, verse);
      setNotes((prev) => [
        ...prev,
        { id, bookId, chapter, verse, verseId: vId, content, createdAt: now, updatedAt: now },
      ]);
      return id;
    },
    []
  );

  /**
   * Update an existing note's content.
   */
  const updateNote = useCallback((id: string, content: string) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, content, updatedAt: new Date().toISOString() } : n))
    );
  }, []);

  /**
   * Delete a note by ID.
   */
  const deleteNote = useCallback((id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  }, []);

  /**
   * Get all notes for a specific verse, sorted by most recent first.
   */
  const getVerseNotes = useCallback(
    (bookId: string, chapter: number, verse: number): Note[] => {
      const vId = verseId(bookId, chapter, verse);
      return notes
        .filter((n) => n.verseId === vId)
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    },
    [notes]
  );

  /**
   * Get whether a verse has at least one note.
   */
  const hasNotes = useCallback(
    (bookId: string, chapter: number, verse: number): boolean => {
      const vId = verseId(bookId, chapter, verse);
      return notes.some((n) => n.verseId === vId);
    },
    [notes]
  );

  /**
   * Get all notes, sorted by most recently updated first.
   */
  const getAllNotes = useCallback((): Note[] => {
    return [...notes].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }, [notes]);

  return {
    notes,
    loaded,
    addNote,
    updateNote,
    deleteNote,
    getVerseNotes,
    hasNotes,
    getAllNotes,
  };
}
