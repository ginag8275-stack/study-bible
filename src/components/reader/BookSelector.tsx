'use client';

import { useState, useMemo } from 'react';
import { Search, X, ChevronLeft } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { BOOKS, type BookMeta } from '@/lib/bible/data';

interface BookSelectorProps {
  currentBookId: string;
  currentChapter: number;
  onNavigate: (bookId: string, chapter: number) => void;
}

/**
 * Full-screen overlay for book selection.
 * Lists all 66 books organized by testament with search.
 * After selecting a book, shows a chapter grid.
 */
export function BookSelector({
  currentBookId,
  currentChapter,
  onNavigate,
}: BookSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedBook, setSelectedBook] = useState<BookMeta | null>(null);

  // Filter books by search query
  const filteredBooks = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return { OT: otBooks(), NT: ntBooks() };
    const all = BOOKS.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.abbreviation.toLowerCase().includes(q)
    );
    return {
      OT: all.filter((b) => b.testament === 'OT'),
      NT: all.filter((b) => b.testament === 'NT'),
    };
  }, [search]);

  // Chapter grid for selected book
  const chapters = useMemo(() => {
    if (!selectedBook) return [];
    return Array.from({ length: selectedBook.chapters_count }, (_, i) => i + 1);
  }, [selectedBook]);

  const handleBookClick = (book: BookMeta) => {
    setSelectedBook(book);
    setSearch('');
  };

  const handleChapterClick = (chapter: number) => {
    if (selectedBook) {
      onNavigate(selectedBook.id, chapter);
      setIsOpen(false);
      setSelectedBook(null);
      setSearch('');
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setSelectedBook(null);
    setSearch('');
  };

  // ---- Trigger button ----
  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className={cn(
          'tap-target inline-flex w-full items-center gap-2 rounded-md border border-border',
          'bg-surface px-4 py-2.5 text-left transition-colors',
          'hover:border-border-focus'
        )}
        aria-label="Select a book"
      >
        <span className="font-serif text-lg text-text-verse">
          {currentBookId} {currentChapter}
        </span>
        <span className="ml-auto text-xs text-muted-foreground">Change ▾</span>
      </button>

      {/* ---- Full-screen overlay ---- */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-background animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="Select a book"
        >
          {/* Header */}
          <div className="flex items-center gap-3 border-b border-border px-4 py-3">
            {selectedBook ? (
              <button
                onClick={() => setSelectedBook(null)}
                className="tap-target flex items-center justify-center rounded-md text-muted-foreground hover:text-text-verse"
                aria-label="Back to book list"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={1.5} />
              </button>
            ) : (
              <div className="w-10" />
            )}
            <h2 className="flex-1 text-center font-sans text-sm font-semibold text-text-verse">
              {selectedBook ? selectedBook.name : 'Select a Book'}
            </h2>
            <button
              onClick={handleClose}
              className="tap-target flex h-10 w-10 items-center justify-center rounded-md text-muted-foreground hover:text-text-verse"
              aria-label="Close"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto">
            {!selectedBook ? (
              <>
                {/* Search bar */}
                <div className="sticky top-0 border-b border-border bg-background p-3">
                  <div className="relative">
                    <Search
                      className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                      strokeWidth={1.5}
                    />
                    <input
                      type="text"
                      placeholder="Search books..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="w-full rounded-lg border border-border bg-surface py-2.5 pl-10 pr-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-border-focus"
                      autoFocus
                    />
                  </div>
                </div>

                {/* Book list */}
                <div className="p-3">
                  {renderTestament('OLD TESTAMENT', filteredBooks.OT)}
                  {renderTestament('NEW TESTAMENT', filteredBooks.NT)}

                  {filteredBooks.OT.length === 0 &&
                    filteredBooks.NT.length === 0 && (
                      <p className="py-8 text-center text-sm text-muted-foreground">
                        No books found for &ldquo;{search}&rdquo;
                      </p>
                    )}
                </div>
              </>
            ) : (
              /* Chapter grid */
              <div className="p-4">
                <p className="mb-4 text-center text-sm text-muted-foreground">
                  {selectedBook.chapters_count} chapter
                  {selectedBook.chapters_count !== 1 ? 's' : ''}
                </p>
                <div className="grid grid-cols-5 gap-2 sm:grid-cols-7 lg:grid-cols-10">
                  {chapters.map((ch) => (
                    <button
                      key={ch}
                      onClick={() => handleChapterClick(ch)}
                      className={cn(
                        'tap-target flex aspect-square items-center justify-center rounded-lg text-sm font-medium transition-colors',
                        selectedBook.id === currentBookId &&
                          ch === currentChapter
                          ? 'bg-secondary text-secondary-foreground shadow-sm'
                          : 'bg-surface text-text-verse hover:bg-surface-alt border border-border'
                      )}
                    >
                      {ch}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Inline helpers */}
      {renderInline()}
    </>
  );

  function renderTestament(
    title: string,
    books: BookMeta[]
  ): React.ReactNode {
    if (books.length === 0) return null;
    return (
      <div className="mb-4">
        <h3 className="mb-2 px-1 font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {title}
        </h3>
        <div className="grid grid-cols-2 gap-1 sm:grid-cols-3">
          {books.map((book) => (
            <button
              key={book.id}
              onClick={() => handleBookClick(book)}
              className={cn(
                'tap-target rounded-lg px-3 py-3 text-left transition-colors',
                book.id === currentBookId
                  ? 'bg-secondary/15 text-secondary-foreground font-medium'
                  : 'text-text-verse hover:bg-surface-alt'
              )}
            >
              <span className="text-sm font-medium">{book.name}</span>
              <span className="ml-1.5 text-xs text-muted-foreground">
                {book.abbreviation}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  function renderInline(): null {
    return null;
  }
}

function otBooks(): BookMeta[] {
  return BOOKS.filter((b) => b.testament === 'OT');
}

function ntBooks(): BookMeta[] {
  return BOOKS.filter((b) => b.testament === 'NT');
}
