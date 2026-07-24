'use client';

import { useState, useEffect, useCallback } from 'react';
import { useTheme } from 'next-themes';
import { useAuth } from '@/hooks/useAuth';
import { getItem, setItem, STORAGE_KEYS } from '@/lib/storage/localStorage';
import { TRANSLATION_PROVIDERS } from '@/lib/bible/translations';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/Button';
import {
  Sun,
  Moon,
  BookOpen,
  Type,
  Palette,
  Eye,
  ChevronDown,
  Download,
  Trash2,
  LogOut,
  AlertTriangle,
  X,
  Bookmark,
  Highlighter as HighlighterIcon,
  MessageSquare,
} from 'lucide-react';

// ============================================================================
// localStorage preference keys
// ============================================================================

const PREF_KEYS = {
  fontSize: 'sssb_fontSize',
  redLetter: 'sssb_redLetter',
  defaultTranslation: 'sssb_defaultTranslation',
  showVerseNumbers: 'sssb_showVerseNumbers',
} as const;

type FontSize = 'small' | 'medium' | 'large' | 'xlarge';

const FONT_SIZE_LABELS: Record<FontSize, string> = {
  small: 'Small',
  medium: 'Medium',
  large: 'Large',
  xlarge: 'X-Large',
};

const FONT_SIZES: FontSize[] = ['small', 'medium', 'large', 'xlarge'];

// ============================================================================
// Generic localStorage preference hook
// ============================================================================

function usePreference<T>(key: string, defaultValue: T): [T, (value: T) => void, boolean] {
  const [value, setValue] = useState<T>(defaultValue);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const stored = getItem<T>(key);
    if (stored !== null) {
      setValue(stored);
    }
    setLoaded(true);
  }, [key]);

  const update = useCallback(
    (newValue: T) => {
      setValue(newValue);
      setItem(key, newValue);
    },
    [key],
  );

  return [value, update, loaded];
}

// ============================================================================
// Sub-components
// ============================================================================

