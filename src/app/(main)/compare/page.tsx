'use client';

import { useState, useMemo, useCallback } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Info,
  Plus,
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils/cn';
import {
  TRANSLATION_PROVIDERS,
  getAvailableTranslations,
  type TranslationProvider,
} from '@/lib/bible/translations';
import { BOOKS, VERSES, type VerseData } from '@/lib/bible/data';
import { TranslationCompare } from '@/components/study/TranslationCompare';
import { formatReference, getBookById, getChapterCount } from '@/lib/bible/utils';

// ============================================================================
// Constants
// ============================================================================

const DEFAULT_BOOK = 'John';
const DEFAULT_CHAPTER = 1;
const DEFAULT_VERSE_RANGE: [number, number] = [1, 5];

// ============================================================================
// Compare Page
// ============================================================================

export default function ComparePage() {
  // ---- Translation selection ----
  const [primaryId, setPrimaryId] = useState<string>('kjv');
  const [secondaryId, setSecondaryId] = useState<string>('web');
  const [showDropdown, setShowDropdown] = useState(false);

  // ---- Passage selection ----
  const [bookId, setBookId] = useState<string>(DEFAULT_BOOK);
  const [chapter, setChapter] = useState<number>(DEFAULT_CHAPTER);
  const [verseStart, setVerseStart] = useState<number>(DEFAULT_VERSE_RANGE[0]);
  const [verseEnd, setVerseEnd] = useState<number>(DEFAULT_VERSE_RANGE[1]);

  // ---- Available translations ----
  const availableIds = useMemo(
    () => getAvailableTranslations().map((t) => t.id),
    []
  );

  // ---- Book metadata ----
  const book = useMemo(() => getBookById(bookId), [bookId]);
  const chapterCount = useMemo(() => getChapterCount(bookId), [bookId]);
  const reference = useMemo(
    () => formatReference(bookId, chapter),
    [bookId, chapter]
  );

  // ---- Primary verse data (KJV seed data) ----
  const primaryVerses = useMemo<VerseData[]>(() => {
    if (primaryId === 'kjv') {
      const chapterData = VERSES[bookId]?.[chapter];
      if (!chapterData) return [];
      return chapterData.filter(
        (v) => v.verse >= verseStart && v.verse <= verseEnd
      );
    }
    return [];
  }, [bookId, chapter, verseStart, verseEnd, primaryId]);

  // ---- Secondary verse data (null = not available) ----
  const secondaryVerses = useMemo<VerseData[] | null>(() => {
    // WEB not available in seed data — return null
    return null;
  }, []);

  // ---- Derived state ----
  const primaryProvider = TRANSLATION_PROVIDERS.find(
    (t) => t.id === primaryId
  );
  const secondaryProvider = TRANSLATION_PROVIDERS.find(
    (t) => t.id === secondaryId
  );
  const primaryLabel = primaryProvider?.abbreviation ?? primaryId.toUpperCase();
  const secondaryLabel =
    secondaryProvider?.abbreviation ?? secondaryId.toUpperCase();

  // ---- Navigation helpers ----
  const maxVerseInChapter = useMemo(() => {
    const chapterData = VERSES[bookId]?.[chapter];
    if (!chapterData) return 1;
    return Math.max(...chapterData.map((v) => v.verse));
  }, [bookId, chapter]);

  const rangeSize = verseEnd - verseStart + 1;

  const handlePrevVerse = useCallback(() => {
    if (verseStart > 1) {
      const newStart = Math.max(1, verseStart - 1);
      setVerseStart(newStart);
      setVerseEnd(newStart + rangeSize - 1);
    } else if (chapter > 1) {
      // Try previous chapter
      setChapter(chapter - 1);
      const prevChapterData = VERSES[bookId]?.[chapter - 1];
      const prevMax = prevChapterData
        ? Math.max(...prevChapterData.map((v) => v.verse))
        : 1;
      const newStart = Math.max(1, prevMax - rangeSize + 1);
      setVerseStart(newStart);
      setVerseEnd(prevMax);
    }
  }, [verseStart, rangeSize, chapter, bookId]);

  const handleNextVerse = useCallback(() => {
    if (verseEnd < maxVerseInChapter) {
      const newEnd = Math.min(maxVerseInChapter, verseEnd + 1);
      setVerseEnd(newEnd);
      setVerseStart(newEnd - rangeSize + 1);
    } else if (chapter < chapterCount) {
      // Try next chapter
      setChapter(chapter + 1);
      const newEnd = Math.min(rangeSize, 5);
      setVerseStart(1);
      setVerseEnd(newEnd);
    }
  }, [verseEnd, maxVerseInChapter, rangeSize, chapter, chapterCount]);

  // ---- Translation chip toggle ----
  const handlePrimarySelect = useCallback((id: string) => {
    const provider = TRANSLATION_PROVIDERS.find((t) => t.id === id);
    if (provider?.isAvailable) {
      setPrimaryId(id);
    }
  }, []);

  const handleSecondarySelect = useCallback((id: string) => {
    const provider = TRANSLATION_PROVIDERS.find((t) => t.id === id);
    if (provider?.isAvailable) {
      setSecondaryId(id);
    }
    setShowDropdown(false);
  }, []);

  // ---- Book selector ----
  const bookOptions = useMemo(() => {
    return BOOKS.filter((b) => !!VERSES[b.id]);
  }, []);

  const handleBookChange = useCallback(
    (newBookId: string) => {
      setBookId(newBookId);
      setChapter(1);
      setVerseStart(1);
      setVerseEnd(Math.min(5, getChapterCount(newBookId) > 0 ? 5 : 1));
    },
    []
  );

  return (
    <div className="max-w-wide mx-auto space-y-6">
      {/* ================================================================== */}
      {/* Back navigation */}
      {/* ================================================================== */}
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-link hover:text-link-hover transition-colors"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
        Back to reader
      </Link>

      {/* ================================================================== */}
      {/* Page heading */}
      {/* ================================================================== */}
      <div className="border-b border-border pb-4">
        <div className="flex items-center gap-2 mb-1">
          <Columns2 className="h-5 w-5 text-secondary" strokeWidth={1.5} />
          <h1 className="font-serif text-2xl font-semibold text-text-heading sm:text-3xl">
            Compare Translations
          </h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Side-by-side comparison of Bible translations — see how different
          versions render the same passage.
        </p>
      </div>

      {/* ================================================================== */}
      {/* Translation selector */}
      {/* ================================================================== */}
      <div className="rounded-lg border border-border bg-surface p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          {/* Primary translation chips */}
          <div className="flex-1">
            <label className="mb-2 block font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Primary Translation
            </label>
            <div className="flex flex-wrap gap-2">
              {TRANSLATION_PROVIDERS.filter(
                (t) => t.isAvailable || t.id === primaryId
              ).map((t) => (
                <button
                  key={t.id}
                  onClick={() => handlePrimarySelect(t.id)}
                  disabled={!t.isAvailable}
                  className={cn(
                    'tap-target inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm font-medium transition-colors',
                    primaryId === t.id
                      ? 'border-secondary bg-secondary/10 text-text-verse'
                      : t.isAvailable
                      ? 'border-border bg-background text-muted-foreground hover:border-secondary/40 hover:text-text-verse'
                      : 'border-muted bg-muted/30 text-muted-foreground cursor-not-allowed opacity-60'
                  )}
                  title={t.description}
                  aria-pressed={primaryId === t.id}
                >
                  <span
                    className={cn(
                      'font-mono text-xs font-bold',
                      primaryId === t.id ? 'text-secondary' : ''
                    )}
                  >
                    {t.abbreviation}
                  </span>
                  {!t.isAvailable && (
                    <span className="text-2xs opacity-70">(unavailable)</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* VS divider */}
          <div className="hidden sm:flex sm:items-center sm:pt-6">
            <span className="font-serif text-lg font-semibold italic text-muted-foreground">
              vs
            </span>
          </div>

          <div className="sm:hidden flex items-center gap-2 my-1">
            <span className="font-serif text-sm font-semibold italic text-muted-foreground">
              compare with
            </span>
          </div>

          {/* Secondary translation selector */}
          <div className="flex-1">
            <label className="mb-2 block font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Secondary Translation
            </label>

            {/* Chips for available translations */}
            <div className="flex flex-wrap gap-2">
              {TRANSLATION_PROVIDERS.filter(
                (t) => t.id !== primaryId && t.isAvailable
              ).map((t) => (
                <button
                  key={t.id}
                  onClick={() => handleSecondarySelect(t.id)}
                  className={cn(
                    'tap-target inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm font-medium transition-colors',
                    secondaryId === t.id
                      ? 'border-secondary bg-secondary/10 text-text-verse'
                      : 'border-border bg-background text-muted-foreground hover:border-secondary/40 hover:text-text-verse'
                  )}
                  title={t.description}
                  aria-pressed={secondaryId === t.id}
                >
                  <span
                    className={cn(
                      'font-mono text-xs font-bold',
                      secondaryId === t.id ? 'text-secondary' : ''
                    )}
                  >
                    {t.abbreviation}
                  </span>
                </button>
              ))}

              {/* Dropdown trigger for all other translations */}
              <div className="relative">
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className={cn(
                    'tap-target inline-flex items-center gap-1 rounded-md border px-3 py-1.5 text-sm font-medium transition-colors',
                    'border-dashed border-border bg-background text-muted-foreground hover:border-secondary/40 hover:text-text-verse'
                  )}
                  aria-expanded={showDropdown}
                  aria-haspopup="listbox"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span className="hidden sm:inline">Add</span>
                  <ChevronDown
                    className={cn(
                      'h-3 w-3 transition-transform',
                      showDropdown && 'rotate-180'
                    )}
                    strokeWidth={1.5}
                  />
                </button>

                {/* Dropdown menu */}
                {showDropdown && (
                  <>
                    {/* Backdrop */}
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setShowDropdown(false)}
                    />
                    <div
                      className="absolute left-0 top-full z-20 mt-1 w-72 rounded-lg border border-border bg-surface shadow-lg py-1 animate-fade-in"
                      role="listbox"
                    >
                      <div className="px-3 py-2 border-b border-border">
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                          All Translations
                        </p>
                      </div>

                      {TRANSLATION_PROVIDERS.filter(
                        (t) => t.id !== primaryId
                      ).map((t) => (
                        <button
                          key={t.id}
                          onClick={() => handleSecondarySelect(t.id)}
                          disabled={!t.isAvailable}
                          className={cn(
                            'w-full flex items-center gap-3 px-3 py-2.5 text-left text-sm transition-colors',
                            secondaryId === t.id
                              ? 'bg-secondary/10 text-text-verse'
                              : t.isAvailable
                              ? 'hover:bg-highlight text-text-verse'
                              : 'text-muted-foreground cursor-not-allowed opacity-60'
                          )}
                          role="option"
                          aria-selected={secondaryId === t.id}
                        >
                          <span
                            className={cn(
                              'font-mono text-xs font-bold shrink-0 w-10',
                              t.isAvailable
                                ? 'text-secondary'
                                : 'text-muted-foreground'
                            )}
                          >
                            {t.abbreviation}
                          </span>
                          <div className="flex-1 min-w-0">
                            <span className="block truncate">{t.name}</span>
                            {!t.isAvailable && (
                              <span className="block text-2xs text-muted-foreground/70">
                                {t.requiresApiKey
                                  ? 'requires license'
                                  : 'requires database'}
                              </span>
                            )}
                          </div>
                          {secondaryId === t.id && (
                            <span className="h-2 w-2 rounded-full bg-secondary shrink-0" />
                          )}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Selected summary */}
        <div className="mt-3 flex items-center gap-2 pt-3 border-t border-border">
          <Info className="h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.5} />
          <p className="text-xs text-muted-foreground">
            Comparing{' '}
            <strong className="text-text-verse">{primaryLabel}</strong> with{' '}
            <strong
              className={
                secondaryProvider?.isAvailable
                  ? 'text-text-verse'
                  : 'text-muted-foreground'
              }
            >
              {secondaryLabel}
            </strong>
            {!secondaryProvider?.isAvailable && (
              <>
                {' '}
                — {secondaryProvider?.requiresApiKey
                  ? 'licensed API access required'
                  : 'database connection required'}
              </>
            )}
          </p>
        </div>
      </div>

      {/* ================================================================== */}
      {/* Passage selector */}
      {/* ================================================================== */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Book selector */}
        <select
          value={bookId}
          onChange={(e) => handleBookChange(e.target.value)}
          className="rounded-md border border-border bg-surface px-3 py-2 text-sm font-medium text-text-verse focus:border-border-focus focus:outline-none focus:ring-1 focus:ring-border-focus"
          aria-label="Select book"
        >
          {bookOptions.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>

        {/* Chapter selector */}
        <select
          value={chapter}
          onChange={(e) => {
            const newChapter = parseInt(e.target.value, 10);
            setChapter(newChapter);
            setVerseStart(1);
            setVerseEnd(Math.min(5, maxVerseInChapter || 5));
          }}
          className="rounded-md border border-border bg-surface px-3 py-2 text-sm font-medium text-text-verse focus:border-border-focus focus:outline-none focus:ring-1 focus:ring-border-focus"
          aria-label="Select chapter"
        >
          {Array.from({ length: chapterCount }, (_, i) => i + 1).map((ch) => (
            <option key={ch} value={ch}>
              Chapter {ch}
            </option>
          ))}
        </select>

        {/* Verse range display */}
        <span className="text-sm text-muted-foreground">
          Verses {verseStart}–{verseEnd}
        </span>

        {/* Verse navigation */}
        <div className="flex items-center gap-1 ml-auto">
          <button
            onClick={handlePrevVerse}
            disabled={verseStart <= 1 && chapter <= 1}
            className="tap-target inline-flex items-center justify-center rounded-md border border-border bg-surface p-1.5 text-muted-foreground hover:text-text-verse hover:border-secondary/40 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            aria-label="Previous verse"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
          </button>
          <button
            onClick={handleNextVerse}
            disabled={
              verseEnd >= maxVerseInChapter && chapter >= chapterCount
            }
            className="tap-target inline-flex items-center justify-center rounded-md border border-border bg-surface p-1.5 text-muted-foreground hover:text-text-verse hover:border-secondary/40 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            aria-label="Next verse"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* ================================================================== */}
      {/* Comparison view */}
      {/* ================================================================== */}
      <TranslationCompare
        bookId={bookId}
        chapter={chapter}
        verseNumbers={Array.from(
          { length: verseEnd - verseStart + 1 },
          (_, i) => verseStart + i
        )}
        primaryTranslation={primaryId}
        secondaryTranslation={secondaryId}
        primaryVerses={primaryVerses}
        secondaryVerses={secondaryVerses}
        primaryLoading={false}
        secondaryLoading={false}
        primaryError={null}
        secondaryError={null}
      />

      {/* ================================================================== */}
      {/* Demo note */}
      {/* ================================================================== */}
      <div className="rounded-lg border border-[var(--color-secondary)]/30 bg-[var(--color-highlight)]/40 p-4">
        <div className="flex items-start gap-2">
          <Info className="h-4 w-4 text-secondary mt-0.5 shrink-0" strokeWidth={1.5} />
          <div>
            <p className="text-sm font-medium text-text-verse">
              Demo Mode — Seed Data Only
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              This comparison view currently shows only the King James Version
              (KJV) from local seed data. Full side-by-side comparison with the
              World English Bible (WEB), American Standard Version (ASV), The
              Message (MSG), and Complete Jewish Bible (CJB) will be available
              when the database and API integrations are connected.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
