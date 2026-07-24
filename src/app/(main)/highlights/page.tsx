'use client';

import { useState, useMemo } from 'react';
import {
  Bookmark,
  Highlighter as HighlighterIcon,
  MessageSquare,
  ExternalLink,
  Trash2,
  ChevronRight,
} from 'lucide-react';
import Link from 'next/link';
import { useHighlights, HIGHLIGHT_COLORS } from '@/hooks/useHighlights';
import { useBookmarks } from '@/hooks/useBookmarks';
import { useNotes } from '@/hooks/useNotes';
import { formatReference } from '@/lib/bible/utils';
import { cn } from '@/lib/utils/cn';

// ============================================================================
// Tab definitions
// ============================================================================

type TabId = 'highlights' | 'bookmarks' | 'notes';

interface TabDef {
  id: TabId;
  label: string;
  icon: typeof HighlighterIcon;
}

const TABS: TabDef[] = [
  { id: 'highlights', label: 'Highlights', icon: HighlighterIcon },
  { id: 'bookmarks', label: 'Bookmarks', icon: Bookmark },
  { id: 'notes', label: 'Notes', icon: MessageSquare },
];

// ============================================================================
// Helpers
// ============================================================================

/** Parse "John:3:16" → { bookId: "John", chapter: 3, verse: 16 } */
function parseVerseId(verseId: string): { bookId: string; chapter: number; verse: number } | null {
  const parts = verseId.split(':');
  if (parts.length < 2) return null;
  const bookId = parts.slice(0, -2).join(':'); // handle "1 Samuel:3:16"
  const chapter = parseInt(parts[parts.length - 2], 10);
  const verse = parseInt(parts[parts.length - 1], 10);
  if (isNaN(chapter) || isNaN(verse)) return null;
  return { bookId, chapter, verse };
}

function formatVerseRef(verseId: string): string {
  const parsed = parseVerseId(verseId);
  if (!parsed) return verseId;
  return formatReference(parsed.bookId, parsed.chapter, parsed.verse);
}

function buildReaderUrl(verseId: string): string {
  const parsed = parseVerseId(verseId);
  if (!parsed) return '/';
  return `/?book=${encodeURIComponent(parsed.bookId)}&chapter=${parsed.chapter}#v${parsed.verse}`;
}

/** Truncate text for preview */
function truncateText(text: string, maxLen: number = 120): string {
  if (text.length <= maxLen) return text;
  return text.slice(0, maxLen).trimEnd() + '…';
}

// ============================================================================
// Empty States
// ============================================================================