/** Segmented control: row of equal-width buttons, one active. */
function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: readonly { value: T; label: string; icon?: React.ReactNode }[];
  value: T;
  onChange: (v: T) => void;
  ariaLabel: string;
}) {
  return (
    <div className="inline-flex rounded-lg border border-border bg-surface-alt p-1" role="radiogroup" aria-label={ariaLabel}>
      {options.map((opt) => {
        const isActive = opt.value === value;
        return (
          <button
            key={opt.value}
            role="radio"
            aria-checked={isActive}
            onClick={() => onChange(opt.value)}
            className={cn(
              'tap-target flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
              isActive
                ? 'bg-surface text-text-verse shadow-sm'
                : 'text-muted-foreground hover:text-text-verse',
            )}
          >
            {opt.icon}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Toggle switch component. */
function ToggleSwitch({
  checked,
  onChange,
  disabled = false,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  label: string;
}) {
  return (
    <label
      className={cn(
        'flex cursor-pointer items-center gap-3',
        disabled && 'cursor-not-allowed opacity-50',
      )}
    >
      <button
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus focus-visible:ring-offset-2',
          checked ? 'bg-primary' : 'bg-muted',
        )}
      >
        <span
          className={cn(
            'pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow ring-0 transition-transform',
            checked ? 'translate-x-5' : 'translate-x-0',
          )}
        />
      </button>
      <span className="text-sm text-text-verse">{label}</span>
    </label>
  );
}

/** Section wrapper card with title. */
function SettingsSection({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn('rounded-lg border border-border bg-surface p-5', className)}>
      <h2 className="mb-4 font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

/** Row with label on left and control on right. */
function SettingRow({
  label,
  children,
  description,
}: {
  label: string;
  children: React.ReactNode;
  description?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <span className="text-sm font-medium text-text-verse">{label}</span>
        {description && (
          <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        )}
      </div>
      <div className="flex-shrink-0">{children}</div>
    </div>
  );
}

// ============================================================================
// Delete confirmation dialog
// ============================================================================

function DeleteConfirmDialog({
  open,
  onClose,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay p-4 animate-fade-in">
      <div
        className="w-full max-w-sm rounded-lg border border-border bg-surface p-6 shadow-xl animate-slide-up"
        role="alertdialog"
        aria-modal="true"
        aria-label="Delete account confirmation"
      >
        <div className="mb-4 flex items-start gap-3">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-destructive/10">
            <AlertTriangle className="h-5 w-5 text-destructive" />
          </div>
          <div>
            <h3 className="font-sans text-base font-semibold text-text-heading">
              Delete Your Data?
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Account deletion requires database connection. In demo mode, this will clear all your
              local data — highlights, bookmarks, notes, and preferences — from this browser.
              This action cannot be undone.
            </p>
          </div>
        </div>
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="tap-target rounded-md border border-border px-4 py-2 text-sm text-text-verse hover:bg-surface-alt transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="tap-target rounded-md bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground hover:opacity-90 transition-opacity"
          >
            Delete All Data
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// Reading History modal
// ============================================================================

function ReadingHistoryModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  // Read reading position from localStorage
  const pos = typeof window !== 'undefined' ? getItem<any>(STORAGE_KEYS.readingPosition) : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay p-4 animate-fade-in">
      <div className="w-full max-w-md rounded-lg border border-border bg-surface shadow-xl animate-slide-up">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h3 className="font-sans text-base font-semibold text-text-heading">
            Reading History
          </h3>
          <button
            onClick={onClose}
            className="tap-target rounded p-1 text-muted-foreground hover:text-text-verse transition-colors"
            aria-label="Close reading history"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-5">
          {pos ? (
            <div className="space-y-3">
              <div className="rounded-md bg-surface-alt p-3">
                <p className="text-sm font-medium text-text-verse">Current Position</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {pos.bookId ?? 'Unknown'} {pos.chapter ?? '?'}:{pos.verse ?? '?'}
                </p>
                {pos.updatedAt && (
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Last read: {new Date(pos.updatedAt).toLocaleString()}
                  </p>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Reading position is stored locally in your browser and syncs when you connect your account to the database.
              </p>
            </div>
          ) : (
            <div className="py-8 text-center">
              <BookOpen className="mx-auto mb-3 h-8 w-8 text-muted-foreground" strokeWidth={1.5} />
              <p className="text-sm text-muted-foreground">
                No reading history found. Start reading the Bible to track your position.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// Main Settings Page
// ============================================================================

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { signOut } = useAuth();

  // Preferences from localStorage
  const [fontSize, setFontSize] = usePreference<FontSize>(PREF_KEYS.fontSize, 'medium');
  const [redLetter, setRedLetter] = usePreference<boolean>(PREF_KEYS.redLetter, true);
  const [defaultTranslation, setDefaultTranslation] = usePreference<string>(
    PREF_KEYS.defaultTranslation,
    'kjv',
  );
  const [showVerseNumbers, setShowVerseNumbers] = usePreference<boolean>(
    PREF_KEYS.showVerseNumbers,
    true,
  );

  // Modals
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);

  // Export handler
  const handleExport = useCallback(() => {
    const keys = [
      STORAGE_KEYS.highlights,
      STORAGE_KEYS.bookmarks,
      STORAGE_KEYS.notes,
      STORAGE_KEYS.readingPosition,
      PREF_KEYS.fontSize,
      PREF_KEYS.redLetter,
      PREF_KEYS.defaultTranslation,
      PREF_KEYS.showVerseNumbers,
    ];

    const exportData: Record<string, unknown> = {
      exportedAt: new Date().toISOString(),
      version: '1.0.0',
    };

    for (const key of keys) {
      const fullKey = key.startsWith('sssb_') ? key : `sssb_${key}`;
      const raw = localStorage.getItem(fullKey);
      if (raw) {
        try {
          exportData[key] = JSON.parse(raw);
        } catch {
          exportData[key] = raw;
        }
      }
    }

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sssb-data-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, []);

  // Delete handler (demo mode: clear localStorage)
  const handleDeleteAll = useCallback(() => {
    try {
      const allKeys: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('sssb_')) {
          allKeys.push(key);
        }
      }
      for (const key of allKeys) {
        localStorage.removeItem(key);
      }
    } catch {
      // ignore
    }
    setDeleteDialogOpen(false);
    // Reload to reset all state
    window.location.reload();
  }, []);

  // Sign-out handler
  const handleSignOut = useCallback(async () => {
    await signOut();
  }, [signOut]);

  // Build translation options for dropdown
  const translationOptions = TRANSLATION_PROVIDERS.filter(
    (t) => t.id === 'kjv' || t.id === 'web' || t.id === 'asv',
  );

  return (
    <div className="mx-auto max-w-page">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="font-serif text-2xl font-bold text-text-heading">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Customize your Bible study experience.
        </p>
      </div>

      {/* Two-column layout: desktop row, mobile stacked */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* ================================================================
             LEFT COLUMN: READING
             ================================================================ */}
        <div className="space-y-6">
          <SettingsSection title="Reading">
            {/* Theme */}
            <SettingRow label="Theme">
              <SegmentedControl
                options={[
                  { value: 'light' as const, label: 'Light', icon: <Sun className="h-4 w-4" /> },
                  { value: 'sepia' as const, label: 'Sepia', icon: <BookOpen className="h-4 w-4" /> },
                  { value: 'dark' as const, label: 'Dark', icon: <Moon className="h-4 w-4" /> },
                ]}
                value={(theme as string) ?? 'light'}
                onChange={setTheme}
                ariaLabel="Reading theme"
              />
            </SettingRow>

            <hr className="border-border" />

            {/* Font Size */}
            <SettingRow label="Font Size">
              <SegmentedControl
                options={FONT_SIZES.map((s) => ({
                  value: s,
                  label: FONT_SIZE_LABELS[s],
                  icon: <Type className="h-4 w-4" />,
                }))}
                value={fontSize}
                onChange={setFontSize}
                ariaLabel="Scripture font size"
              />
            </SettingRow>

            <hr className="border-border" />

            {/* Red-Letter Text */}
            <SettingRow
              label="Red-Letter Text"
              description="Words of Christ shown in red."
            >
              <ToggleSwitch checked={redLetter} onChange={setRedLetter} label="Red-Letter Text" />
            </SettingRow>

            <hr className="border-border" />

            {/* Default Translation */}
            <SettingRow
              label="Default Translation"
              description="Your preferred Bible translation."
            >
              <div className="relative">
                <select
                  value={defaultTranslation}
                  onChange={(e) => setDefaultTranslation(e.target.value)}
                  className="tap-target appearance-none rounded-md border border-border bg-background px-3 py-2 pr-8 text-sm text-text-verse focus:outline-none focus:ring-2 focus:ring-border-focus"
                  aria-label="Default translation"
                >
                  {translationOptions.map((t) => (
                    <option
                      key={t.id}
                      value={t.id}
                      disabled={!t.isAvailable}
                    >
                      {t.name}
                      {t.id === 'kjv' ? '' : t.isAvailable ? '' : ' — coming soon'}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                />
              </div>
            </SettingRow>

            <hr className="border-border" />

            {/* Show Verse Numbers */}
            <SettingRow
              label="Show Verse Numbers"
              description="Display verse numbers inline with text."
            >
              <ToggleSwitch
                checked={showVerseNumbers}
                onChange={setShowVerseNumbers}
                label="Show Verse Numbers"
              />
            </SettingRow>
          </SettingsSection>
        </div>

        {/* ================================================================
             RIGHT COLUMN: ACCOUNT + DATA + Sign Out + Version
             ================================================================ */}
        <div className="space-y-6">
          {/* Account */}
          <SettingsSection title="Account">
            <div className="mb-3 rounded-md bg-surface-alt p-3 text-xs text-muted-foreground">
              Connect your account in the database to manage these settings.
            </div>

            {/* Display Name */}
            <div>
              <label htmlFor="displayName" className="block text-sm font-medium text-text-verse mb-1">
                Display Name
              </label>
              <input
                id="displayName"
                type="text"
                defaultValue="Bible Student"
                disabled
                className="w-full max-w-xs rounded-md border border-border bg-surface-alt px-3 py-2 text-sm text-muted-foreground cursor-not-allowed"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-text-verse mb-1">
                Email
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="email"
                  value="—"
                  disabled
                  className="w-full max-w-xs rounded-md border border-border bg-surface-alt px-3 py-2 text-sm text-muted-foreground cursor-not-allowed"
                />
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  Change →
                </span>
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-text-verse mb-1">
                Password
              </label>
              <span className="text-xs text-muted-foreground">
                Change →
              </span>
            </div>
          </SettingsSection>

          {/* Data */}
          <SettingsSection title="Data">
            {/* Reading History */}
            <SettingRow label="Reading History" description="Your current reading position.">
              <button
                onClick={() => setHistoryModalOpen(true)}
                className="tap-target rounded-md border border-border px-3 py-1.5 text-sm text-text-verse hover:bg-surface-alt transition-colors"
              >
                View
              </button>
            </SettingRow>

            <hr className="border-border" />

            {/* Export Data */}
            <SettingRow label="Export My Data" description="Download all your data as JSON.">
              <button
                onClick={handleExport}
                className="tap-target inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm text-text-verse hover:bg-surface-alt transition-colors"
              >
                <Download className="h-4 w-4" />
                Export
              </button>
            </SettingRow>

            <hr className="border-border" />

            {/* Delete Account */}
            <SettingRow
              label="Delete Account"
              description="Remove all your local data from this browser."
            >
              <button
                onClick={() => setDeleteDialogOpen(true)}
                className="tap-target inline-flex items-center gap-1.5 rounded-md border border-destructive/30 bg-transparent px-3 py-1.5 text-sm text-destructive hover:bg-destructive/10 transition-colors"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </button>
            </SettingRow>
          </SettingsSection>

          {/* Sign Out */}
          <Button variant="destructive" onClick={handleSignOut} className="w-full sm:w-auto">
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>

          {/* Version */}
          <p className="text-center text-xs text-muted-foreground sm:text-left">
            Super Saint Study Bible v1.0.0
          </p>
        </div>
      </div>

      {/* Modals */}
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDeleteAll}
      />
      <ReadingHistoryModal
        open={historyModalOpen}
        onClose={() => setHistoryModalOpen(false)}
      />
    </div>
  );
}
