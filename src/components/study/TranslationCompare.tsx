'use client';

import { useMemo } from 'react';
import { cn } from '@/lib/utils/cn';
import { getTranslation } from '@/lib/bible/translations';
import type { VerseData } from '@/lib/bible/data';

// ============================================================================
// Types
// ============================================================================

export interface TranslationCompareProps {
  /** Book identifier (e.g. "John") */
  bookId: string;
  /** Chapter number */
  chapter: number;
  /** Array of verse numbers to compare (e.g. [1, 2, 3, 4, 5]) */
  verseNumbers: number[];
  /** Primary translation ID (always "kjv" in MVP) */
  primaryTranslation: string;
  /** Secondary translation ID (e.g. "web", "asv", "msg", "cjb") */
  secondaryTranslation: string;
  /** Verse data for the primary translation */
  primaryVerses: VerseData[] | null;
  /** Verse data for the secondary translation (null when unavailable) */
  secondaryVerses: VerseData[] | null;
  /** Whether primary data is loading */
  primaryLoading?: boolean;
  /** Whether secondary data is loading */
  secondaryLoading?: boolean;
  /** Error message for primary data, if any */
  primaryError?: string | null;
  /** Error message for secondary data, if any */
  secondaryError?: string | null;
}

// ============================================================================
// Word-level diff helper
// ============================================================================

interface DiffToken {
  word: string;
  isDifferent: boolean;
}

/**
 * Compare two verse texts word-by-word and mark differing words.
 * Uses a simple longest-common-subsequence approach for alignment.
 */
function computeWordDiff(
  primaryText: string,
  secondaryText: string
): { primary: DiffToken[]; secondary: DiffToken[] } {
  if (!primaryText || !secondaryText) {
    const pTokens = primaryText
      ? primaryText.split(/\s+/).map((w) => ({ word: w, isDifferent: false }))
      : [];
    const sTokens = secondaryText
      ? secondaryText.split(/\s+/).map((w) => ({ word: w, isDifferent: false }))
      : [];
    return { primary: pTokens, secondary: sTokens };
  }

  const pWords = primaryText.split(/\s+/);
  const sWords = secondaryText.split(/\s+/);

  // Simple LCS-based alignment
  const m = pWords.length;
  const n = sWords.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array(n + 1).fill(0)
  );

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const pClean = pWords[i - 1].replace(/[^a-zA-Z0-9]+/g, '').toLowerCase();
      const sClean = sWords[j - 1].replace(/[^a-zA-Z0-9]+/g, '').toLowerCase();
      if (pClean === sClean) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  // Backtrack to find matched positions
  const matchedP = new Set<number>();
  const matchedS = new Set<number>();
  let i = m;
  let j = n;
  while (i > 0 && j > 0) {
    const pClean = pWords[i - 1].replace(/[^a-zA-Z0-9]+/g, '').toLowerCase();
    const sClean = sWords[j - 1].replace(/[^a-zA-Z0-9]+/g, '').toLowerCase();
    if (pClean === sClean) {
      matchedP.add(i - 1);
      matchedS.add(j - 1);
      i--;
      j--;
    } else if (dp[i - 1][j] > dp[i][j - 1]) {
      i--;
    } else {
      j--;
    }
  }

  const primary: DiffToken[] = pWords.map((w, idx) => ({
    word: w,
    isDifferent: !matchedP.has(idx),
  }));
  const secondary: DiffToken[] = sWords.map((w, idx) => ({
    word: w,
    isDifferent: !matchedS.has(idx),
  }));

  return { primary, secondary };
}

// ============================================================================
// Sub-components
// ============================================================================

/** Verse number badge */
function VerseBadge({ number }: { number: number }) {
  return (
    <sup className="mr-1.5 font-sans text-xs font-semibold text-text-verse-num leading-none select-none">
      {number}
    </sup>
  );
}

/** Translation abbreviation pill */
function TranslationPill({
  abbreviation,
  className,
}: {
  abbreviation: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 font-sans text-2xs font-semibold uppercase tracking-wider',
        'bg-secondary/15 text-secondary',
        className
      )}
    >
      {abbreviation}
    </span>
  );
}

