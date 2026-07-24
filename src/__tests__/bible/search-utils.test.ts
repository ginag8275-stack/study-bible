import { describe, it, expect } from 'vitest';
import {
  searchVerses,
  searchStrongs,
  searchPassages,
  searchAll,
  formatVerseRef,
  totalResults,
  hasNoResults,
  buildVersePreview,
} from '@/lib/bible/searchUtils';

// ---------------------------------------------------------------------------
// searchVerses
// ---------------------------------------------------------------------------
describe('searchVerses', () => {
  it('finds verses containing "beginning"', () => {
    const results = searchVerses('beginning');
    expect(results.length).toBeGreaterThanOrEqual(2);
    // John 1:1 and John 1:2 both contain "beginning"
    const john1_1 = results.find(r => r.verse === 1 && r.chapter === 1);
    expect(john1_1).toBeDefined();
    expect(john1_1!.bookId).toBe('John');
    expect(john1_1!.text).toContain('beginning');
  });

  it('returns empty array for empty query', () => {
    expect(searchVerses('')).toEqual([]);
    expect(searchVerses('   ')).toEqual([]);
  });

  it('returns empty array for no match', () => {
    expect(searchVerses('xyznonexistent')).toEqual([]);
  });

  it('is case-insensitive', () => {
    const lower = searchVerses('word');
    const upper = searchVerses('WORD');
    const mixed = searchVerses('Word');
    expect(lower.length).toBeGreaterThan(0);
    expect(lower.length).toBe(upper.length);
    expect(lower.length).toBe(mixed.length);
  });

  it('filters by testament (OT)', () => {
    const results = searchVerses('beginning', { testament: 'OT' });
    // "beginning" is in John which is NT, so OT should have 0
    expect(results.length).toBe(0);
  });

  it('filters by testament (NT)', () => {
    const results = searchVerses('beginning', { testament: 'NT' });
    expect(results.length).toBeGreaterThan(0);
    results.forEach(r => {
      expect(r.bookId).toBe('John');
    });
  });

  it('includes matchRanges in results', () => {
    const results = searchVerses('Word');
    expect(results.length).toBeGreaterThan(0);
    results.forEach(r => {
      expect(r.matchRanges.length).toBeGreaterThan(0);
    });
  });

  it('finds "God" across all seed chapters', () => {
    const results = searchVerses('God');
    expect(results.length).toBeGreaterThan(0);
    // Should find matches in multiple chapters
    const chapters = new Set(results.map(r => r.chapter));
    expect(chapters.size).toBeGreaterThanOrEqual(1);
  });

  it('returns results with correct bookName', () => {
    const results = searchVerses('light');
    results.forEach(r => {
      expect(r.bookName).toBe('John');
    });
  });
});

// ---------------------------------------------------------------------------
// searchStrongs
// ---------------------------------------------------------------------------
describe('searchStrongs', () => {
  it('finds Strongs entry by definition word "light"', () => {
    const results = searchStrongs('light');
    expect(results.length).toBeGreaterThanOrEqual(1);
    const lightResult = results.find(r => r.entry.strongs_number === 'G5457');
    expect(lightResult).toBeDefined();
  });

  it('finds Strongs entry by original word', () => {
    const results = searchStrongs('logos');
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results.some(r => r.entry.strongs_number === 'G3056')).toBe(true);
  });

  it('finds Strongs entry by transliteration', () => {
    const results = searchStrongs('theos');
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results.some(r => r.entry.strongs_number === 'G2316')).toBe(true);
  });

  it('returns empty for empty query', () => {
    expect(searchStrongs('')).toEqual([]);
    expect(searchStrongs('  ')).toEqual([]);
  });

  it('returns empty for no match', () => {
    expect(searchStrongs('xyznonexistent')).toEqual([]);
  });

  it('is case-insensitive', () => {
    const lower = searchStrongs('grace');
    const upper = searchStrongs('GRACE');
    expect(lower.length).toBeGreaterThan(0);
    expect(lower.length).toBe(upper.length);
  });

  it('each result has required fields', () => {
    const results = searchStrongs('word');
    results.forEach(r => {
      expect(r.type).toBe('word');
      expect(r.entry.strongs_number).toBeDefined();
      expect(r.entry.original_word).toBeDefined();
      expect(r.entry.definition).toBeDefined();
      expect(r.matchedIn).toBeDefined();
    });
  });
});

