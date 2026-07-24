'use client';

import { Type } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

type FontSize = 'sm' | 'md' | 'lg' | 'xl';
type ThemeMode = 'light' | 'dark' | 'sepia';

interface ReadingControlsProps {
  fontSize: FontSize;
  onFontSizeChange: (size: FontSize) => void;
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
  redLetter: boolean;
  onRedLetterToggle: () => void;
}

const fontSizes: { key: FontSize; label: string; className: string }[] = [
  { key: 'sm', label: 'A', className: 'text-xs' },
  { key: 'md', label: 'A', className: 'text-sm font-medium' },
  { key: 'lg', label: 'A', className: 'text-base font-semibold' },
  { key: 'xl', label: 'A', className: 'text-lg font-bold' },
];

const themes: { key: ThemeMode; label: string; icon: string }[] = [
  { key: 'light', label: 'Light', icon: '☀️' },
  { key: 'dark', label: 'Dark', icon: '🌙' },
  { key: 'sepia', label: 'Sepia', icon: '📜' },
];

export function ReadingControls({
  fontSize,
  onFontSizeChange,
  theme,
  onThemeChange,
  redLetter,
  onRedLetterToggle,
}: ReadingControlsProps) {
  return (
    <div
      className="flex flex-wrap items-center gap-2"
      role="toolbar"
      aria-label="Reading controls"
    >
      {/* Font size */}
      <div className="flex items-center gap-0.5 rounded-lg border border-border bg-surface p-0.5">
        {fontSizes.map((fs) => (
          <button
            key={fs.key}
            onClick={() => onFontSizeChange(fs.key)}
            className={cn(
              'tap-target flex h-8 w-8 items-center justify-center rounded font-serif transition-colors',
              fontSize === fs.key
                ? 'bg-secondary/20 text-secondary-foreground shadow-sm'
                : 'text-muted-foreground hover:text-text-verse hover:bg-surface-alt'
            )}
            aria-label={`Font size: ${fs.key}`}
            aria-pressed={fontSize === fs.key}
          >
            <span className={fs.className}>{fs.label}</span>
          </button>
        ))}
      </div>

      {/* Theme toggle — segmented control */}
      <div className="flex items-center gap-0.5 rounded-lg border border-border bg-surface p-0.5">
        {themes.map((t) => (
          <button
            key={t.key}
            onClick={() => onThemeChange(t.key)}
            className={cn(
              'tap-target flex h-8 items-center gap-1 rounded px-2.5 text-xs font-medium transition-colors',
              theme === t.key
                ? 'bg-secondary/20 text-secondary-foreground shadow-sm'
                : 'text-muted-foreground hover:text-text-verse hover:bg-surface-alt'
            )}
            aria-label={`${t.label} theme`}
            aria-pressed={theme === t.key}
          >
            <span className="text-sm leading-none">{t.icon}</span>
            <span className="hidden sm:inline">{t.label}</span>
          </button>
        ))}
      </div>

      {/* Red letter toggle */}
      <button
        onClick={onRedLetterToggle}
        className={cn(
          'tap-target flex h-8 w-8 items-center justify-center rounded-lg border transition-colors',
          redLetter
            ? 'border-accent bg-accent/10 text-accent'
            : 'border-border bg-surface text-muted-foreground hover:text-accent hover:border-accent/50'
        )}
        aria-label="Toggle red-letter text"
        aria-pressed={redLetter}
      >
        <Type className="h-4 w-4" strokeWidth={1.5} />
      </button>
    </div>
  );
}
