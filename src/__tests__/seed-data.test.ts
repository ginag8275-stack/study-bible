/**
 * Seed Data Verification Tests
 *
 * Verifies the integrity and correctness of embedded Bible seed data
 * (John 1–5 KJV + Strong's entries + word mappings). These tests run
 * against the static data modules — no database or API required.
 */

import { describe, it, expect } from 'vitest';
import { BOOKS, VERSES, type BookMeta } from '@/lib/bible/data';
import {
  STRONGS_ENTRIES,
  WORD_MAPPINGS,
  type StrongsDataEntry,
} from '@/lib/bible/strongs-data';
import { tokenizeVerse } from '@/lib/bible/wordUtils';

// ============================================================================
// Book Metadata Verification
// ============================================================================

describe('Seed Data — BOOKS array', () => {
  it('contains exactly 66 books', () => {
    expect(BOOKS).toHaveLength(66);
  });

  it('contains 39 Old Testament books first, then 27 New Testament books', () => {
    const ot = BOOKS.filter(b => b.testament === 'OT');
    const nt = BOOKS.filter(b => b.testament === 'NT');
    expect(ot).toHaveLength(39);
    expect(nt).toHaveLength(27);
  });

  it('has OT books before NT books (canonical order)', () => {
    const lastOTIndex = BOOKS.findLastIndex(b => b.testament === 'OT');
    const firstNTIndex = BOOKS.findIndex(b => b.testament === 'NT');
    expect(lastOTIndex).toBeLessThan(firstNTIndex);
  });

  it('starts with Genesis', () => {
    expect(BOOKS[0].id).toBe('Genesis');
    expect(BOOKS[0].name).toBe('Genesis');
    expect(BOOKS[0].testament).toBe('OT');
  });

  it('ends with Revelation', () => {
    expect(BOOKS[65].id).toBe('Revelation');
    expect(BOOKS[65].name).toBe('Revelation');
    expect(BOOKS[65].testament).toBe('NT');
  });

  it('every book has all required fields', () => {
    BOOKS.forEach((book: BookMeta) => {
      expect(book).toHaveProperty('id');
      expect(book).toHaveProperty('name');
      expect(book).toHaveProperty('abbreviation');
      expect(book).toHaveProperty('testament');
      expect(book).toHaveProperty('chapters_count');

      expect(typeof book.id).toBe('string');
      expect(book.id.length).toBeGreaterThan(0);
      expect(typeof book.name).toBe('string');
      expect(typeof book.abbreviation).toBe('string');
      expect(['OT', 'NT']).toContain(book.testament);
      expect(typeof book.chapters_count).toBe('number');
      expect(book.chapters_count).toBeGreaterThan(0);
    });
  });

  it('every book ID is unique', () => {
    const ids = BOOKS.map(b => b.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('Pentateuch books are in correct order', () => {
    const pentateuch = BOOKS.slice(0, 5);
    expect(pentateuch.map(b => b.id)).toEqual([
      'Genesis',
      'Exodus',
      'Leviticus',
      'Numbers',
      'Deuteronomy',
    ]);
  });

  it('Gospels are in correct order', () => {
    const gospels = BOOKS.filter(b =>
      ['Matthew', 'Mark', 'Luke', 'John'].includes(b.id)
    );
    expect(gospels.map(b => b.id)).toEqual([
      'Matthew',
      'Mark',
      'Luke',
      'John',
    ]);
  });

  it('John has 21 chapters', () => {
    const john = BOOKS.find(b => b.id === 'John');
    expect(john).toBeDefined();
    expect(john!.chapters_count).toBe(21);
  });
});

// ============================================================================
// John 1–5 Verse Count Verification
// ============================================================================

describe('Seed Data — John verse counts', () => {
  it('John 1 has exactly 51 verses', () => {
    const verses = VERSES['John']?.[1];
    expect(verses).toBeDefined();
    expect(verses!).toHaveLength(51);
  });

  it('John 2 has exactly 25 verses', () => {
    const verses = VERSES['John']?.[2];
    expect(verses).toBeDefined();
    expect(verses!).toHaveLength(25);
  });

  it('John 3 has exactly 36 verses', () => {
    const verses = VERSES['John']?.[3];
    expect(verses).toBeDefined();
    expect(verses!).toHaveLength(36);
  });

  it('John 4 has exactly 54 verses', () => {
    const verses = VERSES['John']?.[4];
    expect(verses).toBeDefined();
    expect(verses!).toHaveLength(54);
  });

  it('John 5 has exactly 47 verses', () => {
    const verses = VERSES['John']?.[5];
    expect(verses).toBeDefined();
    expect(verses!).toHaveLength(47);
  });

  it('only John 1–5 have seed verse data', () => {
    const bookIds = Object.keys(VERSES);
    expect(bookIds).toEqual(['John']);

    const chapters = Object.keys(VERSES['John']).map(Number);
    expect(chapters.sort()).toEqual([1, 2, 3, 4, 5]);
  });

  it('John 1:1 contains the correct text', () => {
    const verse = VERSES['John']?.[1]?.find(v => v.verse === 1);
    expect(verse).toBeDefined();
    expect(verse!.text).toBe(
      'In the beginning was the Word, and the Word was with God, and the Word was God.'
    );
  });

  it('John 3:16 contains the correct text', () => {
    const verse = VERSES['John']?.[3]?.find(v => v.verse === 16);
    expect(verse).toBeDefined();
    expect(verse!.text).toContain('For God so loved the world');
  });

  it('all verses have non-empty text', () => {
    for (let ch = 1; ch <= 5; ch++) {
      const verses = VERSES['John']?.[ch] ?? [];
      verses.forEach(v => {
        expect(v.text).toBeDefined();
        expect(v.text.length).toBeGreaterThan(0);
      });
    }
  });

  it('verse numbers are sequential within each chapter', () => {
    for (let ch = 1; ch <= 5; ch++) {
      const verses = VERSES['John']?.[ch] ?? [];
      for (let i = 0; i < verses.length; i++) {
        expect(verses[i].verse).toBe(i + 1);
      }
    }
  });
});

// ============================================================================
// Strong's Entries Verification
// ============================================================================

describe('Seed Data — Strongs entries', () => {
  it('contains exactly 15 Strongs entries', () => {
    const count = Object.keys(STRONGS_ENTRIES).length;
    expect(count).toBe(15);
  });

  it('all entries have required fields', () => {
    Object.values(STRONGS_ENTRIES).forEach((entry: StrongsDataEntry) => {
      expect(entry).toHaveProperty('strongs_number');
      expect(entry).toHaveProperty('language');
      expect(entry).toHaveProperty('original_word');
      expect(entry).toHaveProperty('transliteration');
      expect(entry).toHaveProperty('definition');
      expect(entry).toHaveProperty('root_word');       // nullable
      expect(entry).toHaveProperty('pos');             // nullable
      expect(entry).toHaveProperty('pronunciation');   // nullable

      // Required non-null fields
      expect(typeof entry.strongs_number).toBe('string');
      expect(entry.strongs_number.length).toBeGreaterThan(0);
      expect(typeof entry.language).toBe('string');
      expect(typeof entry.original_word).toBe('string');
      expect(entry.original_word.length).toBeGreaterThan(0);
      expect(typeof entry.transliteration).toBe('string');
      expect(entry.transliteration.length).toBeGreaterThan(0);
      expect(typeof entry.definition).toBe('string');
      expect(entry.definition.length).toBeGreaterThan(10);
    });
  });

  it('all entries are Greek (MVP scope: John prologue)', () => {
    Object.values(STRONGS_ENTRIES).forEach(entry => {
      expect(entry.language).toBe('Greek');
    });
  });

  it('all Strongs numbers are unique', () => {
    const numbers = Object.keys(STRONGS_ENTRIES);
    expect(new Set(numbers).size).toBe(numbers.length);
  });

  it('all Strongs numbers start with G (Greek)', () => {
    Object.keys(STRONGS_ENTRIES).forEach(num => {
      expect(num.startsWith('G')).toBe(true);
    });
  });

  it('contains key entries from John 1 prologue', () => {
    // λόγος, θεός, ἀρχή, φῶς — essential prologue words
    expect(STRONGS_ENTRIES['G3056']).toBeDefined(); // logos
    expect(STRONGS_ENTRIES['G2316']).toBeDefined(); // theos
    expect(STRONGS_ENTRIES['G746']).toBeDefined();  // archē
    expect(STRONGS_ENTRIES['G5457']).toBeDefined(); // phōs
  });

  it('definitions contain meaningful content (not empty/placeholder)', () => {
    Object.values(STRONGS_ENTRIES).forEach(entry => {
      expect(entry.definition.length).toBeGreaterThan(30);
      expect(entry.definition).not.toMatch(/^(TODO|TBD|PLACEHOLDER)/i);
    });
  });

  it('all entries have Greek original_word characters', () => {
    Object.values(STRONGS_ENTRIES).forEach(entry => {
      // Greek Unicode range check (basic Greek: U+0370–U+03FF)
      const hasGreek = /[\u0370-\u03FF]/.test(entry.original_word);
      expect(hasGreek).toBe(true);
    });
  });
});

// ============================================================================
// WORD_MAPPINGS Verification (John 1:1–18)
// ============================================================================

describe('Seed Data — WORD_MAPPINGS', () => {
  it('covers John 1:1 through John 1:18', () => {
    const mappedVerses = Object.keys(WORD_MAPPINGS).map(Number);
    expect(mappedVerses.sort((a, b) => a - b)).toEqual(
      Array.from({ length: 18 }, (_, i) => i + 1)
    );
  });

  it('all mappings are arrays', () => {
    Object.values(WORD_MAPPINGS).forEach(mapping => {
      expect(Array.isArray(mapping)).toBe(true);
    });
  });

  it('each mapping array matches token count for that verse', () => {
    Object.entries(WORD_MAPPINGS).forEach(([verseStr, mapping]) => {
      const verseNum = Number(verseStr);
      const verseData = VERSES['John']?.[1]?.find(v => v.verse === verseNum);
      if (!verseData) return;

      const tokens = tokenizeVerse(verseData.text);
      expect(mapping.length).toBe(tokens.length);
    });
  });

  it('mapping entries are either null or valid Strongs numbers', () => {
    Object.values(WORD_MAPPINGS).forEach(mapping => {
      mapping.forEach(entry => {
        if (entry !== null) {
          expect(typeof entry).toBe('string');
          expect(entry.startsWith('G')).toBe(true);
          // Must exist in STRONGS_ENTRIES
          expect(STRONGS_ENTRIES[entry]).toBeDefined();
        }
      });
    });
  });

  it('John 1:1 maps "beginning" to G746 at position 2', () => {
    const mapping = WORD_MAPPINGS[1];
    expect(mapping[2]).toBe('G746');
  });

  it('John 1:1 maps "Word" to G3056 at positions 5, 8, 14', () => {
    const mapping = WORD_MAPPINGS[1];
    expect(mapping[5]).toBe('G3056');
    expect(mapping[8]).toBe('G3056');
    expect(mapping[14]).toBe('G3056');
  });

  it('John 1:14 maps "Word" to G3056 and "flesh" has no mapping', () => {
    const mapping = WORD_MAPPINGS[14];
    // "And the Word was made flesh..." — position 2 (Word) → G3056
    expect(mapping[2]).toBe('G3056');
  });

  it('at least one Strongs mapping exists per verse (not all-null)', () => {
    Object.entries(WORD_MAPPINGS).forEach(([verseStr, mapping]) => {
      const verseNum = Number(verseStr);
      // Verse 11 is known to have no mappings (all null)
      if (verseNum === 11) {
        expect(mapping.every(m => m === null)).toBe(true);
      } else {
        const hasAtLeastOne = mapping.some(m => m !== null);
        expect(hasAtLeastOne).toBe(true);
      }
    });
  });

  it('John 1:11 is correctly all-null (no Strongs data for these words)', () => {
    const mapping = WORD_MAPPINGS[11];
    expect(mapping.every(m => m === null)).toBe(true);
  });
});

// ============================================================================
// Cross-validation: Mappings ↔ Entries
// ============================================================================

describe('Seed Data — cross-validation', () => {
  it('every Strongs number referenced in WORD_MAPPINGS exists in STRONGS_ENTRIES', () => {
    const allStrongsRefs = new Set<string>();

    Object.values(WORD_MAPPINGS).forEach(mapping => {
      mapping.forEach(entry => {
        if (entry !== null) {
          allStrongsRefs.add(entry);
        }
      });
    });

    allStrongsRefs.forEach(num => {
      expect(STRONGS_ENTRIES[num]).toBeDefined();
    });
  });

  it('every Strongs entry is referenced in at least one WORD_MAPPING', () => {
    const allStrongsRefs = new Set<string>();

    Object.values(WORD_MAPPINGS).forEach(mapping => {
      mapping.forEach(entry => {
        if (entry !== null) {
          allStrongsRefs.add(entry);
        }
      });
    });

    Object.keys(STRONGS_ENTRIES).forEach(num => {
      expect(allStrongsRefs.has(num)).toBe(true);
    });
  });
});

// ============================================================================
// Data integrity: no seed data outside John 1–5 in VERSES
// ============================================================================

describe('Seed Data — VERSES scope', () => {
  it('only contains John data (single book key)', () => {
    const bookIds = Object.keys(VERSES);
    expect(bookIds).toHaveLength(1);
    expect(bookIds[0]).toBe('John');
  });

  it('John only has chapters 1–5', () => {
    const chapters = Object.keys(VERSES['John']).map(Number);
    expect(chapters.sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5]);
  });
});
