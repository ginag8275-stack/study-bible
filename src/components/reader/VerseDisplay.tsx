'use client';

import { useCallback, useMemo } from 'react';
import { cn } from '@/lib/utils/cn';
import type { VerseData } from '@/lib/bible/data';
import { getVerseWords, hasVerseMappings, type VerseWord } from '@/lib/bible/wordUtils';

// ============================================================================
// Types
// ============================================================================

export interface WordTapPayload {
  verseNumber: number;
  wordPosition: number;
  englishWord: string;
  strongsNumber: string | null;
}

export interface VerseDisplayProps {
  bookId: string;
  chapter: number;
  verses: VerseData[];
  loading?: boolean;
  error?: string | null;
  highlightedVerse?: number | null;
  onVerseTap?: (verseNumber: number) => void;
  onWordTap?: (payload: WordTapPayload) => void;
  redLetter?: boolean;
  /** Map of verse number → highlight color (from useHighlights) */
  chapterHighlights?: Record<number, string>;
  /** Render additional controls after selected verse (bookmark/note buttons) */
  verseActionSlot?: (verseNumber: number) => React.ReactNode;
}

// ============================================================================
// Component
// ============================================================================

/**
 * Renders a list of verses. Each verse is split into individually tappable
 * words. Words with Strong's data show a subtle dotted underline on hover.
 *
 * Loading, error, and empty states are handled gracefully.
 */
export function VerseDisplay({
  bookId,
  chapter,
  verses,
  loading = false,
  error = null,
  highlightedVerse = null,
  onVerseTap,
  onWordTap,
  redLetter = false,
  chapterHighlights = {},
  verseActionSlot,
}: VerseDisplayProps) {
  // ---- Empty / no-book state ----
  if (!bookId) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="mb-4 rounded-full bg-surface-alt p-6">
          <svg
            className="h-12 w-12 text-muted-foreground"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
            />
          </svg>
        </div>
        <h2 className="mb-2 font-serif text-xl text-text-heading">Open the Word</h2>
        <p className="max-w-sm text-sm text-muted-foreground">
          Select a book above to begin reading Scripture. Your place will be remembered.
        </p>
      </div>
    );
  }

  // ---- Loading skeleton ----
  if (loading) {
    return (
      <div className="space-y-4" aria-label="Loading Scripture">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="mb-2 h-4 w-8 rounded bg-muted" />
            <div className="h-4 w-full rounded bg-muted" />
            <div className="mt-1 h-4 w-3/4 rounded bg-muted" />
          </div>
        ))}
      </div>
    );
  }

  // ---- Error state ----
  if (error) {
    return (
      <div className="py-8 text-center" role="alert">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-highlight">
          <span className="text-lg font-semibold text-text-heading">!</span>
        </div>
        <p className="text-sm text-muted-foreground">{error}</p>
      </div>
    );
  }

  // ---- Empty verses (no data) ----
  if (verses.length === 0) {
    return (
      <div className="py-8 text-center text-muted-foreground">
        <p>No verses found for this chapter.</p>
      </div>
    );
  }

  // ---- Verse rendering ----
  return (
    <div className="scripture-text">
      {verses.map((verse, idx) => {
        const isHighlighted = highlightedVerse === verse.verse;
        const isFirstVerse = idx === 0;
        const verseHasMappings = hasVerseMappings(bookId, chapter, verse.verse);
        const words = getVerseWords(bookId, chapter, verse.verse);
        const highlightColor = chapterHighlights[verse.verse] ?? null;

        return (
          <VerseRow
            key={`${bookId}-${chapter}-${verse.verse}`}
            verse={verse}
            words={words}
            isHighlighted={isHighlighted}
            isFirstVerse={isFirstVerse}
            verseHasMappings={verseHasMappings}
            onVerseTap={onVerseTap}
            onWordTap={onWordTap}
            redLetter={redLetter}
            bookId={bookId}
            chapter={chapter}
            highlightColor={highlightColor}
            actionSlot={verseActionSlot?.(verse.verse)}
          />
        );
      })}
    </div>
  );
}

// ============================================================================
// VerseRow — a single verse with tappable words
// ============================================================================

