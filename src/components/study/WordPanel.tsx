'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import { X, BookOpen, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { StrongsDataEntry } from '@/lib/bible/strongs-data';

// ============================================================================
// Types
// ============================================================================

export interface WordPanelWord {
  /** The English word as it appears in the verse text (with punctuation) */
  englishWord: string;
  /** The zero-based position of the word within the verse */
  position: number;
  /** The verse number */
  verse: number;
  /** The Strong's number (e.g. "G3056") or null */
  strongsNumber: string | null;
}

export interface WordPanelProps {
  isOpen: boolean;
  onClose: () => void;
  word: WordPanelWord | null;
  entry: StrongsDataEntry | null;
  loading: boolean;
}

// ============================================================================
// Focus trap hook
// ============================================================================

function useFocusTrap(containerRef: React.RefObject<HTMLDivElement | null>, active: boolean) {
  useEffect(() => {
    if (!active || !containerRef.current) return;

    const container = containerRef.current;
    const focusableSelector =
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"]), textarea, input, select';

    function getFocusableElements(): HTMLElement[] {
      return Array.from(container.querySelectorAll<HTMLElement>(focusableSelector));
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key !== 'Tab') return;

      const focusable = getFocusableElements();
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    // Focus first element
    const focusable = getFocusableElements();
    if (focusable.length > 0) {
      // Small delay so the panel has transitioned in
      const timer = setTimeout(() => focusable[0].focus(), 350);
      document.addEventListener('keydown', handleKeyDown);
      return () => {
        clearTimeout(timer);
        document.removeEventListener('keydown', handleKeyDown);
      };
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [active, containerRef]);
}

// ============================================================================
// Component
// ============================================================================

export function WordPanel({ isOpen, onClose, word, entry, loading }: WordPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef<number | null>(null);
  const [swipeOffset, setSwipeOffset] = useState(0);

  useFocusTrap(panelRef, isOpen);

  // Escape key to close
  useEffect(() => {
    if (!isOpen) return;

    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  // Prevent body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Swipe-down-to-dismiss handlers
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
    setSwipeOffset(0);
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (touchStartY.current === null) return;
    const delta = e.touches[0].clientY - touchStartY.current;
    if (delta > 0) {
      setSwipeOffset(delta);
    }
  }, []);

  const handleTouchEnd = useCallback(() => {
    if (swipeOffset > 80) {
      onClose();
    }
    touchStartY.current = null;
    setSwipeOffset(0);
  }, [swipeOffset, onClose]);

  // Reset swipe offset when panel opens/closes
  useEffect(() => {
    if (!isOpen) {
      setSwipeOffset(0);
      touchStartY.current = null;
    }
  }, [isOpen]);

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-overlay transition-opacity duration-300"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Panel */}
      <div
        ref={panelRef}
        className={cn(
          'fixed bottom-0 left-0 right-0 z-50 max-h-[60vh] overflow-y-auto',
          'rounded-t-xl border-t border-border bg-panel shadow-xl',
          'transition-transform duration-300 ease-out',
          isOpen ? 'translate-y-0' : 'translate-y-full'
        )}
        style={{
          transform: isOpen
            ? `translateY(${swipeOffset}px)`
            : undefined,
        }}
        role="dialog"
        aria-modal="true"
        aria-label={
          word
            ? `Word study: ${word.englishWord.replace(/[.,;:!?")'”’\-–—]$/, '')}`
            : 'Word study panel'
        }
        aria-hidden={!isOpen}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Drag handle (mobile) — visually indicates swipe-down affordance */}
        <div className="flex justify-center pt-3 pb-1 lg:hidden">
          <div className="h-1 w-10 rounded-full bg-muted" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-3">
          <div className="flex items-baseline gap-2 min-w-0">
            {word && (
              <span className="font-serif text-xl text-text-heading truncate">
                {word.englishWord.replace(/[.,;:!?")'”’\-–—]$/, '')}
              </span>
            )}
            {word?.strongsNumber && (
              <span className="shrink-0 font-mono text-xs text-muted-foreground">
                {word.strongsNumber}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="tap-target flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:text-text-verse transition-colors"
            aria-label="Close word panel"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Content */}
        <div className="px-5 py-4">
          {loading ? (
            /* ---- Loading state ---- */
            <div className="flex flex-col items-center justify-center py-10 gap-3">
              <Loader2 className="h-6 w-6 animate-spin text-secondary" />
              <p className="text-sm text-muted-foreground">Looking up word…</p>
            </div>
          ) : entry && word?.strongsNumber ? (
            /* ---- Full word study panel ---- */
            <div className="space-y-5">
              {/* Original word — large, centered in its own script */}
              <div className="text-center">
                <p
                  className="font-serif text-3xl lg:text-4xl text-text-verse leading-relaxed"
                  lang="el"
                >
                  {entry.original_word}
                </p>
                {/* Gold accent line */}
                <div className="mx-auto mt-3 h-px w-16 bg-gradient-to-r from-transparent via-secondary to-transparent" />
              </div>

              {/* Transliteration & Pronunciation */}
              <div className="flex flex-wrap gap-x-6 gap-y-2">
                <div>
                  <label className="text-2xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Transliteration
                  </label>
                  <p className="font-mono text-sm text-text-verse">
                    {entry.transliteration}
                  </p>
                </div>
                {entry.pronunciation && (
                  <div>
                    <label className="text-2xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Pronunciation
                    </label>
                    <p className="font-mono text-sm text-text-verse">
                      {entry.pronunciation}
                    </p>
                  </div>
                )}
              </div>

              {/* Part of Speech */}
              {entry.pos && (
                <div>
                  <label className="text-2xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Part of Speech
                  </label>
                  <p className="mt-0.5 inline-block rounded-full border border-border px-2.5 py-0.5 font-sans text-xs text-muted-foreground">
                    {entry.pos}
                  </p>
                </div>
              )}

              {/* Gold accent divider */}
              <div className="h-px bg-gradient-to-r from-transparent via-secondary/50 to-transparent" />

              {/* Definition */}
              <div>
                <label className="text-2xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Definition
                </label>
                <p className="mt-1 text-sm leading-relaxed text-text-verse">
                  {entry.definition}
                </p>
              </div>

              {/* Root word */}
              {entry.root_word && (
                <div>
                  <label className="text-2xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Root Word
                  </label>
                  <p className="mt-0.5 font-serif text-sm text-muted-foreground">
                    {entry.root_word}
                  </p>
                </div>
              )}

              {/* Gold accent divider */}
              <div className="h-px bg-gradient-to-r from-transparent via-secondary/50 to-transparent" />

              {/* "In this verse" contextual note */}
              <div className="rounded-md bg-source-citation px-3 py-2">
                <p className="text-xs text-muted-foreground">
                  In this verse, <strong className="text-text-verse">{word.englishWord.replace(/[.,;:!?")'”’\-–—]$/, '')}</strong>{' '}
                  translates the Greek word{' '}
                  <strong className="text-text-verse">{entry.transliteration}</strong>{' '}
                  (<span className="font-mono text-xs">{entry.strongs_number}</span>).
                </p>
              </div>

              {/* Action: Investigate Word */}
              <a
                href={`/study/word/${entry.strongs_number}`}
                className="tap-target inline-flex w-full items-center justify-center gap-2 rounded-md border border-secondary/40 bg-surface-alt px-4 py-3 font-sans text-sm font-medium text-text-heading transition-colors hover:border-secondary hover:bg-highlight"
              >
                <BookOpen className="h-4 w-4" strokeWidth={1.5} />
                Investigate Word →
              </a>
            </div>
          ) : word ? (
            /* ---- Word without Strong's data ---- */
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="mb-3 rounded-full bg-surface-alt p-3">
                <BookOpen className="h-5 w-5 text-muted-foreground" strokeWidth={1.5} />
              </div>
              <p className="text-sm text-muted-foreground">
                No word study data available for this word.
              </p>
              <p className="mt-1 text-xs text-muted-foreground/70">
                Only key Greek words in John 1:1–18 have Strong&apos;s data in this demo.
              </p>
            </div>
          ) : (
            /* ---- Empty (panel should not be open without a word, but handle gracefully) ---- */
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <p className="text-sm text-muted-foreground">
                Tap a word in the Scripture text to study its original meaning.
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
