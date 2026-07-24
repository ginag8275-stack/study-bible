import { describe, it, expect } from 'vitest';
import {
  getChapterVerses,
  getNextChapter,
  getPrevChapter,
  formatReference,
  hasChapterData,
  getBookById,
  getChapterCount,
} from '@/lib/bible/utils';

// ---------------------------------------------------------------------------
// getChapterVerses
// ---------------------------------------------------------------------------
describe('getChapterVerses', () => {
  it('returns all 51 verses for John 1', () => {
    const verses = getChapterVerses('John', 1);
    expect(verses).toHaveLength(51);
    expect(verses[0].verse).toBe(1);
    expect(verses[0].text).toContain('In the beginning');
    expect(verses[50].verse).toBe(51);
  });

  it('returns 25 verses for John 2', () => {
    const verses = getChapterVerses('John', 2);
    expect(verses).toHaveLength(25);
  });

  it('returns 36 verses for John 3', () => {
    const verses = getChapterVerses('John', 3);
    expect(verses).toHaveLength(36);
  });

  it('returns 54 verses for John 4', () => {
    const verses = getChapterVerses('John', 4);
    expect(verses).toHaveLength(54);
  });

  it('returns 47 verses for John 5', () => {
    const verses = getChapterVerses('John', 5);
    expect(verses).toHaveLength(47);
  });

  it('returns empty array for nonexistent book', () => {
    const verses = getChapterVerses('NonExistent', 1);
    expect(verses).toEqual([]);
  });

  it('returns empty array for nonexistent chapter', () => {
    // John has 21 chapters total; only 1–5 have seed data
    const verses = getChapterVerses('John', 99);
    expect(verses).toEqual([]);
  });

  it('returns verses sorted by verse number', () => {
    const verses = getChapterVerses('John', 1);
    for (let i = 1; i < verses.length; i++) {
      expect(verses[i].verse).toBeGreaterThan(verses[i - 1].verse);
    }
  });
});

// ---------------------------------------------------------------------------
// getNextChapter
// ---------------------------------------------------------------------------
describe('getNextChapter', () => {
  it('returns next chapter within the same book', () => {
    const result = getNextChapter('John', 1);
    expect(result).toEqual({ bookId: 'John', chapter: 2 });
  });

  it('wraps to next book when at last chapter', () => {
    // John has 21 chapters; after John 21 comes Acts 1
    const result = getNextChapter('John', 21);
    expect(result).toEqual({ bookId: 'Acts', chapter: 1 });
  });

  it('returns null at end of Bible', () => {
    // Revelation has 22 chapters; nothing after Rev 22
    const result = getNextChapter('Revelation', 22);
    expect(result).toBeNull();
  });

  it('returns null for nonexistent book', () => {
    const result = getNextChapter('FakeBook', 1);
    expect(result).toBeNull();
  });

  it('returns next chapter for mid-book navigation', () => {
    const result = getNextChapter('John', 5);
    expect(result).toEqual({ bookId: 'John', chapter: 6 });
  });
});

// ---------------------------------------------------------------------------
// getPrevChapter
// ---------------------------------------------------------------------------
describe('getPrevChapter', () => {
  it('returns previous chapter within the same book', () => {
    const result = getPrevChapter('John', 3);
    expect(result).toEqual({ bookId: 'John', chapter: 2 });
  });

  it('returns null at Genesis 1', () => {
    const result = getPrevChapter('Genesis', 1);
    expect(result).toBeNull();
  });

  it('wraps to previous book when at chapter 1', () => {
    // Acts 1 → John 21 (last chapter of John)
    const result = getPrevChapter('Acts', 1);
    expect(result).toEqual({ bookId: 'John', chapter: 21 });
  });

  it('returns null for first book in canon with chapter 1', () => {
    const result = getPrevChapter('Genesis', 1);
    expect(result).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// formatReference
// ---------------------------------------------------------------------------
describe('formatReference', () => {
  it('formats book + chapter + verse', () => {
    expect(formatReference('John', 1, 1)).toBe('John 1:1');
  });

  it('formats book + chapter only (no verse)', () => {
    expect(formatReference('John', 3)).toBe('John 3');
  });

  it('falls back to bookId when book not in BOOKS', () => {
    expect(formatReference('UnknownBook', 1, 1)).toBe('UnknownBook 1:1');
  });

  it('handles multi-word book names', () => {
    expect(formatReference('1 Corinthians', 13, 4)).toBe('1 Corinthians 13:4');
  });

  it('formats Old Testament reference', () => {
    expect(formatReference('Genesis', 1, 1)).toBe('Genesis 1:1');
  });

  it('formats with verse 0 (Psalm superscriptions)', () => {
    expect(formatReference('Psalms', 3, 0)).toBe('Psalms 3:0');
  });
});

// ---------------------------------------------------------------------------
// hasChapterData
// ---------------------------------------------------------------------------
describe('hasChapterData', () => {
  it('returns true for John 1 (has seed data)', () => {
    expect(hasChapterData('John', 1)).toBe(true);
  });

  it('returns true for John 5 (has seed data)', () => {
    expect(hasChapterData('John', 5)).toBe(true);
  });

  it('returns false for John 6 (no seed data)', () => {
    expect(hasChapterData('John', 6)).toBe(false);
  });

  it('returns false for nonexistent book', () => {
    expect(hasChapterData('FakeBook', 1)).toBe(false);
  });

  it('returns false for Genesis 1 (no seed data outside John)', () => {
    expect(hasChapterData('Genesis', 1)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// getBookById
// ---------------------------------------------------------------------------
describe('getBookById', () => {
  it('returns book metadata for valid ID', () => {
    const book = getBookById('John');
    expect(book).toBeDefined();
    expect(book!.name).toBe('John');
    expect(book!.testament).toBe('NT');
    expect(book!.chapters_count).toBe(21);
  });

  it('returns undefined for invalid ID', () => {
    expect(getBookById('FakeBook')).toBeUndefined();
  });

  it('returns correct book for Genesis', () => {
    const book = getBookById('Genesis');
    expect(book).toBeDefined();
    expect(book!.testament).toBe('OT');
  });
});

// ---------------------------------------------------------------------------
// getChapterCount
// ---------------------------------------------------------------------------
describe('getChapterCount', () => {
  it('returns 21 for John', () => {
    expect(getChapterCount('John')).toBe(21);
  });

  it('returns 50 for Genesis', () => {
    expect(getChapterCount('Genesis')).toBe(50);
  });

  it('returns 150 for Psalms', () => {
    expect(getChapterCount('Psalms')).toBe(150);
  });

  it('returns 0 for nonexistent book', () => {
    expect(getChapterCount('FakeBook')).toBe(0);
  });
});
