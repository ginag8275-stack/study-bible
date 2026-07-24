import { VERSES } from './data';
import { STRONGS_ENTRIES, WORD_MAPPINGS, type StrongsDataEntry } from './strongs-data';

// ============================================================================
// Word tokenization
// ============================================================================

export interface VerseWord {
  /** Zero-based position of this word within the verse text (after splitting on whitespace) */
  position: number;
  /** The raw text token including any trailing punctuation, e.g. "Word," */
  word: string;
  /** The Strong's number (e.g. "G3056") or null if no mapping exists */
  strongsNumber: string | null;
}

/**
 * Split a verse text into individual word tokens.
 * Tokens preserve trailing punctuation so display remains faithful.
 * Splits on whitespace boundaries.
 */
export function tokenizeVerse(text: string): string[] {
  if (!text) return [];
  return text.split(/\s+/).filter(Boolean);
}

/**
 * Strip trailing punctuation for dictionary-style lookups.
 * E.g. "Word," → "Word", "God." → "God", "(and" → "and"
 */
function stripPunctuation(word: string): string {
  return word.replace(/^[("'“‘]*/, '').replace(/[.,;:!?")'”“’\-–—)]*$/, '');
}

// ============================================================================
// Public API
// ============================================================================

/**
 * Get Strong's entry data for a given Strong's number.
 */
export function getStrongsEntry(strongsNumber: string): StrongsDataEntry | null {
  return STRONGS_ENTRIES[strongsNumber] ?? null;
}

/**
 * Get the word at a specific position within a verse, along with its
 * Strong's mapping if available.
 *
 * @param bookId   — book identifier (e.g. "John")
 * @param chapter  — chapter number
 * @param verse    — verse number
 * @param position — zero-based word position within the verse
 * @returns word data or null if the position is out of range
 */
export function getWordAtPosition(
  bookId: string,
  chapter: number,
  verse: number,
  position: number
): VerseWord | null {
  const verseData = VERSES[bookId]?.[chapter]?.find((v) => v.verse === verse);
  if (!verseData) return null;

  const tokens = tokenizeVerse(verseData.text);
  if (position < 0 || position >= tokens.length) return null;

  const rawWord = tokens[position];
  const verseMappings = WORD_MAPPINGS[verse];
  const strongsNumber = verseMappings?.[position] ?? null;

  return {
    position,
    word: rawWord,
    strongsNumber,
  };
}

/**
 * Get all tappable words for a given verse, each with its Strong's
 * mapping (if any).
 *
 * @returns array of VerseWord objects, one per word token
 */
export function getVerseWords(
  bookId: string,
  chapter: number,
  verse: number
): VerseWord[] {
  const verseData = VERSES[bookId]?.[chapter]?.find((v) => v.verse === verse);
  if (!verseData) return [];

  const tokens = tokenizeVerse(verseData.text);
  const verseMappings = WORD_MAPPINGS[verse] ?? [];

  return tokens.map((word, idx) => ({
    position: idx,
    word,
    strongsNumber: verseMappings[idx] ?? null,
  }));
}

/**
 * Check whether any Strong's mapping exists for a given verse.
 */
export function hasVerseMappings(bookId: string, chapter: number, verse: number): boolean {
  const verseMappings = WORD_MAPPINGS[verse];
  if (!verseMappings) return false;
  return verseMappings.some((m) => m !== null);
}
