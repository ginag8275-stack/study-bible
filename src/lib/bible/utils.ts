import { BOOKS, VERSES, type BookMeta, type VerseData } from './data';

/** Get a book's metadata by its ID */
export function getBookById(id: string): BookMeta | undefined {
  return BOOKS.find((b) => b.id === id);
}

/** Get all verses for a specific book + chapter, sorted by verse number */
export function getChapterVerses(bookId: string, chapter: number): VerseData[] {
  const bookVerses = VERSES[bookId];
  if (!bookVerses) return [];
  const chapterVerses = bookVerses[chapter];
  if (!chapterVerses) return [];
  return [...chapterVerses].sort((a, b) => a.verse - b.verse);
}

/** Get total number of chapters in a book */
export function getChapterCount(bookId: string): number {
  const book = getBookById(bookId);
  return book?.chapters_count ?? 0;
}

/** Return next chapter (bookId, chapter) or null if at end of book */
export function getNextChapter(
  bookId: string,
  chapter: number
): { bookId: string; chapter: number } | null {
  const chapterCount = getChapterCount(bookId);
  if (chapter < chapterCount) {
    return { bookId, chapter: chapter + 1 };
  }
  // Try next book in canon
  const bookIndex = BOOKS.findIndex((b) => b.id === bookId);
  if (bookIndex === -1 || bookIndex >= BOOKS.length - 1) return null;
  const nextBook = BOOKS[bookIndex + 1];
  return { bookId: nextBook.id, chapter: 1 };
}

/** Return previous chapter (bookId, chapter) or null if at Genesis 1 */
export function getPrevChapter(
  bookId: string,
  chapter: number
): { bookId: string; chapter: number } | null {
  if (chapter > 1) {
    return { bookId, chapter: chapter - 1 };
  }
  // Try previous book in canon
  const bookIndex = BOOKS.findIndex((b) => b.id === bookId);
  if (bookIndex <= 0) return null;
  const prevBook = BOOKS[bookIndex - 1];
  return { bookId: prevBook.id, chapter: prevBook.chapters_count };
}

/** Format a human-readable reference, e.g., "John 1:1" or "John 1" */
export function formatReference(
  bookId: string,
  chapter: number,
  verse?: number
): string {
  const book = getBookById(bookId);
  const bookName = book?.name ?? bookId;
  if (verse !== undefined) {
    return `${bookName} ${chapter}:${verse}`;
  }
  return `${bookName} ${chapter}`;
}

/** Check whether verse data exists for a given book+chapter */
export function hasChapterData(bookId: string, chapter: number): boolean {
  return !!VERSES[bookId]?.[chapter];
}
