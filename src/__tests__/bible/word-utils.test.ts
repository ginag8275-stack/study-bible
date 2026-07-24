import { describe, it, expect } from 'vitest';
import {
  tokenizeVerse,
  getWordAtPosition,
  getVerseWords,
  getStrongsEntry,
  hasVerseMappings,
} from '@/lib/bible/wordUtils';

// ---------------------------------------------------------------------------
// tokenizeVerse
// ---------------------------------------------------------------------------
describe('tokenizeVerse', () => {
  it('splits verse text into word tokens on whitespace', () => {
    const tokens = tokenizeVerse('In the beginning was the Word');
    expect(tokens).toEqual(['In', 'the', 'beginning', 'was', 'the', 'Word']);
  });

  it('returns empty array for empty string', () => {
    expect(tokenizeVerse('')).toEqual([]);
  });

  it('preserves punctuation attached to words', () => {
    const tokens = tokenizeVerse('Word, and the Word was God.');
    expect(tokens[0]).toBe('Word,');
    expect(tokens[tokens.length - 1]).toBe('God.');
  });

  it('handles multiple whitespace characters', () => {
    const tokens = tokenizeVerse('In   the   beginning');
    expect(tokens).toEqual(['In', 'the', 'beginning']);
  });

  it('handles leading/trailing whitespace', () => {
    const tokens = tokenizeVerse('  In the beginning  ');
    expect(tokens).toEqual(['In', 'the', 'beginning']);
  });

  it('splits John 1:1 into correct number of words', () => {
    const tokens = tokenizeVerse(
      'In the beginning was the Word, and the Word was with God, and the Word was God.'
    );
    expect(tokens).toHaveLength(17);
  });

  it('handles parenthetical words', () => {
    const tokens = tokenizeVerse('(and we beheld his glory,)');
    expect(tokens).toHaveLength(5);
    expect(tokens[0]).toBe('(and');
    expect(tokens[4]).toBe('glory,)');
  });
});

// ---------------------------------------------------------------------------
// getWordAtPosition
// ---------------------------------------------------------------------------
describe('getWordAtPosition', () => {
  it('returns the first word of John 1:1', () => {
    const result = getWordAtPosition('John', 1, 1, 0);
    expect(result).not.toBeNull();
    expect(result!.word).toBe('In');
    expect(result!.position).toBe(0);
  });

  it('returns a word with its Strongs number (beginning → G746)', () => {
    // John 1:1: "In the beginning was the Word..."
    // position 2 = "beginning"
    const result = getWordAtPosition('John', 1, 1, 2);
    expect(result).not.toBeNull();
    expect(result!.word).toBe('beginning');
    expect(result!.strongsNumber).toBe('G746');
  });

  it('returns "Word" with Strongs G3056 at position 5', () => {
    // "In the beginning was the Word," → position 5 = "Word,"
    const result = getWordAtPosition('John', 1, 1, 5);
    expect(result).not.toBeNull();
    expect(result!.word).toBe('Word,');
    expect(result!.strongsNumber).toBe('G3056');
  });

  it('returns null for out-of-range position', () => {
    const result = getWordAtPosition('John', 1, 1, 999);
    expect(result).toBeNull();
  });

  it('returns null for negative position', () => {
    const result = getWordAtPosition('John', 1, 1, -1);
    expect(result).toBeNull();
  });

  it('returns null for nonexistent book', () => {
    const result = getWordAtPosition('FakeBook', 1, 1, 0);
    expect(result).toBeNull();
  });

  it('returns null for nonexistent chapter', () => {
    const result = getWordAtPosition('John', 99, 1, 0);
    expect(result).toBeNull();
  });

  it('returns null for nonexistent verse within chapter', () => {
    const result = getWordAtPosition('John', 1, 999, 0);
    expect(result).toBeNull();
  });

  it('preserves punctuation in returned word', () => {
    // "God." at position 16 in John 1:1
    const result = getWordAtPosition('John', 1, 1, 16);
    expect(result).not.toBeNull();
    expect(result!.word).toBe('God.');
  });
});

