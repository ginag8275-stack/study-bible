/**
 * Bible reference parsing and formatting utilities.
 */

export interface BibleRef {
  book: string;
  chapter: number;
  verse?: number;
  endVerse?: number;
}

const BOOK_ABBREV_MAP: Record<string, string> = {
  gen: 'Genesis', exod: 'Exodus', lev: 'Leviticus', num: 'Numbers',
  deut: 'Deuteronomy', josh: 'Joshua', judg: 'Judges', ruth: 'Ruth',
  '1sam': '1 Samuel', '2sam': '2 Samuel', '1kgs': '1 Kings', '2kgs': '2 Kings',
  '1chr': '1 Chronicles', '2chr': '2 Chronicles', ezra: 'Ezra', neh: 'Nehemiah',
  esth: 'Esther', job: 'Job', ps: 'Psalms', prov: 'Proverbs',
  eccl: 'Ecclesiastes', song: 'Song of Solomon', isa: 'Isaiah', jer: 'Jeremiah',
  lam: 'Lamentations', ezek: 'Ezekiel', dan: 'Daniel', hos: 'Hosea',
  joel: 'Joel', amos: 'Amos', obad: 'Obadiah', jonah: 'Jonah',
  mic: 'Micah', nah: 'Nahum', hab: 'Habakkuk', zeph: 'Zephaniah',
  hag: 'Haggai', zech: 'Zechariah', mal: 'Malachi',
  matt: 'Matthew', mark: 'Mark', luke: 'Luke', john: 'John',
  acts: 'Acts', rom: 'Romans', '1cor': '1 Corinthians', '2cor': '2 Corinthians',
  gal: 'Galatians', eph: 'Ephesians', phil: 'Philippians', col: 'Colossians',
  '1thess': '1 Thessalonians', '2thess': '2 Thessalonians',
  '1tim': '1 Timothy', '2tim': '2 Timothy', titus: 'Titus', phlm: 'Philemon',
  heb: 'Hebrews', jas: 'James', '1pet': '1 Peter', '2pet': '2 Peter',
  '1john': '1 John', '2john': '2 John', '3john': '3 John', jude: 'Jude', rev: 'Revelation',
};

export function parseBibleRef(ref: string): BibleRef | null {
  const match = ref.match(/^(\d?\s?\w+)\s+(\d+)(?::(\d+)(?:-(\d+))?)?$/i);
  if (!match) return null;

  const [, bookRaw, chapter, verse, endVerse] = match;
  const bookKey = bookRaw.trim().toLowerCase().replace(/\s+/g, '');
  const book = BOOK_ABBREV_MAP[bookKey] || bookRaw.trim();

  return {
    book,
    chapter: parseInt(chapter, 10),
    verse: verse ? parseInt(verse, 10) : undefined,
    endVerse: endVerse ? parseInt(endVerse, 10) : undefined,
  };
}

export function formatBibleRef(ref: BibleRef, translation?: string): string {
  let result = `${ref.book} ${ref.chapter}`;
  if (ref.verse !== undefined) {
    result += `:${ref.verse}`;
    if (ref.endVerse !== undefined && ref.endVerse !== ref.verse) {
      result += `-${ref.endVerse}`;
    }
  }
  if (translation) {
    result += ` (${translation})`;
  }
  return result;
}
