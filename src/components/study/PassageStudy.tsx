'use client';

import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  Lightbulb,
  Hash,
  GitBranch,
  MessageCircle,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { VerseData } from '@/lib/bible/data';
import type {
  PassageStudyData,
  CrossReference,
} from '@/lib/bible/passage-study-data';
import { STRONGS_ENTRIES } from '@/lib/bible/strongs-data';
import { BOOKS } from '@/lib/bible/data';
import { hasChapterData } from '@/lib/bible/utils';

// ============================================================================
// Types
// ============================================================================

export interface PassageStudyProps {
  book: string;
  chapter: number;
  reference: string;
  verses: VerseData[];
  studyData: PassageStudyData | null;
}

// ============================================================================
// Helpers
// ============================================================================

/** Get the display name for a book ID (e.g., "Genesis" → "Genesis", "1 Samuel" → "1 Samuel") */
function getBookName(bookId: string): string {
  const book = BOOKS.find((b) => b.id === bookId);
  return book?.name ?? bookId;
}

/** Format a cross-reference as a human-readable string */
function formatCrossRef(ref: CrossReference): string {
  const bookName = getBookName(ref.bookId);
  if (ref.endVerse && ref.verse) {
    return `${bookName} ${ref.chapter}:${ref.verse}–${ref.endVerse}`;
  }
  if (ref.verse) {
    return `${bookName} ${ref.chapter}:${ref.verse}`;
  }
  return `${bookName} ${ref.chapter}`;
}

/** Check if we have actual verse data for a cross-reference */
function crossRefHasData(ref: CrossReference): boolean {
  return hasChapterData(ref.bookId, ref.chapter);
}

// ============================================================================
// Sub-components
// ============================================================================

/** Gold accent divider line */
function GoldDivider() {
  return (
    <div className="h-px bg-gradient-to-r from-transparent via-secondary/40 to-transparent" />
  );
}

/** Section label with icon */
function SectionLabel({
  icon: Icon,
  label,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
}) {
  return (
    <div className="mb-3 flex items-center gap-2">
      <Icon className="h-4 w-4 text-secondary" strokeWidth={1.5} />
      <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </h2>
    </div>
  );
}

/** Card wrapper */
function StudyCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'rounded-lg border border-border bg-surface p-4 sm:p-5',
        className
      )}
    >
      {children}
    </div>
  );
}

// ============================================================================
// Skeleton
// ============================================================================

function PassageStudySkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Back link skeleton */}
      <div className="h-5 w-28 rounded bg-muted" />

      {/* Header skeleton */}
      <div className="space-y-2">
        <div className="h-8 w-48 rounded bg-muted" />
        <div className="h-4 w-72 rounded bg-muted" />
      </div>

      {/* Passage text skeleton */}
      <div className="space-y-3 rounded-lg border border-border bg-surface p-4">
        <div className="h-4 w-20 rounded bg-muted" />
        <div className="space-y-2">
          <div className="h-4 w-full rounded bg-muted" />
          <div className="h-4 w-11/12 rounded bg-muted" />
          <div className="h-4 w-10/12 rounded bg-muted" />
          <div className="h-4 w-full rounded bg-muted" />
          <div className="h-4 w-9/12 rounded bg-muted" />
        </div>
      </div>

      {/* Cards skeleton */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="h-32 rounded-lg border border-border bg-surface" />
        <div className="h-32 rounded-lg border border-border bg-surface" />
        <div className="h-32 rounded-lg border border-border bg-surface" />
        <div className="h-32 rounded-lg border border-border bg-surface" />
        <div className="h-32 rounded-lg border border-border bg-surface" />
      </div>
    </div>
  );
}

// ============================================================================
// No-data state
// ============================================================================

function NoPassageStudy({
  book,
  chapter,
  reference,
}: {
  book: string;
  chapter: number;
  reference: string;
}) {
  return (
    <div className="space-y-6">
      {/* Back navigation */}
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-link hover:text-link-hover transition-colors"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
        Back to reader
      </Link>

      {/* Header */}
      <div className="border-b border-border pb-4">
        <h1 className="font-serif text-2xl font-semibold text-text-heading">
          {reference}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Passage study — word analysis, cross-references, and observations
        </p>
      </div>

      {/* Message */}
      <div className="rounded-lg border border-border bg-surface p-8 text-center">
        <AlertCircle
          className="mx-auto h-12 w-12 text-muted-foreground"
          strokeWidth={1}
        />
        <h2 className="mt-4 font-serif text-lg font-semibold text-text-heading">
          Passage study not available
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Passage study is available for John 1–5 in this demo.
        </p>
        <Link
          href="/study/passage/John/1"
          className="mt-4 inline-flex items-center gap-1.5 text-sm text-link hover:text-link-hover transition-colors"
        >
          <BookOpen className="h-4 w-4" strokeWidth={1.5} />
          View John 1 study
        </Link>
      </div>
    </div>
  );
}

// ============================================================================
// Main component
// ============================================================================