// ---------------------------------------------------------------------------
// getVerseWords
// ---------------------------------------------------------------------------
describe('getVerseWords', () => {
  it('returns all 17 word tokens for John 1:1', () => {
    const words = getVerseWords('John', 1, 1);
    expect(words).toHaveLength(17);
  });

  it('each token has position, word, and strongsNumber', () => {
    const words = getVerseWords('John', 1, 1);
    words.forEach(w => {
      expect(w).toHaveProperty('position');
      expect(w).toHaveProperty('word');
      expect(w).toHaveProperty('strongsNumber');
      expect(typeof w.position).toBe('number');
      expect(typeof w.word).toBe('string');
    });
  });

  it('positions are sequential from 0', () => {
    const words = getVerseWords('John', 1, 1);
    words.forEach((w, i) => {
      expect(w.position).toBe(i);
    });
  });

  it('returns empty array for nonexistent verse', () => {
    const words = getVerseWords('John', 1, 999);
    expect(words).toEqual([]);
  });

  it('returns empty array for nonexistent book', () => {
    const words = getVerseWords('FakeBook', 1, 1);
    expect(words).toEqual([]);
  });

  it('some words in John 1:1 have Strongs numbers', () => {
    const words = getVerseWords('John', 1, 1);
    const strongsWords = words.filter(w => w.strongsNumber !== null);
    expect(strongsWords.length).toBeGreaterThan(0);
    // "beginning" (G746), "Word" (G3056 appearing 3×), "God" (G2316 appearing 2×)
    expect(strongsWords.length).toBeGreaterThanOrEqual(4);
  });
});

// ---------------------------------------------------------------------------
// getStrongsEntry
// ---------------------------------------------------------------------------
describe('getStrongsEntry', () => {
  it('returns entry for G3056 (logos)', () => {
    const entry = getStrongsEntry('G3056');
    expect(entry).not.toBeNull();
    expect(entry!.strongs_number).toBe('G3056');
    expect(entry!.original_word).toBe('λόγος');
    expect(entry!.transliteration).toBe('logos');
    expect(entry!.language).toBe('Greek');
    expect(entry!.definition).toBeDefined();
    expect(entry!.definition.length).toBeGreaterThan(10);
  });

  it('returns entry for G2316 (theos)', () => {
    const entry = getStrongsEntry('G2316');
    expect(entry).not.toBeNull();
    expect(entry!.strongs_number).toBe('G2316');
    expect(entry!.original_word).toBe('θεός');
    expect(entry!.transliteration).toBe('theos');
  });

  it('returns entry for G746 (archē)', () => {
    const entry = getStrongsEntry('G746');
    expect(entry).not.toBeNull();
    expect(entry!.original_word).toBe('ἀρχή');
    expect(entry!.transliteration).toBe('archē');
  });

  it('returns all required fields', () => {
    const entry = getStrongsEntry('G3056');
    expect(entry).not.toBeNull();
    expect(entry!).toHaveProperty('strongs_number');
    expect(entry!).toHaveProperty('language');
    expect(entry!).toHaveProperty('original_word');
    expect(entry!).toHaveProperty('transliteration');
    expect(entry!).toHaveProperty('pronunciation');
    expect(entry!).toHaveProperty('definition');
    expect(entry!).toHaveProperty('root_word');
    expect(entry!).toHaveProperty('pos');
  });

  it('returns null for nonexistent Strongs number', () => {
    expect(getStrongsEntry('H99999')).toBeNull();
    expect(getStrongsEntry('G9999')).toBeNull();
    expect(getStrongsEntry('')).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// hasVerseMappings
// ---------------------------------------------------------------------------
describe('hasVerseMappings', () => {
  it('returns true for John 1:1 (has Strongs mappings)', () => {
    expect(hasVerseMappings('John', 1, 1)).toBe(true);
  });

  it('returns true for John 1:14 (has Strongs mappings)', () => {
    expect(hasVerseMappings('John', 1, 14)).toBe(true);
  });

  it('returns false for John 1:11 (no Strongs mappings)', () => {
    // John 1:11 has no mappings (all nulls)
    expect(hasVerseMappings('John', 1, 11)).toBe(false);
  });

  it('returns false for verses outside 1-18 (no mappings at all)', () => {
    expect(hasVerseMappings('John', 1, 19)).toBe(false);
  });

  it('returns false for nonexistent verse', () => {
    expect(hasVerseMappings('John', 1, 999)).toBe(false);
  });
});
