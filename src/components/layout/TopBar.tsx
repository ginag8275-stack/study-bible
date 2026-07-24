'use client';

import { Menu, ArrowLeft, Settings, Type } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils/cn';

const STORAGE_KEY = 'sssb-reading-position';

function getReadingPosition(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.bookId && typeof parsed.chapter === 'number') {
        return `${parsed.bookId} ${parsed.chapter}`;
      }
    }
  } catch {
    // ignore
  }
  return null;
}

interface TopBarProps {
  variant?: 'transparent' | 'solid';
  showBack?: boolean;
  title?: string;
}

export function TopBar({ variant = 'solid', showBack, title }: TopBarProps) {
  const pathname = usePathname();
  const [readingLabel, setReadingLabel] = useState<string | null>(null);

  const isReader = pathname === '/';

  useEffect(() => {
    if (isReader) {
      setReadingLabel(getReadingPosition());
    }
  }, [isReader]);

  return (
    <header
      className={cn(
        'sticky top-0 z-40 flex h-14 items-center justify-between px-4',
        'border-b border-border',
        variant === 'transparent' ? 'bg-transparent' : 'bg-surface/80 backdrop-blur-sm',
        isReader && 'shadow-sm'
      )}
      role="banner"
    >
      {/* Left slot */}
      <div className="flex w-10 items-center justify-start">
        {showBack ? (
          <button
            onClick={() => window.history.back()}
            className="tap-target inline-flex items-center justify-center rounded-md text-muted-foreground hover:text-text-verse"
            aria-label="Go back"
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={1.5} />
          </button>
        ) : (
          <button
            className="tap-target inline-flex items-center justify-center rounded-md text-muted-foreground hover:text-text-verse lg:hidden"
            aria-label="Open navigation menu"
            aria-expanded={false}
          >
            <Menu className="h-5 w-5" strokeWidth={1.5} />
          </button>
        )}
      </div>

      {/* Center slot */}
      <div className="flex-1 text-center">
        {title ? (
          <h1 className="font-sans text-sm font-medium text-text-verse">{title}</h1>
        ) : isReader && readingLabel ? (
          <h1 className="font-serif text-base font-semibold text-text-heading">
            {readingLabel}
          </h1>
        ) : (
          <span className="font-serif text-lg font-semibold text-primary">
            Super Saint Study Bible
          </span>
        )}
      </div>

      {/* Right slot */}
      <div className="flex w-10 items-center justify-end gap-1">
        {isReader && (
          <button
            className="tap-target inline-flex items-center justify-center rounded-md text-muted-foreground hover:text-text-verse"
            aria-label="Adjust font size"
          >
            <Type className="h-5 w-5" strokeWidth={1.5} />
          </button>
        )}
        <Link
          href="/settings"
          className="tap-target inline-flex items-center justify-center rounded-md text-muted-foreground hover:text-text-verse"
          aria-label="Settings"
        >
          <Settings className="h-5 w-5" strokeWidth={1.5} />
        </Link>
      </div>
    </header>
  );
}