/** A single comparison row */
function ComparisonRow({
  verseNumber,
  primaryText,
  secondaryText,
  secondaryAvailable,
  secondaryLabel,
  hasDiff,
}: {
  verseNumber: number;
  primaryText: string;
  secondaryText: string | null;
  secondaryAvailable: boolean;
  secondaryLabel: string;
  hasDiff: boolean;
}) {
  const diff = useMemo(() => {
    if (!secondaryText || !secondaryAvailable) return null;
    return computeWordDiff(primaryText, secondaryText);
  }, [primaryText, secondaryText, secondaryAvailable]);

  return (
    <div
      className={cn(
        'group border-b border-border last:border-b-0 transition-colors',
        'hover:bg-highlight/30'
      )}
    >
      {/* Mobile: stacked layout */}
      <div className="block lg:hidden">
        {/* Primary (KJV) */}
        <div className="px-3 py-2.5">
          <div className="mb-1 flex items-center gap-2">
            <VerseBadge number={verseNumber} />
            <TranslationPill abbreviation="KJV" />
          </div>
          <p className="scripture-text text-sm leading-relaxed pl-6">
            {primaryText}
          </p>
        </div>
        {/* Secondary */}
        <div className="px-3 py-2.5 border-t border-border/50 bg-surface-alt/50">
          <div className="mb-1 flex items-center gap-2">
            <TranslationPill abbreviation={secondaryLabel} />
          </div>
          <div className="pl-1">
            {secondaryAvailable && secondaryText ? (
              <p className="scripture-text text-sm leading-relaxed">
                {diff
                  ? diff.secondary.map((token, idx) => (
                      <span
                        key={idx}
                        className={
                          token.isDifferent
                            ? 'diff-highlight rounded-sm px-0.5 border border-[var(--color-secondary)] bg-[var(--color-highlight)]'
                            : undefined
                        }
                      >
                        {token.word}
                        {idx < diff.secondary.length - 1 ? ' ' : ''}
                      </span>
                    ))
                  : secondaryText}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground italic">
                {secondaryLabel} text not available. Connect the database to
                enable this translation.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Desktop: side-by-side table row */}
      <div className="hidden lg:grid lg:grid-cols-2 lg:divide-x lg:divide-border">
        {/* Primary column */}
        <div className="px-4 py-3">
          <div className="mb-1 flex items-center gap-2">
            <VerseBadge number={verseNumber} />
            <TranslationPill abbreviation="KJV" />
          </div>
          <p className="scripture-text text-sm leading-relaxed pl-6">
            {diff
              ? diff.primary.map((token, idx) => (
                  <span
                    key={idx}
                    className={
                      token.isDifferent
                        ? 'diff-highlight rounded-sm px-0.5 border border-[var(--color-secondary)] bg-[var(--color-highlight)]'
                        : undefined
                    }
                  >
                    {token.word}
                    {idx < diff.primary.length - 1 ? ' ' : ''}
                  </span>
                ))
              : primaryText}
          </p>
        </div>
        {/* Secondary column */}
        <div className="px-4 py-3">
          <div className="mb-1">
            <TranslationPill abbreviation={secondaryLabel} />
          </div>
          {secondaryAvailable && secondaryText ? (
            <p className="scripture-text text-sm leading-relaxed">
              {diff
                ? diff.secondary.map((token, idx) => (
                    <span
                      key={idx}
                      className={
                        token.isDifferent
                          ? 'diff-highlight rounded-sm px-0.5 border border-[var(--color-secondary)] bg-[var(--color-highlight)]'
                          : undefined
                      }
                    >
                      {token.word}
                      {idx < diff.secondary.length - 1 ? ' ' : ''}
                    </span>
                  ))
                : secondaryText}
            </p>
          ) : (
            <div className="flex flex-col items-center justify-center py-6 text-center">
              <div className="rounded-full bg-muted/30 p-3 mb-2">
                <svg
                  className="h-5 w-5 text-muted-foreground"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v4.5c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125v-4.5m16.5 0v4.5c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125v-4.5"
                  />
                </svg>
              </div>
              <p className="text-sm text-muted-foreground">
                Select a second translation to compare.
              </p>
              <p className="mt-1 text-xs text-muted-foreground/70">
                Database connection required for additional translations.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// Loading skeleton
// ============================================================================

function ComparisonSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-0 rounded-lg border border-border bg-surface animate-pulse">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className={cn(
            'p-4',
            i < rows - 1 && 'border-b border-border'
          )}
        >
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <div className="h-3 w-12 rounded bg-muted" />
              <div className="h-4 w-full rounded bg-muted" />
              <div className="h-4 w-10/12 rounded bg-muted" />
            </div>
            <div className="space-y-2">
              <div className="h-3 w-12 rounded bg-muted" />
              <div className="h-4 w-full rounded bg-muted" />
              <div className="h-4 w-9/12 rounded bg-muted" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ============================================================================
// Empty state
// ============================================================================

function EmptyComparison({
  primaryLabel,
  secondaryLabel,
}: {
  primaryLabel: string;
  secondaryLabel: string;
}) {
  return (
    <div className="rounded-lg border border-border bg-surface p-8 text-center">
      <p className="text-muted-foreground">
        No verses to compare. Select a passage above to begin comparing{' '}
        {primaryLabel} with {secondaryLabel}.
      </p>
    </div>
  );
}

// ============================================================================
// Error state
// ============================================================================

function ComparisonError({ message }: { message: string }) {
  return (
    <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-6 text-center">
      <p className="text-sm text-destructive">{message}</p>
    </div>
  );
}

// ============================================================================
// Single-translation-only state
// ============================================================================

function SingleTranslationOnly({
  primaryVerses,
  primaryLabel,
  secondaryLabel,
}: {
  primaryVerses: VerseData[];
  primaryLabel: string;
  secondaryLabel: string;
}) {
  const secProvider = getTranslation(secondaryLabel.toLowerCase());
  const secName = secProvider?.name ?? secondaryLabel;

  return (
    <div className="space-y-0 rounded-lg border border-border bg-surface">
      {primaryVerses.map((v, i) => (
        <div
          key={v.verse}
          className={cn(
            'px-4 py-3 flex items-start gap-3',
            i < primaryVerses.length - 1 && 'border-b border-border'
          )}
        >
          <span className="mt-0.5 font-sans text-xs font-semibold text-text-verse-num leading-relaxed shrink-0">
            {v.verse}
          </span>
          <div className="flex-1 min-w-0">
            <p className="scripture-text text-sm leading-relaxed">{v.text}</p>
            <div className="mt-2 rounded-md border border-dashed border-border bg-surface-alt/50 px-3 py-2">
              <p className="text-xs text-muted-foreground">
                <strong className="text-muted-foreground">{secName} ({secondaryLabel})</strong>{' '}
                comparison will be available when the database is connected.
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ============================================================================
// Main Component
// ============================================================================

export function TranslationCompare({
  bookId,
  chapter,
  verseNumbers,
  primaryTranslation,
  secondaryTranslation,
  primaryVerses,
  secondaryVerses,
  primaryLoading = false,
  secondaryLoading = false,
  primaryError = null,
  secondaryError = null,
}: TranslationCompareProps) {
  // ---------------------------------------------------------------------------
  // Look up translation metadata
  // ---------------------------------------------------------------------------
  const primaryProvider = getTranslation(primaryTranslation);
  const secondaryProvider = getTranslation(secondaryTranslation);

  const primaryLabel = primaryProvider?.abbreviation ?? primaryTranslation.toUpperCase();
  const secondaryLabel = secondaryProvider?.abbreviation ?? secondaryTranslation.toUpperCase();

  const secondaryAvailable =
    secondaryProvider?.isAvailable && !!secondaryVerses;

  // ---------------------------------------------------------------------------
  // Error states
  // ---------------------------------------------------------------------------
  if (primaryError) {
    return <ComparisonError message={primaryError} />;
  }

  // ---------------------------------------------------------------------------
  // Loading state
  // ---------------------------------------------------------------------------
  if (primaryLoading) {
    return <ComparisonSkeleton rows={verseNumbers.length || 5} />;
  }

  // ---------------------------------------------------------------------------
  // Empty state
  // ---------------------------------------------------------------------------
  if (!primaryVerses || primaryVerses.length === 0) {
    return (
      <EmptyComparison
        primaryLabel={primaryLabel}
        secondaryLabel={secondaryLabel}
      />
    );
  }

  // ---------------------------------------------------------------------------
  // Single-translation-only state (secondary not available)
  // ---------------------------------------------------------------------------
  if (!secondaryAvailable) {
    return (
      <SingleTranslationOnly
        primaryVerses={primaryVerses}
        primaryLabel={primaryLabel}
        secondaryLabel={secondaryLabel}
      />
    );
  }

  // ---------------------------------------------------------------------------
  // Build a lookup map for secondary verses
  // ---------------------------------------------------------------------------
  const secondaryMap = useMemo(() => {
    if (!secondaryVerses) return new Map<number, string>();
    return new Map(secondaryVerses.map((v) => [v.verse, v.text]));
  }, [secondaryVerses]);

  // ---------------------------------------------------------------------------
  // Render: full comparison
  // ---------------------------------------------------------------------------
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-surface">
      {/* Column headers (desktop only) */}
      <div className="hidden lg:grid lg:grid-cols-2 lg:divide-x lg:divide-border border-b border-border bg-surface-alt/60 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <TranslationPill abbreviation={primaryLabel} />
          <span className="text-xs text-muted-foreground">
            {primaryProvider?.name ?? primaryTranslation}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <TranslationPill abbreviation={secondaryLabel} />
          <span className="text-xs text-muted-foreground">
            {secondaryProvider?.name ?? secondaryTranslation}
          </span>
        </div>
      </div>

      {/* Verse rows */}
      {primaryVerses.map((v, i) => {
        const secText = secondaryMap.get(v.verse) ?? null;
        const hasDiff = secText !== null && secText !== v.text;

        return (
          <ComparisonRow
            key={v.verse}
            verseNumber={v.verse}
            primaryText={v.text}
            secondaryText={secText}
            secondaryAvailable={secondaryAvailable}
            secondaryLabel={secondaryLabel}
            hasDiff={hasDiff}
          />
        );
      })}

      {/* Citation footer */}
      <div className="border-t border-border bg-source-citation px-4 py-2">
        <p className="text-2xs text-muted-foreground">
          {primaryProvider?.attribution}
          {secondaryAvailable && secondaryProvider && (
            <>
              {' | '}
              {secondaryProvider.attribution}
            </>
          )}
        </p>
      </div>
    </div>
  );
}
