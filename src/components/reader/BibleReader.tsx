'use client';

import { useState, useCallback, useMemo } from 'react';
import { Bookmark, MessageSquare, Highlighter as HighlighterIcon } from 'lucide-react';
import { BookSelector } from './BookSelector';
import { ChapterNav } from './ChapterNav';
import { VerseDisplay, type WordTapPayload } from './VerseDisplay';
import { ReadingControls } from './ReadingControls';
import { WordPanel, type WordPanelWord } from '@/components/study/WordPanel';
import { useTheme } from 'next-themes';
import { useBibleReader } from '@/hooks/useBibleReader';
import { useHighlights, HIGHLIGHT_COLORS, type HighlightColor } from '@/hooks/useHighlights';
import { useBookmarks } from '@/hooks/useBookmarks';
import { useNotes } from '@/hooks/useNotes';
import { getStrongsEntry } from '@/lib/bible/wordUtils';
import type { StrongsDataEntry } from '@/lib/bible/strongs-data';

// ============================================================================
// BibleReader — main Scripture reading experience
// ============================================================================

/**
 * BibleReader orchestrates the full reading experience:
 * - Book/chapter selection and navigation
 * - Reading controls (font size, theme, red-letter)
 * - Per-word tappable verse display
 * - Slide-up WordPanel for word study
 * - Highlights, bookmarks, and notes
 */