export function PassageStudy({
  book,
  chapter,
  reference,
  verses,
  studyData,
}: PassageStudyProps) {
  // ---------------------------------------------------------------------------
  // No study data
  // ---------------------------------------------------------------------------
  if (!studyData) {
    return <NoPassageStudy book={book} chapter={chapter} reference={reference} />;
  }

  const hasVerses = verses.length > 0;

  return (
    <div className="space-y-6">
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
      {/* Passage header */}
      {/* ================================================================== */}
      <div className="border-b border-border pb-4">
        <h1 className="font-serif text-2xl font-semibold text-text-heading sm:text-3xl">
          {reference}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Passage study — word analysis, cross-references, and reflection
        </p>
      </div>

      {/* ================================================================== */}
      {/* Two-column layout on desktop */}
      {/* ================================================================== */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* ============================================================ */}
        {/* LEFT COLUMN: Passage text + Cross references */}
        {/* ============================================================ */}
        <div className="space-y-6">
          {/* ---- Passage text ---- */}
          {hasVerses && (
            <StudyCard>
              <SectionLabel icon={BookOpen} label="PASSAGE TEXT" />
              <div className="space-y-2">
                {verses.map((v) => (
                  <p key={v.verse} className="text-sm leading-relaxed text-text-verse">
                    <sup className="mr-1 font-sans text-xs font-semibold text-text-verse-num">
                      {v.verse}
                    </sup>
                    {v.text}
                  </p>
                ))}
                <p className="pt-2 text-xs text-muted-foreground italic">
                  — King James Version (KJV)
                </p>
              </div>
            </StudyCard>
          )}

          {/* ---- Cross references ---- */}
          <StudyCard>
            <SectionLabel icon={GitBranch} label="CROSS REFERENCES" />
            {studyData.crossReferences.length > 0 ? (
              <ul className="space-y-3">
                {studyData.crossReferences.map((ref, i) => {
                  const hasData = crossRefHasData(ref);
                  const refLabel = formatCrossRef(ref);

                  return (
                    <li key={i} className="text-sm">
                      {hasData ? (
                        <Link
                          href={`/study/passage/${encodeURIComponent(ref.bookId)}/${ref.chapter}`}
                          className="group block rounded-md border border-border bg-surface-alt p-3 transition-colors hover:border-secondary/40 hover:bg-highlight"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-mono text-xs font-semibold text-secondary group-hover:text-secondary">
                              {refLabel}
                            </span>
                            <ExternalLink
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
                              strokeWidth={1.5}
                            />
                          </div>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {ref.preview}
                          </p>
                        </Link>
                      ) : (
                        <div className="rounded-md border border-border bg-surface-alt p-3">
                          <span className="font-mono text-xs font-semibold text-muted-foreground">
                            {refLabel}
                          </span>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {ref.preview}
                          </p>
                          <p className="mt-0.5 text-2xs text-muted-foreground/60 italic">
                            (Text available in a future update.)
                          </p>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                No cross-references available for this passage.
              </p>
            )}
          </StudyCard>
        </div>

        {/* ============================================================ */}
        {/* RIGHT COLUMN: Context, Themes, Key Words, Reflection */}
        {/* ============================================================ */}
        <div className="space-y-6">
          {/* ---- Context ---- */}
          <StudyCard>
            <SectionLabel icon={BookOpen} label="CONTEXT" />
            <p className="text-sm leading-relaxed text-text-verse">
              {studyData.context}
            </p>
          </StudyCard>

          <GoldDivider />

          {/* ---- Themes ---- */}
          <StudyCard>
            <SectionLabel icon={Lightbulb} label="THEMES" />
            <ul className="space-y-1.5">
              {studyData.themes.map((theme, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-sm text-text-verse"
                >
                  <span className="mt-1.5 block h-1.5 w-1.5 shrink-0 rounded-full bg-secondary" />
                  {theme}
                </li>
              ))}
            </ul>
          </StudyCard>

          <GoldDivider />

          {/* ---- Key Words ---- */}
          <StudyCard>
            <SectionLabel icon={Hash} label="KEY WORDS IN THIS PASSAGE" />
            {studyData.keyWords.length > 0 ? (
              <ul className="space-y-1.5">
                {studyData.keyWords.map((kw, i) => {
                  const entry = STRONGS_ENTRIES[kw.strongs];
                  return (
                    <li key={i}>
                      <Link
                        href={`/study/word/${kw.strongs}`}
                        className="group flex items-center justify-between rounded-md px-2 py-1.5 -mx-2 transition-colors hover:bg-highlight"
                      >
                        <span className="flex items-baseline gap-2">
                          <span className="text-sm font-medium text-text-verse group-hover:text-text-heading">
                            {kw.english}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {kw.original}
                          </span>
                        </span>
                        <span className="font-mono text-xs text-secondary">
                          {kw.strongs}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                No key words identified for this passage.
              </p>
            )}
          </StudyCard>

          <GoldDivider />

          {/* ---- Reflection ---- */}
          <StudyCard>
            <SectionLabel icon={MessageCircle} label="REFLECTION" />
            <ul className="space-y-3">
              {studyData.reflection.map((question, i) => (
                <li key={i}>
                  <p className="text-sm italic leading-relaxed text-text-verse">
                    &ldquo;{question}&rdquo;
                  </p>
                </li>
              ))}
            </ul>
          </StudyCard>
        </div>
      </div>
    </div>
  );
}
