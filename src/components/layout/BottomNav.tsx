'use client';

import { BookOpen, Search, Home, Bookmark, MoreHorizontal, Star } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils/cn';

const navItems = [
  { href: '/', label: 'Reader', icon: Home },
  { href: '/search', label: 'Search', icon: Search },
  { href: '/compare', label: 'Books', icon: BookOpen },
  { href: '/highlights', label: 'Highlights', icon: Star },
  { href: '/study/passage/Genesis/1', label: 'Study', icon: Bookmark },
  { href: '/ai', label: 'AI', icon: MoreHorizontal },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-surface/95 backdrop-blur-sm lg:hidden"
      aria-label="Main navigation"
    >
      <div className="flex h-16 items-center justify-around px-2">
        {navItems.map((item) => {
          const isActive = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'tap-target flex flex-col items-center justify-center gap-0.5 rounded-md px-2 py-1',
                'transition-colors duration-150',
                isActive
                  ? 'text-secondary'
                  : 'text-muted-foreground hover:text-text-verse'
              )}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon className="h-5 w-5" strokeWidth={1.5} />
              <span className={cn('text-2xs font-medium', isActive && 'font-semibold')}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
