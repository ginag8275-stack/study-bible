'use client';

import { cn } from '@/lib/utils/cn';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Star, Search, BookOpen, MessageSquare, Settings } from 'lucide-react';

const otBooks = [
  'Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy',
  'Joshua', 'Judges', 'Ruth', '1 Samuel', '2 Samuel',
  '1 Kings', '2 Kings', '1 Chronicles', '2 Chronicles',
  'Ezra', 'Nehemiah', 'Esther', 'Job', 'Psalms', 'Proverbs',
  'Ecclesiastes', 'Song of Solomon', 'Isaiah', 'Jeremiah',
  'Lamentations', 'Ezekiel', 'Daniel', 'Hosea', 'Joel',
  'Amos', 'Obadiah', 'Jonah', 'Micah', 'Nahum', 'Habakkuk',
  'Zephaniah', 'Haggai', 'Zechariah', 'Malachi',
];

const ntBooks = [
  'Matthew', 'Mark', 'Luke', 'John', 'Acts',
  'Romans', '1 Corinthians', '2 Corinthians', 'Galatians', 'Ephesians',
  'Philippians', 'Colossians', '1 Thessalonians', '2 Thessalonians',
  '1 Timothy', '2 Timothy', 'Titus', 'Philemon', 'Hebrews',
  'James', '1 Peter', '2 Peter', '1 John', '2 John', '3 John',
  'Jude', 'Revelation',
];

export function Sidebar() {
  const pathname = usePathname();

  const toolLinks = [
    { href: '/highlights', label: 'My Highlights', icon: Star },
    { href: '/search', label: 'Search', icon: Search },
    { href: '/compare', label: 'Compare', icon: BookOpen },
    { href: '/ai', label: 'AI Assistant', icon: MessageSquare },
  ];

  return (
    <aside
      className={cn(
        'hidden lg:block',
        'sticky top-14 h-[calc(100vh-3.5rem)] w-60 overflow-y-auto',
        'border-r border-border bg-surface/50',
        'flex-shrink-0'
      )}
    >
      <nav className="p-4" aria-label="Book navigation">
        {/* Tools section */}
        <div className="mb-6">
          <h3 className="mb-2 font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Study Tools
          </h3>
          <ul className="space-y-0.5">
            {toolLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname.startsWith(link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={cn(
                      'flex items-center gap-2 rounded-md px-3 py-1.5 text-sm transition-colors',
                      isActive
                        ? 'bg-surface-alt text-secondary font-medium'
                        : 'text-muted-foreground hover:bg-surface-alt hover:text-text-verse'
                    )}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.5} />
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="mb-6">
          <h3 className="mb-2 font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Old Testament
          </h3>
          <ul className="space-y-0.5">
            {otBooks.map((book) => (
              <li key={book}>
                <Link
                  href={`/study/passage/${book}/1`}
                  className="block rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-surface-alt hover:text-text-verse transition-colors"
                >
                  {book}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-2 font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            New Testament
          </h3>
          <ul className="space-y-0.5">
            {ntBooks.map((book) => (
              <li key={book}>
                <Link
                  href={`/study/passage/${book}/1`}
                  className="block rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-surface-alt hover:text-text-verse transition-colors"
                >
                  {book}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </aside>
  );
}