interface VerseRowProps {
  verse: VerseData;
  words: VerseWord[];
  isHighlighted: boolean;
  isFirstVerse: boolean;
  verseHasMappings: boolean;
  onVerseTap?: (verseNumber: number) => void;
  onWordTap?: (payload: WordTapPayload) => void;
  redLetter: boolean;
  bookId: string;
  chapter: number;
  /** User-set highlight color (from useHighlights), or null */
  highlightColor: string | null;
  /** Optional action buttons rendered after the verse (bookmark, note, etc.) */
  actionSlot?: React.ReactNode;
}

function VerseRow({
  verse,
  words,
  isHighlighted,
  isFirstVerse,
  onVerseTap,
  onWordTap,
  redLetter,
  bookId,
  chapter,
  highlightColor,
  actionSlot,
}: VerseRowProps) {
  const handleWordClick = useCallback(
    (word: VerseWord) => {
      onWordTap?.({
        verseNumber: verse.verse,
        wordPosition: word.position,
        englishWord: word.word,
        strongsNumber: word.strongsNumber,
      });
    },
    [onWordTap, verse.verse]
  );

  return (
    <div
      id={`v${verse.verse}`}
      className={cn(
        'group relative rounded-sm px-1 py-0.5 leading-relaxed',
        '-mx-1',
        isHighlighted ? 'bg-highlight shadow-sm' : '',
        isFirstVerse && 'drop-cap-first'
      )}
      style={
        highlightColor
          ? { backgroundColor: highlightColor + '33' } // 20% opacity for readability
          : undefined
      }
      role="group"
      aria-label={`Verse ${verse.verse}`}
    >
      {/* Verse number superscript — itself not tappable for word study */}
      <sup
        className="verse-number cursor-pointer select-none"
        onClick={() => onVerseTap?.(verse.verse)}
        role="button"
        tabIndex={0}
        aria-label={`Select verse ${verse.verse}`}
        aria-pressed={isHighlighted}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onVerseTap?.(verse.verse);
          }
        }}
      >
        {verse.verse}
      </sup>

      {/* Words as individually tappable spans with spaces between */}
      {words.map((word, wi) => (
        <span key={`${verse.verse}-${wi}`}>
          {wi > 0 && ' '}
          <WordToken
            word={word}
            onClick={handleWordClick}
            redLetter={redLetter}
            bookId={bookId}
            chapter={chapter}
            verseNum={verse.verse}
          />
        </span>
      ))}

      {/* Highlight color indicator dot */}
      {highlightColor && !isHighlighted && (
        <span
          className="absolute right-1 top-0.5 h-2 w-2 rounded-full"
          style={{ backgroundColor: highlightColor }}
          aria-hidden="true"
        />
      )}

      {/* Action slot (bookmark / note buttons) — appears when verse is selected */}
      {isHighlighted && actionSlot && (
        <div className="mt-1 flex items-center gap-2 border-t border-border/50 pt-1">
          {actionSlot}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// WordToken — a single tappable word span
// ============================================================================

interface WordTokenProps {
  word: VerseWord;
  onClick: (word: VerseWord) => void;
  redLetter: boolean;
  bookId: string;
  chapter: number;
  verseNum: number;
}

function WordToken({ word, onClick, redLetter, bookId, chapter, verseNum }: WordTokenProps) {
  const hasStrongs = word.strongsNumber !== null;

  const handleClick = useCallback(() => {
    onClick(word);
  }, [onClick, word]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onClick(word);
      }
    },
    [onClick, word]
  );

  return (
    <span
      role="button"
      tabIndex={0}
      aria-label={
        hasStrongs
          ? `Study "${word.word.replace(/[.,;:!?")'”’\-–—]$/, '')}" (Strong's ${word.strongsNumber})`
          : `Word: ${word.word.replace(/[.,;:!?")'”’\-–—]$/, '')}`
      }
      className={cn(
        'relative inline cursor-pointer rounded-sm transition-colors duration-150',
        'hover:bg-highlight/70 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-secondary',
        // Dotted gold underline indicator for words with Strong's data
        hasStrongs &&
          'underline decoration-dotted decoration-secondary/60 underline-offset-[3px] hover:decoration-secondary',
        redLetter && isWordRedLetter(bookId, chapter, verseNum, word.position) && 'red-letter'
      )}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      {word.word}
      {/* Add a space after each word except the last one in the verse (handled below in VerseRow) */}
    </span>
  );
}

/**
 * Stub for red-letter detection at the word level.
 * Full implementation requires word-level tagging from the database.
 */
function isWordRedLetter(
  _bookId: string,
  _chapter: number,
  _verseNum: number,
  _position: number
): boolean {
  return false;
}
