'use client';

import Link from 'next/link';
import { BookOpen } from 'lucide-react';

interface CitationCardProps {
  /** Verse reference, e.g. "John 1:1" or "G3056 (λόγος)" */
  reference: string;
  /** The verse text or definition */
  text: string;
  /** Source identifier: "KJV", "Strong", "SSSB Study" */
  source?: string;
}

/**
 * CitationCard — displays a Scripture citation with a gold left-border accent.
 * Links to the reader when the citation is a verse reference.
 */
export function CitationCard({ reference, text, source = 'KJV' }: CitationCardProps) {
  const isVerseRef = source === 'KJV' && /^[A-Z]/.test(reference) && /\d+:\d+/.test(reference);

  const body = (
    <div className="flex gap-3 rounded-md border-l-[3px] border-secondary bg-source-citation px-3 py-2.5 transition-colors hover:bg-muted">
      <BookOpen
        className="mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground"
        strokeWidth={1.5}
      />
      <div className="min-w-0">
        <p className="text-xs font-semibold text-text-heading font-mono tracking-tight">
          {reference}{' '}
          <span className="font-sans font-normal text-muted-foreground">
            ({source})
          </span>
        </p>
        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground line-clamp-3">
          {text}
        </p>
      </div>
    </div>
  );

  if (isVerseRef) {
    // Parse "John 1:1" → /reader/John/1#v1
    const match = reference.match(/^(.+?)\s+(\d+):(\d+)$/);
    if (match) {
      const [, book, chapter, verse] = match;
      return (
        <Link href={`/reader/${encodeURIComponent(book)}/${chapter}?verse=${verse}`}>
          {body}
        </Link>
      );
    }
  }

  return body;
}
