'use client';

import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X, BookOpen, Hash, Map, BookText } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import {
  searchAll,
  buildVersePreview,
  formatVerseRef,
  totalResults,
  hasNoResults,
  type SearchFilter,
  type SearchFilters,
  type VerseSearchResult,
  type StrongsSearchResult,
  type PassageSearchResult,
} from '@/lib/bible/searchUtils';

// ============================================================================
// Constants
// ============================================================================

const DEBOUNCE_MS = 300;

const FILTER_CHIPS: { value: SearchFilter; label: string; icon: React.ReactNode }[] = [
  { value: 'all', label: 'All', icon: <Search className="h-3.5 w-3.5" strokeWidth={2} /> },
  { value: 'verses', label: 'Verses', icon: <BookOpen className="h-3.5 w-3.5" strokeWidth={2} /> },
  { value: 'words', label: 'Words', icon: <Hash className="h-3.5 w-3.5" strokeWidth={2} /> },
  { value: 'passages', label: 'Passages', icon: <Map className="h-3.5 w-3.5" strokeWidth={2} /> },
];

// ============================================================================
// Search Page
// ============================================================================

export default function SearchPage() {
  const router = useRouter();

  // ---- State ----
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<SearchFilter>('all');
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ---- Debounced search trigger ----
  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (query.trim().length === 0) {
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    debounceRef.current = setTimeout(() => {
      setIsSearching(false);
      setHasSearched(true);
    }, DEBOUNCE_MS);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [query]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  // ---- Filters ----
  const filters = useMemo<SearchFilters>(
    () => ({
      category: activeFilter,
    }),
    [activeFilter]
  );

  // ---- Search execution (debounced) ----
  const results = useMemo(() => {
    if (query.trim().length === 0 || isSearching) {
      return { verses: [], words: [], passages: [] };
    }
    return searchAll(query, filters);
  }, [query, filters, isSearching]);

  // ---- Derived ----
  const isEmpty = query.trim().length === 0;
  const noResults = hasSearched && !isEmpty && !isSearching && hasNoResults(results);
  const showResults = hasSearched && !isEmpty && !isSearching && !hasNoResults(results);
  const resultCount = totalResults(results);

  // ---- Handlers ----
  const handleClear = useCallback(() => {
    setQuery('');
    setHasSearched(false);
    inputRef.current?.focus();
  }, []);

  const handleFilterChange = useCallback((filter: SearchFilter) => {
    setActiveFilter(filter);
  }, []);

  const handleVerseTap = useCallback(
    (result: VerseSearchResult) => {
      // Store reading position so the reader picks it up
      try {
        localStorage.setItem(
          'sssb-reading-position',
          JSON.stringify({
            bookId: result.bookId,
            chapter: result.chapter,
            verse: result.verse,
          })
        );
      } catch {
        // silently fail
      }
      router.push('/');
    },
    [router]
  );

  const handleWordTap = useCallback(
    (result: StrongsSearchResult) => {
      router.push(`/study/word/${result.entry.strongs_number}`);
    },
    [router]
  );

  const handlePassageTap = useCallback(
    (result: PassageSearchResult) => {
      router.push(`/study/passage/${result.data.bookId}/${result.data.chapter}`);
    },
    [router]
  );

  // ---- Render helpers ----

  /** Renders text with highlighted segments */
  function renderHighlighted(
    segments: ReturnType<typeof buildVersePreview>
  ): React.ReactNode {
    return segments.map((seg, i) =>
      seg.highlight ? (
        <mark key={i} className="rounded-sm bg-highlight px-0.5 text-inherit">
          {seg.text}
        </mark>
      ) : (
        <span key={i}>{seg.text}</span>
      )
    );
  }

  /** Snippet from Strong's definition with query highlighted */
  function renderStrongsSnippet(result: StrongsSearchResult): React.ReactNode {
    const text =
      result.matchedIn === 'definition'
        ? result.entry.definition
        : result.matchedIn === 'original_word'
          ? result.entry.original_word
          : result.entry.transliteration;

    // Build highlight segments
    const lowerText = text.toLowerCase();
    const lowerQuery = query.toLowerCase();
    const segments: { text: string; highlight: boolean }[] = [];
    let pos = 0;

    while (pos < text.length) {
      const idx = lowerText.indexOf(lowerQuery, pos);
      if (idx === -1) {
        segments.push({ text: text.slice(pos), highlight: false });
        break;
      }
      if (idx > pos) {
        segments.push({ text: text.slice(pos, idx), highlight: false });
      }
      segments.push({
        text: text.slice(idx, idx + query.length),
        highlight: true,
      });
      pos = idx + query.length;
    }

    // Truncate for display
    const maxLen = 120;
    let totalLen = 0;
    const truncated: typeof segments = [];
    for (const seg of segments) {
      totalLen += seg.text.length;
      if (totalLen > maxLen + 30) {
        truncated.push({
          text: seg.text.slice(0, Math.max(0, maxLen - totalLen + seg.text.length)) + '…',
          highlight: seg.highlight,
        });
        break;
      }
      truncated.push(seg);
    }

    return truncated.map((seg, i) =>
      seg.highlight ? (
        <mark key={i} className="rounded-sm bg-highlight px-0.5 text-inherit">
          {seg.text}
        </mark>
      ) : (
        <span key={i}>{seg.text}</span>
      )
    );
  }

  // ==========================================================================
  // Render
  // ==========================================================================

  return (
    <div className="flex min-h-0 flex-col">
      {/* ---- Search bar (sticky) ---- */}
      <div className="sticky top-0 z-10 -mx-4 -mt-6 mb-2 border-b border-border bg-background px-4 pb-3 pt-6 sm:-mx-6 sm:px-6">
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground"
            strokeWidth={1.5}
          />
          <input
            ref={inputRef}
            type="text"
            inputMode="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Scripture…"
            className="w-full rounded-lg border border-border bg-surface py-3 pl-10 pr-10 text-text-verse placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-border-focus"
            maxLength={200}
            autoFocus
            aria-label="Search Scripture"
          />
          {query.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-surface-alt hover:text-text-verse"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" strokeWidth={2} />
            </button>
          )}
        </div>

        {/* ---- Filter chips ---- */}
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-none">
          {FILTER_CHIPS.map((chip) => (
            <button
              key={chip.value}
              type="button"
              onClick={() => handleFilterChange(chip.value)}
              className={cn(
                'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors',
                activeFilter === chip.value
                  ? 'border-secondary/50 bg-secondary/10 text-secondary'
                  : 'border-border bg-surface text-muted-foreground hover:text-text-verse hover:border-border-focus'
              )}
              aria-pressed={activeFilter === chip.value}
            >
              {chip.icon}
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {/* ---- Content area ---- */}
      <div className="flex-1 pb-8">
        {/* Empty state */}
        {isEmpty && (
          <div className="flex flex-col items-center justify-center py-16 text-center sm:py-20">
            <div className="mb-4 rounded-full bg-surface-alt p-6">
              <BookText className="h-12 w-12 text-muted-foreground" strokeWidth={1} />
            </div>
            <h2 className="mb-2 font-serif text-xl font-semibold text-text-heading">
              Search Scripture
            </h2>
            <p className="max-w-sm text-sm text-muted-foreground">
              Search verses, Strong&apos;s Concordance entries, and passage studies.
              Type a word, phrase, or name above to begin.
            </p>
          </div>
        )}

        {/* Searching indicator */}
        {isSearching && !isEmpty && (
          <div className="flex items-center justify-center py-12">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-secondary border-t-transparent" />
            <span className="ml-3 text-sm text-muted-foreground">Searching…</span>
          </div>
        )}

        {/* No results */}
        {noResults && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-4 rounded-full bg-surface-alt p-6">
              <Search className="h-12 w-12 text-muted-foreground" strokeWidth={1} />
            </div>
            <h2 className="mb-2 font-serif text-xl font-semibold text-text-heading">
              No results found
            </h2>
            <p className="max-w-sm text-sm text-muted-foreground">
              No results for{' '}
              <span className="font-medium text-text-verse">
                &ldquo;{query}&rdquo;
              </span>
              . Try a different word or phrase.
            </p>
          </div>
        )}

        {/* Results */}
        {showResults && (
          <div className="space-y-6">
            {/* Result count */}
            <p className="text-sm text-muted-foreground">
              {resultCount} {resultCount === 1 ? 'result' : 'results'} for{' '}
              <span className="font-medium text-text-verse">&ldquo;{query}&rdquo;</span>
            </p>

            {/* ---- Verses ---- */}
            {results.verses.length > 0 && (
              <section>
                <h3 className="mb-3 flex items-center gap-2 font-sans text-xs font-semibold uppercase tracking-wider text-secondary">
                  <BookOpen className="h-3.5 w-3.5" strokeWidth={2} />
                  Verses ({results.verses.length})
                </h3>
                <ul className="space-y-2">
                  {results.verses.map((result, idx) => (
                    <li key={`v-${result.bookId}-${result.chapter}-${result.verse}-${idx}`}>
                      <button
                        type="button"
                        onClick={() => handleVerseTap(result)}
                        className="w-full rounded-lg border border-border bg-surface p-3 text-left transition-colors hover:border-border-focus hover:bg-surface-alt active:scale-[0.99]"
                      >
                        {/* Reference */}
                        <p className="mb-1 font-mono text-xs font-semibold text-secondary">
                          {formatVerseRef(result)}
                        </p>
                        {/* Preview text */}
                        <p className="text-sm leading-relaxed text-text-verse">
                          {renderHighlighted(buildVersePreview(result.text, result.matchRanges))}
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* ---- Words ---- */}
            {results.words.length > 0 && (
              <section>
                <h3 className="mb-3 flex items-center gap-2 font-sans text-xs font-semibold uppercase tracking-wider text-secondary">
                  <Hash className="h-3.5 w-3.5" strokeWidth={2} />
                  Words ({results.words.length})
                </h3>
                <ul className="space-y-2">
                  {results.words.map((result, idx) => (
                    <li key={`w-${result.entry.strongs_number}-${idx}`}>
                      <button
                        type="button"
                        onClick={() => handleWordTap(result)}
                        className="w-full rounded-lg border border-border bg-surface p-3 text-left transition-colors hover:border-border-focus hover:bg-surface-alt active:scale-[0.99]"
                      >
                        <div className="flex items-center gap-2">
                          {/* Strong's badge */}
                          <span className="shrink-0 rounded-full border border-secondary/40 bg-secondary/10 px-2 py-0.5 font-mono text-xs font-semibold text-secondary">
                            {result.entry.strongs_number}
                          </span>
                          {/* Original word */}
                          <span
                            className="font-serif text-lg leading-tight tracking-wide text-text-heading"
                            lang={
                              result.entry.language === 'Greek' ? 'el' : 'he'
                            }
                          >
                            {result.entry.original_word}
                          </span>
                          {/* Transliteration */}
                          <span className="font-mono text-xs text-muted-foreground">
                            {result.entry.transliteration}
                          </span>
                        </div>
                        {/* Definition snippet */}
                        {result.matchedIn === 'definition' && (
                          <p className="mt-1.5 text-sm leading-relaxed text-text-verse">
                            {renderStrongsSnippet(result)}
                          </p>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* ---- Passages ---- */}
            {results.passages.length > 0 && (
              <section>
                <h3 className="mb-3 flex items-center gap-2 font-sans text-xs font-semibold uppercase tracking-wider text-secondary">
                  <Map className="h-3.5 w-3.5" strokeWidth={2} />
                  Passages ({results.passages.length})
                </h3>
                <ul className="space-y-2">
                  {results.passages.map((result, idx) => (
                    <li
                      key={`p-${result.data.bookId}-${result.data.chapter}-${idx}`}
                    >
                      <button
                        type="button"
                        onClick={() => handlePassageTap(result)}
                        className="w-full rounded-lg border border-border bg-surface p-3 text-left transition-colors hover:border-border-focus hover:bg-surface-alt active:scale-[0.99]"
                      >
                        {/* Passage reference */}
                        <p className="mb-1 font-mono text-xs font-semibold text-secondary">
                          {result.data.bookId} {result.data.chapter}
                        </p>
                        {/* Themes as chips */}
                        <div className="mb-1.5 flex flex-wrap gap-1">
                          {result.data.themes.slice(0, 3).map((theme) => (
                            <span
                              key={theme}
                              className="rounded-full bg-muted px-2 py-0.5 text-2xs font-medium text-muted-foreground"
                            >
                              {theme}
                            </span>
                          ))}
                          {result.data.themes.length > 3 && (
                            <span className="text-2xs text-muted-foreground">
                              +{result.data.themes.length - 3} more
                            </span>
                          )}
                        </div>
                        {/* Context snippet */}
                        <p className="text-sm leading-relaxed text-text-verse line-clamp-2">
                          {result.data.context}
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
