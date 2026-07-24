// ============================================================================
// Search Utilities — client-side search over seed Bible data.
// Searches verses (KJV John 1-5), Strong's entries, and passage studies.
// ============================================================================

import { VERSES, BOOKS, type VerseData } from './data';
import { STRONGS_ENTRIES, type StrongsDataEntry } from './strongs-data';
import { PASSAGE_STUDIES, type PassageStudyData } from './passage-study-data';
import { formatReference } from './utils';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type SearchFilter = 'all' | 'verses' | 'words' | 'passages';

export interface SearchFilters {
  testament?: 'OT' | 'NT' | null;
  category?: SearchFilter;
}

/** A span in the result text that matched the query */
export interface MatchRange {
  start: number;
  end: number;
}

/** A single verse search result */
export interface VerseSearchResult {
  type: 'verse';
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  text: string;
  /** Character ranges in `text` that matched */
  matchRanges: MatchRange[];
}

/** A single Strong's entry search result */
export interface StrongsSearchResult {
  type: 'word';
  entry: StrongsDataEntry;
  matchRanges: MatchRange[];
  /** Which field matched (used for snippet context) */
  matchedIn: 'definition' | 'original_word' | 'transliteration';
}

/** A single passage study search result */
export interface PassageSearchResult {
  type: 'passage';
  data: PassageStudyData;
  matchRanges: MatchRange[];
}

export type SearchResult = VerseSearchResult | StrongsSearchResult | PassageSearchResult;

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/**
 * Find all case-insensitive matches of `query` in `text`.
 * Returns array of { start, end } character ranges.
 */
function findMatchRanges(text: string, query: string): MatchRange[] {
  const ranges: MatchRange[] = [];
  const lowerText = text.toLowerCase();
  const lowerQuery = query.toLowerCase();
  let startIndex = 0;

  while (startIndex < lowerText.length) {
    const foundIndex = lowerText.indexOf(lowerQuery, startIndex);
    if (foundIndex === -1) break;
    ranges.push({ start: foundIndex, end: foundIndex + lowerQuery.length });
    startIndex = foundIndex + 1;
  }

  return ranges;
}

/**
 * Normalise a string for matching: lowercase, collapse whitespace.
 */
function norm(s: string): string {
  return s.toLowerCase().replace(/\s+/g, ' ').trim();
}

// ---------------------------------------------------------------------------
// Public search functions
// ---------------------------------------------------------------------------

/**
 * Search KJV seed verses for the given query.
 * Matches verse text (case-insensitive). Respects testament filter.
 */
export function searchVerses(
  query: string,
  filters?: SearchFilters
): VerseSearchResult[] {
  if (!query || query.trim().length === 0) return [];

  const results: VerseSearchResult[] = [];
  const q = norm(query);

  for (const [bookId, chapters] of Object.entries(VERSES)) {
    const bookMeta = BOOKS.find((b) => b.id === bookId);
    if (!bookMeta) continue;

    // Apply testament filter
    if (filters?.testament && bookMeta.testament !== filters.testament) {
      continue;
    }

    for (const [chapterStr, verses] of Object.entries(chapters)) {
      const chapter = Number(chapterStr);
      for (const verseData of verses) {
        const lowerText = verseData.text.toLowerCase();
        if (!lowerText.includes(q)) continue;

        const matchRanges = findMatchRanges(verseData.text, query);
        results.push({
          type: 'verse',
          bookId,
          bookName: bookMeta.name,
          chapter,
          verse: verseData.verse,
          text: verseData.text,
          matchRanges,
        });
      }
    }
  }

  return results;
}

/**
 * Search Strong's Concordance entries.
 * Matches against definition text, original word, and transliteration.
 */
export function searchStrongs(query: string): StrongsSearchResult[] {
  if (!query || query.trim().length === 0) return [];

  const results: StrongsSearchResult[] = [];
  const q = norm(query);

  for (const entry of Object.values(STRONGS_ENTRIES)) {
    const def = norm(entry.definition);
    const orig = norm(entry.original_word);
    const translit = norm(entry.transliteration);

    if (def.includes(q)) {
      results.push({
        type: 'word',
        entry,
        matchRanges: findMatchRanges(entry.definition, query),
        matchedIn: 'definition',
      });
    } else if (orig.includes(q)) {
      results.push({
        type: 'word',
        entry,
        matchRanges: findMatchRanges(entry.original_word, query),
        matchedIn: 'original_word',
      });
    } else if (translit.includes(q)) {
      results.push({
        type: 'word',
        entry,
        matchRanges: findMatchRanges(entry.transliteration, query),
        matchedIn: 'transliteration',
      });
    }
  }

  return results;
}