function EmptyState({ icon: Icon, title, description }: { icon: React.ElementType; title: string; description: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="mb-4 rounded-full bg-surface-alt p-4">
        <Icon className="h-8 w-8 text-muted-foreground" strokeWidth={1.5} />
      </div>
      <h3 className="mb-1 font-serif text-lg text-text-heading">{title}</h3>
      <p className="max-w-xs text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

// ============================================================================
// Highlights Tab
// ============================================================================

function HighlightsTab() {
  const { getAllHighlights, removeHighlight } = useHighlights();

  const allHighlights = getAllHighlights();

  const grouped = useMemo(() => {
    const map = new Map<string, { verseId: string; color: string; createdAt: string; ref: string; url: string }[]>();
    for (const h of allHighlights) {
      const parsed = parseVerseId(h.verseId);
      const book = parsed?.bookId ?? 'Unknown';
      if (!map.has(book)) map.set(book, []);
      map.get(book)!.push({
        ...h,
        ref: formatVerseRef(h.verseId),
        url: buildReaderUrl(h.verseId),
      });
    }
    return map;
  }, [allHighlights]);

  if (allHighlights.length === 0) {
    return (
      <EmptyState
        icon={HighlighterIcon}
        title="No highlights yet"
        description="Tap a verse in the reader, then use the Highlight button to mark it with a color."
      />
    );
  }

  return (
    <div className="space-y-6">
      {Array.from(grouped.entries()).map(([book, items]) => (
        <section key={book}>
          <h3 className="mb-2 font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {book}
          </h3>
          <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
            {items.map((item) => (
              <li
                key={item.verseId}
                className={cn(
                  'group flex items-start gap-3 p-3 transition-colors hover:bg-surface-alt'
                )}
              >
                {/* Color dot */}
                <span
                  className="mt-1.5 h-3 w-3 flex-shrink-0 rounded-full border border-border"
                  style={{ backgroundColor: item.color }}
                  aria-hidden="true"
                />

                {/* Content */}
                <Link href={item.url} className="min-w-0 flex-1">
                  <span className="text-sm font-medium text-text-verse">{item.ref}</span>
                </Link>

                {/* Actions */}
                <button
                  onClick={() => {
                    const parsed = parseVerseId(item.verseId);
                    if (parsed) {
                      removeHighlight(parsed.bookId, parsed.chapter, parsed.verse);
                    }
                  }}
                  className="flex-shrink-0 rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100 focus:opacity-100"
                  aria-label={`Remove highlight for ${item.ref}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

// ============================================================================
// Bookmarks Tab
// ============================================================================

function BookmarksTab() {
  const { getAllBookmarks, removeBookmark } = useBookmarks();

  const allBookmarks = getAllBookmarks();

  if (allBookmarks.length === 0) {
    return (
      <EmptyState
        icon={Bookmark}
        title="No bookmarks yet"
        description="Tap a verse in the reader, then use the Bookmark button to save it for later."
      />
    );
  }

  return (
    <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
      {allBookmarks.map((bm) => {
        const ref = formatReference(bm.bookId, bm.chapter, bm.verse);
        const url = `/?book=${encodeURIComponent(bm.bookId)}&chapter=${bm.chapter}#v${bm.verse}`;

        return (
          <li
            key={bm.verseId}
            className="group flex items-start gap-3 p-3 transition-colors hover:bg-surface-alt"
          >
            {/* Bookmark icon */}
            <Bookmark
              className="mt-1 h-4 w-4 flex-shrink-0 text-secondary"
              fill="var(--color-secondary)"
            />

            {/* Content */}
            <Link href={url} className="min-w-0 flex-1">
              <span className="text-sm font-medium text-text-verse">{ref}</span>
              {bm.label && (
                <p className="mt-0.5 text-xs text-muted-foreground">{bm.label}</p>
              )}
              <p className="mt-0.5 text-xs text-muted-foreground">
                {new Date(bm.createdAt).toLocaleDateString()}
              </p>
            </Link>

            {/* Actions */}
            <button
              onClick={() => removeBookmark(bm.bookId, bm.chapter, bm.verse)}
              className="flex-shrink-0 rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100 focus:opacity-100"
              aria-label={`Remove bookmark for ${ref}`}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

// ============================================================================
// Notes Tab
// ============================================================================

function NotesTab() {
  const { getAllNotes, deleteNote } = useNotes();

  const allNotes = getAllNotes();

  if (allNotes.length === 0) {
    return (
      <EmptyState
        icon={MessageSquare}
        title="No notes yet"
        description="Tap a verse, then click Note to write a private note attached to that verse."
      />
    );
  }

  return (
    <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
      {allNotes.map((note) => {
        const ref = formatReference(note.bookId, note.chapter, note.verse);
        const url = `/?book=${encodeURIComponent(note.bookId)}&chapter=${note.chapter}#v${note.verse}`;

        return (
          <li
            key={note.id}
            className="group flex items-start gap-3 p-3 transition-colors hover:bg-surface-alt"
          >
            {/* Note icon */}
            <MessageSquare
              className="mt-1 h-4 w-4 flex-shrink-0 text-secondary"
              fill="var(--color-secondary)"
            />

            {/* Content */}
            <Link href={url} className="min-w-0 flex-1">
              <span className="text-sm font-medium text-text-verse">{ref}</span>
              <p className="mt-1 text-sm text-text-verse">
                {truncateText(note.content)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {new Date(note.updatedAt).toLocaleDateString()}
              </p>
            </Link>

            {/* Actions */}
            <button
              onClick={() => deleteNote(note.id)}
              className="flex-shrink-0 rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100 focus:opacity-100"
              aria-label={`Delete note for ${ref}`}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

// ============================================================================
// Page
// ============================================================================

export default function HighlightsPage() {
  const [activeTab, setActiveTab] = useState<TabId>('highlights');

  return (
    <div className="max-w-2xl">
      {/* Page header */}
      <div className="mb-6">
        <h1 className="font-serif text-2xl font-bold text-text-heading">My Highlights</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your highlights, bookmarks, and notes from Scripture reading.
        </p>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex rounded-lg border border-border bg-surface-alt p-1" role="tablist">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-surface text-text-verse shadow-sm'
                  : 'text-muted-foreground hover:text-text-verse'
              )}
            >
              <Icon className="h-4 w-4" strokeWidth={1.5} />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab panels */}
      <div role="tabpanel">
        {activeTab === 'highlights' && <HighlightsTab />}
        {activeTab === 'bookmarks' && <BookmarksTab />}
        {activeTab === 'notes' && <NotesTab />}
      </div>
    </div>
  );
}