export function BibleReader() {
  const reader = useBibleReader();
  const { theme, setTheme } = useTheme();
  const highlights = useHighlights();
  const bookmarks = useBookmarks();
  const notes = useNotes();

  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg' | 'xl'>('md');
  const [redLetter, setRedLetter] = useState(false);

  // ---- Word panel state ----
  const [selectedWord, setSelectedWord] = useState<WordPanelWord | null>(null);
  const [panelEntry, setPanelEntry] = useState<StrongsDataEntry | null>(null);
  const [panelLoading, setPanelLoading] = useState(false);

  // ---- Note editor state ----
  const [editingNoteVerse, setEditingNoteVerse] = useState<number | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  // ---- Highlight color picker state ----
  const [showColorPicker, setShowColorPicker] = useState(false);

  // ---- Chapter highlights for VerseDisplay ----
  const chapterHighlights = useMemo(
    () => highlights.getChapterHighlights(reader.bookId, reader.chapter),
    [highlights, reader.bookId, reader.chapter]
  );

  // ---- Navigation ----
  const handleNavigate = useCallback(
    (bookId: string, chapter: number) => {
      reader.goTo(bookId, chapter);
      setSelectedWord(null);
      setPanelEntry(null);
      setEditingNoteVerse(null);
      setShowColorPicker(false);
    },
    [reader]
  );

  // ---- Verse highlighting (verse-number tap) ----
  const handleVerseTap = useCallback(
    (verseNumber: number) => {
      setSelectedWord(null);
      setPanelEntry(null);
      setEditingNoteVerse(null);

      if (reader.highlightedVerse === verseNumber) {
        reader.highlightVerse(null);
        setShowColorPicker(false);
      } else {
        reader.highlightVerse(verseNumber);
        setShowColorPicker(false);
        // Load note draft if notes exist
        const verseNotes = notes.getVerseNotes(reader.bookId, reader.chapter, verseNumber);
        if (verseNotes.length > 0) {
          setNoteDraft(verseNotes[0].content);
        } else {
          setNoteDraft('');
        }
      }
    },
    [reader, notes]
  );

  // ---- Word tap — open study panel ----
  const handleWordTap = useCallback(
    (payload: WordTapPayload) => {
      const panelWord: WordPanelWord = {
        englishWord: payload.englishWord,
        position: payload.wordPosition,
        verse: payload.verseNumber,
        strongsNumber: payload.strongsNumber,
      };

      setSelectedWord(panelWord);

      const strongsNumber = payload.strongsNumber;
      if (strongsNumber) {
        setPanelLoading(true);
        setTimeout(() => {
          const entry = getStrongsEntry(strongsNumber);
          setPanelEntry(entry);
          setPanelLoading(false);
        }, 180);
      } else {
        setPanelEntry(null);
        setPanelLoading(false);
      }
    },
    []
  );

  // ---- Close word panel ----
  const handleClosePanel = useCallback(() => {
    setSelectedWord(null);
    setPanelEntry(null);
    setPanelLoading(false);
  }, []);

  // ---- Highlight actions ----
  const handleToggleHighlight = useCallback(() => {
    if (reader.highlightedVerse === null) return;
    const verseNum = reader.highlightedVerse;
    const existing = highlights.getHighlight(reader.bookId, reader.chapter, verseNum);
    if (existing) {
      highlights.removeHighlight(reader.bookId, reader.chapter, verseNum);
    } else {
      highlights.addHighlight(reader.bookId, reader.chapter, verseNum);
    }
  }, [reader, highlights]);

  const handleSetHighlightColor = useCallback(
    (color: HighlightColor) => {
      if (reader.highlightedVerse === null) return;
      highlights.addHighlight(reader.bookId, reader.chapter, reader.highlightedVerse, color);
      setShowColorPicker(false);
    },
    [reader, highlights]
  );

  // ---- Bookmark actions ----
  const handleToggleBookmark = useCallback(() => {
    if (reader.highlightedVerse === null) return;
    bookmarks.toggleBookmark(reader.bookId, reader.chapter, reader.highlightedVerse);
  }, [reader, bookmarks]);

  // ---- Note actions ----
  const handleStartNote = useCallback(() => {
    if (reader.highlightedVerse === null) return;
    setEditingNoteVerse(reader.highlightedVerse);
    // Pre-fill with existing note if any
    const verseNotes = notes.getVerseNotes(reader.bookId, reader.chapter, reader.highlightedVerse);
    setNoteDraft(verseNotes.length > 0 ? verseNotes[0].content : '');
  }, [reader, notes]);

  const handleSaveNote = useCallback(() => {
    if (reader.highlightedVerse === null) return;
    const verseNum = reader.highlightedVerse;
    const existingNotes = notes.getVerseNotes(reader.bookId, reader.chapter, verseNum);

    if (noteDraft.trim()) {
      if (existingNotes.length > 0) {
        notes.updateNote(existingNotes[0].id, noteDraft.trim());
      } else {
        notes.addNote(reader.bookId, reader.chapter, verseNum, noteDraft.trim());
      }
    } else if (existingNotes.length > 0) {
      // Delete note if emptied
      notes.deleteNote(existingNotes[0].id);
    }

    setEditingNoteVerse(null);
  }, [reader, notes, noteDraft]);

  const handleCancelNote = useCallback(() => {
    setEditingNoteVerse(null);
  }, []);

  // ---- Verse action slot — rendered below selected verse ----
  const verseActionSlot = useCallback(
    (verseNumber: number) => {
      if (reader.highlightedVerse !== verseNumber) return null;

      const isVerseBookmarked = bookmarks.isBookmarked(reader.bookId, reader.chapter, verseNumber);
      const hasHighlight = highlights.getHighlight(reader.bookId, reader.chapter, verseNumber) !== null;
      const hasNote = notes.hasNotes(reader.bookId, reader.chapter, verseNumber);
      const isEditingNote = editingNoteVerse === verseNumber;

      return (
        <div className="w-full">
          {/* Action buttons row */}
          <div className="flex items-center gap-1">
            {/* Highlight toggle + color picker */}
            <div className="relative">
              <button
                className="tap-target inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-surface-alt hover:text-text-verse transition-colors"
                onClick={handleToggleHighlight}
                aria-label={hasHighlight ? 'Remove highlight' : 'Highlight verse'}
                title={hasHighlight ? 'Remove highlight' : 'Highlight verse'}
              >
                <HighlighterIcon
                  className="h-4 w-4"
                  style={hasHighlight ? { color: highlights.getHighlight(reader.bookId, reader.chapter, verseNumber) ?? undefined } : undefined}
                />
                <span className="hidden sm:inline">{hasHighlight ? 'Highlighted' : 'Highlight'}</span>
              </button>
              <button
                className="tap-target ml-0.5 inline-flex items-center rounded-md px-1 py-1 text-xs text-muted-foreground hover:bg-surface-alt"
                onClick={() => setShowColorPicker((v) => !v)}
                aria-label="Change highlight color"
              >
                <span className="text-[10px]">▾</span>
              </button>
              {showColorPicker && (
                <div className="absolute left-0 top-full z-10 mt-1 flex gap-1 rounded-md border border-border bg-surface p-1.5 shadow-md">
                  {Object.entries(HIGHLIGHT_COLORS).map(([name, color]) => (
                    <button
                      key={name}
                      className="h-5 w-5 rounded-full border border-border hover:scale-110 transition-transform"
                      style={{ backgroundColor: color }}
                      onClick={() => handleSetHighlightColor(color)}
                      aria-label={`${name} highlight`}
                      title={name}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Bookmark toggle */}
            <button
              className="tap-target inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-surface-alt hover:text-text-verse transition-colors"
              onClick={handleToggleBookmark}
              aria-label={isVerseBookmarked ? 'Remove bookmark' : 'Bookmark verse'}
              title={isVerseBookmarked ? 'Remove bookmark' : 'Bookmark verse'}
            >
              <Bookmark
                className="h-4 w-4"
                fill={isVerseBookmarked ? 'var(--color-secondary)' : 'none'}
                style={isVerseBookmarked ? { color: 'var(--color-secondary)' } : undefined}
              />
              <span className="hidden sm:inline">{isVerseBookmarked ? 'Saved' : 'Bookmark'}</span>
            </button>

            {/* Note toggle */}
            <button
              className="tap-target inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-surface-alt hover:text-text-verse transition-colors"
              onClick={isEditingNote ? handleCancelNote : handleStartNote}
              aria-label={hasNote ? 'View note' : 'Add note'}
              title={hasNote ? 'View note' : 'Add note'}
            >
              <MessageSquare
                className="h-4 w-4"
                fill={hasNote ? 'var(--color-secondary)' : 'none'}
                style={hasNote ? { color: 'var(--color-secondary)' } : undefined}
              />
              <span className="hidden sm:inline">{hasNote ? 'Note' : 'Note'}</span>
            </button>
          </div>

          {/* Inline note editor */}
          {isEditingNote && (
            <div className="mt-2 rounded-md border border-border bg-surface-alt p-2">
              <textarea
                className="w-full resize-none rounded-sm border border-border bg-surface p-2 text-sm text-text-verse placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-secondary"
                rows={3}
                placeholder="Write a private note..."
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                autoFocus
              />
              <div className="mt-2 flex items-center justify-end gap-2">
                <button
                  className="rounded-md px-3 py-1 text-xs text-muted-foreground hover:text-text-verse transition-colors"
                  onClick={handleCancelNote}
                >
                  Cancel
                </button>
                <button
                  className="rounded-md bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground hover:opacity-90 transition-opacity"
                  onClick={handleSaveNote}
                >
                  Save
                </button>
              </div>
            </div>
          )}
        </div>
      );
    },
    [
      reader.highlightedVerse,
      reader.bookId,
      reader.chapter,
      bookmarks,
      highlights,
      notes,
      editingNoteVerse,
      noteDraft,
      showColorPicker,
      handleToggleHighlight,
      handleSetHighlightColor,
      handleToggleBookmark,
      handleStartNote,
      handleCancelNote,
      handleSaveNote,
    ]
  );

  // ---- Font size class mapping ----
  const fontSizeClass: Record<string, string> = {
    sm: 'text-sm lg:text-base',
    md: 'text-base lg:text-lg',
    lg: 'text-lg lg:text-xl',
    xl: 'text-xl lg:text-2xl',
  };

  return (
    <div className="relative flex flex-col gap-6">
      {/* Reading controls (font, theme, red-letter) */}
      <ReadingControls
        fontSize={fontSize}
        onFontSizeChange={setFontSize}
        theme={(theme as 'light' | 'dark' | 'sepia') ?? 'light'}
        onThemeChange={(t) => setTheme(t)}
        redLetter={redLetter}
        onRedLetterToggle={() => setRedLetter((r) => !r)}
      />

      {/* Chapter heading */}
      <div className="text-center">
        <div className="mb-1 h-px bg-gradient-to-r from-transparent via-secondary to-transparent" />
        <h2 className="font-sans text-sm uppercase tracking-[0.2em] text-muted-foreground">
          Chapter {reader.chapter}
        </h2>
        <h1 className="mt-1 font-serif text-2xl font-bold text-text-heading lg:text-3xl">
          {reader.bookId}
        </h1>
        <div className="mt-2 h-px bg-gradient-to-r from-transparent via-secondary to-transparent" />
      </div>

      {/* Chapter navigation (prev / next) */}
      <ChapterNav
        bookId={reader.bookId}
        chapter={reader.chapter}
        onPrev={reader.prevChapter}
        onNext={reader.nextChapter}
      />

      {/* Scripture text */}
      <div className={`reading-ribbon ${fontSizeClass[fontSize] ?? ''}`}>
        <VerseDisplay
          bookId={reader.bookId}
          chapter={reader.chapter}
          verses={reader.verses}
          loading={reader.loading}
          error={reader.error}
          highlightedVerse={reader.highlightedVerse}
          onVerseTap={handleVerseTap}
          onWordTap={handleWordTap}
          redLetter={redLetter}
          chapterHighlights={chapterHighlights}
          verseActionSlot={verseActionSlot}
        />
      </div>

      {/* Book selector (full-screen overlay) */}
      <BookSelector
        currentBookId={reader.bookId}
        currentChapter={reader.chapter}
        onNavigate={handleNavigate}
      />

      {/* Word study panel */}
      <WordPanel
        isOpen={selectedWord !== null}
        onClose={handleClosePanel}
        word={selectedWord}
        entry={panelEntry}
        loading={panelLoading}
      />
    </div>
  );
}