/**
 * Search passage study content.
 * Matches against passage context, themes list, and reflection questions.
 */
export function searchPassages(query: string): PassageSearchResult[] {
  if (!query || query.trim().length === 0) return [];

  const results: PassageSearchResult[] = [];
  const q = norm(query);
  const seen = new Set<string>(); // dedupe: "bookId:chapter"

  for (const [, chapters] of Object.entries(PASSAGE_STUDIES)) {
    for (const [, study] of Object.entries(chapters)) {
      const key = `${study.bookId}:${study.chapter}`;
      if (seen.has(key)) continue;

      // Build a searchable combined text
      const searchableParts: string[] = [
        study.context,
        ...study.themes,
        ...study.reflection,
      ];
      const combined = searchableParts.join(' ');

      if (!norm(combined).includes(q)) continue;

      seen.add(key);
      results.push({
        type: 'passage',
        data: study,
        matchRanges: findMatchRanges(combined, query),
      });
    }
  }

  return results;
}

/**
 * Main search entry point.
 * Runs all search functions and returns grouped results.
 * Category filter narrows which searches run.
 */
export function searchAll(
  query: string,
  filters?: SearchFilters
): {
  verses: VerseSearchResult[];
  words: StrongsSearchResult[];
  passages: PassageSearchResult[];
} {
  const category = filters?.category ?? 'all';

  const verses = category === 'all' || category === 'verses'
    ? searchVerses(query, filters)
    : [];

  const words = category === 'all' || category === 'words'
    ? searchStrongs(query)
    : [];

  const passages = category === 'all' || category === 'passages'
    ? searchPassages(query)
    : [];

  return { verses, words, passages };
}

/**
 * Extract a preview snippet from text around the first match,
 * with matched term wrapped for highlights.
 * Returns an array of segments: { text, highlight: boolean }
 */
export interface HighlightSegment {
  text: string;
  highlight: boolean;
}

/**
 * Build highlighted preview text from a verse result.
 * Shows up to ~120 chars surrounding the first match.
 */
export function buildVersePreview(
  text: string,
  matchRanges: MatchRange[],
  maxLen: number = 120
): HighlightSegment[] {
  if (matchRanges.length === 0) {
    // Fallback: return beginning of text
    return [{ text: text.slice(0, maxLen), highlight: false }];
  }

  const firstMatch = matchRanges[0];

  // Find context window around the first match
  let snippetStart = Math.max(0, firstMatch.start - 60);
  let snippetEnd = Math.min(text.length, firstMatch.end + 60);

  // Adjust to word boundaries
  while (snippetStart > 0 && text[snippetStart] !== ' ') snippetStart--;
  while (snippetEnd < text.length && text[snippetEnd] !== ' ') snippetEnd++;

  const snippet = text.slice(snippetStart, snippetEnd);

  // Build highlight segments within the snippet
  const segments: HighlightSegment[] = [];
  // Shift match ranges to snippet coordinates
  const snippetMatches = matchRanges
    .map((r) => ({
      start: r.start - snippetStart,
      end: r.end - snippetStart,
    }))
    .filter((r) => r.start >= 0 && r.end <= snippet.length);

  // Build segments by walking through the snippet
  let pos = 0;
  const sorted = [...snippetMatches].sort((a, b) => a.start - b.start);

  for (const match of sorted) {
    if (match.start > pos) {
      segments.push({ text: snippet.slice(pos, match.start), highlight: false });
    }
    if (match.end > pos) {
      segments.push({ text: snippet.slice(Math.max(pos, match.start), match.end), highlight: true });
      pos = match.end;
    }
  }

  if (pos < snippet.length) {
    segments.push({ text: snippet.slice(pos), highlight: false });
  }

  // Prefix/suffix indicators
  if (snippetStart > 0) {
    segments.unshift({ text: '…', highlight: false });
  }
  if (snippetEnd < text.length) {
    segments.push({ text: '…', highlight: false });
  }

  return segments;
}

/**
 * Format a verse search result as a human-readable reference.
 */
export function formatVerseRef(result: VerseSearchResult): string {
  return formatReference(result.bookId, result.chapter, result.verse);
}

/**
 * Total result count across all categories.
 */
export function totalResults(results: {
  verses: VerseSearchResult[];
  words: StrongsSearchResult[];
  passages: PassageSearchResult[];
}): number {
  return results.verses.length + results.words.length + results.passages.length;
}

/**
 * Check if a search query yields no results.
 */
export function hasNoResults(results: {
  verses: VerseSearchResult[];
  words: StrongsSearchResult[];
  passages: PassageSearchResult[];
}): boolean {
  return totalResults(results) === 0;
}
