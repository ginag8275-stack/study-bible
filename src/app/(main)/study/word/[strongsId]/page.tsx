'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, BookOpen, ListTree, FileQuestion } from 'lucide-react';
import { STRONGS_ENTRIES, type StrongsDataEntry } from '@/lib/bible/strongs-data';
import { getStrongsEntry } from '@/lib/bible/wordUtils';

export default function WordStudyPage() {
  const { strongsId } = useParams<{ strongsId: string }>();
  const entry: StrongsDataEntry | null = getStrongsEntry(strongsId);

  // ---------------------------------------------------------------------------
  // Not-found state
  // ---------------------------------------------------------------------------
  if (!entry) {
    return (
      <div className="space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-link hover:text-link-hover"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          Back to reader
        </Link>

        <div className="rounded-lg border border-border bg-surface p-8 text-center">
          <FileQuestion className="mx-auto h-12 w-12 text-muted-foreground" strokeWidth={1} />
          <h1 className="mt-4 font-serif text-xl font-semibold text-text-heading">
            Word not found
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            No Strong&apos;s concordance entry exists for{' '}
            <code className="rounded bg-muted px-1 font-mono text-sm">{strongsId}</code>.
          </p>
          <Link
            href="/"
            className="mt-4 inline-flex items-center gap-1.5 text-sm text-link hover:text-link-hover"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
            Return to reader
          </Link>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Found state
  // ---------------------------------------------------------------------------
  return (
    <div className="space-y-6">
      {/* Back navigation */}
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-link hover:text-link-hover"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
        Back to reader
      </Link>

      {/* Original word — large, centered */}
      <div className="py-6 text-center">
        <p
          className="font-serif text-4xl leading-tight tracking-wide text-text-heading sm:text-5xl"
          lang={entry.language === 'Greek' ? 'el' : 'he'}
        >
          {entry.original_word}
        </p>

        {/* Transliteration + Strong's badge + Pronunciation + POS */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm">
          <span className="font-mono text-muted-foreground">
            {entry.transliteration}
          </span>
          <span className="rounded-full border border-secondary/40 bg-secondary/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-secondary">
            {entry.strongs_number}
          </span>
          {entry.pronunciation && (
            <span className="font-mono text-muted-foreground">
              /{entry.pronunciation}/
            </span>
          )}
          {entry.pos && (
            <span className="text-xs font-medium text-muted-foreground">
              {entry.pos}
            </span>
          )}
        </div>
      </div>

      {/* Gold divider */}
      <hr className="border-t border-secondary/30" />

      {/* Definition card */}
      <div className="rounded-lg border border-border bg-surface p-4">
        <h2 className="mb-3 flex items-center gap-2 font-sans text-sm font-semibold text-text-verse">
          <BookOpen className="h-4 w-4 text-secondary" strokeWidth={1.5} />
          Definition
        </h2>
        <p className="text-sm text-text-verse leading-relaxed">{entry.definition}</p>

        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
          <div>
            <label className="text-2xs font-semibold uppercase text-muted-foreground">
              Language
            </label>
            <p className="text-sm">{entry.language}</p>
          </div>
          {entry.pos && (
            <div>
              <label className="text-2xs font-semibold uppercase text-muted-foreground">
                Part of Speech
              </label>
              <p className="text-sm">{entry.pos}</p>
            </div>
          )}
          {entry.pronunciation && (
            <div>
              <label className="text-2xs font-semibold uppercase text-muted-foreground">
                Pronunciation
              </label>
              <p className="font-mono text-sm">{entry.pronunciation}</p>
            </div>
          )}
        </div>
      </div>

      {/* Root word card */}
      {entry.root_word && (
        <div className="rounded-lg border border-border bg-surface p-4">
          <h2 className="mb-3 flex items-center gap-2 font-sans text-sm font-semibold text-text-verse">
            <ListTree className="h-4 w-4 text-secondary" strokeWidth={1.5} />
            Root Word
          </h2>
          <p className="text-sm text-text-verse leading-relaxed">{entry.root_word}</p>
        </div>
      )}

      {/* Investigate further note */}
      <div className="rounded-lg border border-border bg-surface p-4">
        <h2 className="mb-3 flex items-center gap-2 font-sans text-sm font-semibold text-text-verse">
          <FileQuestion className="h-4 w-4 text-secondary" strokeWidth={1.5} />
          Investigate Further
        </h2>
        <p className="text-sm text-muted-foreground">
          Full occurrence data, translation frequency, and key passages for{' '}
          <span className="font-mono">{entry.strongs_number}</span> will be available when the
          database is connected.
        </p>
      </div>
    </div>
  );
}