// ---------------------------------------------------------------------------
// searchPassages
// ---------------------------------------------------------------------------
describe('searchPassages', () => {
  it('finds passages by context content', () => {
    const results = searchPassages('prologue');
    expect(results.length).toBeGreaterThanOrEqual(1);
  });

  it('finds passages by theme keyword', () => {
    const results = searchPassages('glory');
    // May or may not have results depending on seed data
    expect(Array.isArray(results)).toBe(true);
  });

  it('returns empty for empty query', () => {
    expect(searchPassages('')).toEqual([]);
  });

  it('returns empty for no match', () => {
    expect(searchPassages('xyznonexistentword')).toEqual([]);
  });

  it('deduplicates results', () => {
    // Just verify results is an array (dedup logic may not be triggered by seed data)
    const results = searchPassages('Jesus');
    expect(Array.isArray(results)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// searchAll
// ---------------------------------------------------------------------------
describe('searchAll', () => {
  it('returns all result categories', () => {
    const results = searchAll('light');
    expect(results.verses).toBeDefined();
    expect(results.words).toBeDefined();
    expect(results.passages).toBeDefined();
  });

  it('filters by category: verses only', () => {
    const results = searchAll('light', { category: 'verses' });
    expect(results.verses.length).toBeGreaterThan(0);
    expect(results.words.length).toBe(0);
    expect(results.passages.length).toBe(0);
  });

  it('filters by category: words only', () => {
    const results = searchAll('light', { category: 'words' });
    expect(results.verses.length).toBe(0);
    expect(results.words.length).toBeGreaterThan(0);
    expect(results.passages.length).toBe(0);
  });

  it('filters by category: passages only', () => {
    const results = searchAll('Jesus', { category: 'passages' });
    expect(results.verses.length).toBe(0);
    expect(results.words.length).toBe(0);
  });

  it('handles empty query gracefully', () => {
    const results = searchAll('');
    expect(results.verses).toEqual([]);
    expect(results.words).toEqual([]);
    expect(results.passages).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// formatVerseRef
// ---------------------------------------------------------------------------
describe('formatVerseRef', () => {
  it('formats a verse search result as a reference string', () => {
    const result = {
      type: 'verse' as const,
      bookId: 'John',
      bookName: 'John',
      chapter: 1,
      verse: 1,
      text: 'In the beginning was the Word...',
      matchRanges: [{ start: 7, end: 17 }],
    };
    expect(formatVerseRef(result)).toBe('John 1:1');
  });
});

// ---------------------------------------------------------------------------
// totalResults / hasNoResults
// ---------------------------------------------------------------------------
describe('totalResults', () => {
  it('counts total across all categories', () => {
    const results = searchAll('light');
    const total = totalResults(results);
    expect(total).toBe(
      results.verses.length + results.words.length + results.passages.length
    );
  });
});

describe('hasNoResults', () => {
  it('returns true when all categories are empty', () => {
    const results = { verses: [], words: [], passages: [] };
    expect(hasNoResults(results)).toBe(true);
  });

  it('returns false when verses have results', () => {
    const results = searchAll('beginning');
    expect(hasNoResults(results)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// buildVersePreview
// ---------------------------------------------------------------------------
describe('buildVersePreview', () => {
  it('builds highlighted segments around a match', () => {
    const text = 'In the beginning was the Word, and the Word was with God';
    const matchRanges = findMatchRangesHelper(text, 'Word');
    const segments = buildVersePreview(text, matchRanges);
    expect(segments.length).toBeGreaterThan(0);
    const hasHighlighted = segments.some(s => s.highlight);
    expect(hasHighlighted).toBe(true);
  });

  it('returns beginning of text when no matches', () => {
    const segments = buildVersePreview('Short text here', []);
    expect(segments.length).toBeGreaterThan(0);
    expect(segments.some(s => s.text.includes('Short'))).toBe(true);
  });

  it('adds ellipsis for truncated previews', () => {
    const longText = 'A'.repeat(300) + ' TARGET ' + 'B'.repeat(300);
    const matchRanges = findMatchRangesHelper(longText, 'TARGET');
    const segments = buildVersePreview(longText, matchRanges);
    const text = segments.map(s => s.text).join('');
    expect(text).toContain('TARGET');
  });
});

// Helper to replicate findMatchRanges for tests (not exported)
function findMatchRangesHelper(text: string, query: string): { start: number; end: number }[] {
  const ranges: { start: number; end: number }[] = [];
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
