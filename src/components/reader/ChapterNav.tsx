'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { getPrevChapter, getNextChapter, getChapterCount } from '@/lib/bible/utils';

interface ChapterNavProps {
  bookId: string;
  chapter: number;
  onPrev: () => void;
  onNext: () => void;
}

/**
 * Chapter navigation bar between the chapter heading and the verse text.
 * Shows previous/next chapter arrows with availability indicators.
 */
export function ChapterNav({
  bookId,
  chapter,
  onPrev,
  onNext,
}: ChapterNavProps) {
  const prev = getPrevChapter(bookId, chapter);
  const next = getNextChapter(bookId, chapter);
  const total = getChapterCount(bookId);

  return (
    <div className="flex items-center justify-between px-1">
      {/* Previous */}
      <button
        onClick={onPrev}
        disabled={!prev}
        className={cn(
          'tap-target inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-sm transition-colors',
          prev
            ? 'text-muted-foreground hover:text-text-verse'
            : 'cursor-not-allowed opacity-30'
        )}
        aria-label={prev ? `Previous chapter: ${prev.bookId} ${prev.chapter}` : 'Previous chapter (none)'}
      >
        <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
        <span className="hidden sm:inline">Prev</span>
      </button>

      {/* Chapter indicator */}
      <span className="text-xs text-muted-foreground">
        {chapter} / {total}
      </span>

      {/* Next */}
      <button
        onClick={onNext}
        disabled={!next}
        className={cn(
          'tap-target inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-sm transition-colors',
          next
            ? 'text-muted-foreground hover:text-text-verse'
            : 'cursor-not-allowed opacity-30'
        )}
        aria-label={next ? `Next chapter: ${next.bookId} ${next.chapter}` : 'Next chapter (none)'}
      >
        <span className="hidden sm:inline">Next</span>
        <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
      </button>
    </div>
  );
}
