import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { VerseDisplay, type VerseDisplayProps } from '@/components/reader/VerseDisplay';
import type { VerseData } from '@/lib/bible/data';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** A minimal set of John 1 verses for rendering tests */
const sampleVerses: VerseData[] = [
  { verse: 1, text: 'In the beginning was the Word, and the Word was with God, and the Word was God.' },
  { verse: 2, text: 'The same was in the beginning with God.' },
  { verse: 3, text: 'All things were made by him; and without him was not any thing made that was made.' },
];

function renderVerseDisplay(overrides: Partial<VerseDisplayProps> = {}) {
  const props: VerseDisplayProps = {
    bookId: 'John',
    chapter: 1,
    verses: sampleVerses,
    loading: false,
    error: null,
    ...overrides,
  };
  return render(<VerseDisplay {...props} />);
}

// ---------------------------------------------------------------------------
// Empty / No book state
// ---------------------------------------------------------------------------

describe('VerseDisplay — empty state', () => {
  it('shows "Open the Word" when no bookId is provided', () => {
    renderVerseDisplay({ bookId: '' });
    expect(screen.getByText('Open the Word')).toBeDefined();
  });

  it('shows instructional text in empty state', () => {
    renderVerseDisplay({ bookId: '' });
    expect(
      screen.getByText(/Select a book above/i)
    ).toBeDefined();
  });
});

// ---------------------------------------------------------------------------
// Loading state
// ---------------------------------------------------------------------------

describe('VerseDisplay — loading state', () => {
  it('shows a loading skeleton when loading is true', () => {
    renderVerseDisplay({ loading: true });
    // The skeleton has aria-label="Loading Scripture"
    const skeleton = screen.getByLabelText('Loading Scripture');
    expect(skeleton).toBeDefined();
  });

  it('renders 10 skeleton pulse rows', () => {
    const { container } = renderVerseDisplay({ loading: true });
    const pulses = container.querySelectorAll('.animate-pulse');
    expect(pulses.length).toBe(10);
  });
});

// ---------------------------------------------------------------------------
// Error state
// ---------------------------------------------------------------------------

describe('VerseDisplay — error state', () => {
  it('shows error message with role="alert"', () => {
    renderVerseDisplay({ error: 'Failed to load Scripture.' });
    const alert = screen.getByRole('alert');
    expect(alert).toBeDefined();
    expect(alert.textContent).toContain('Failed to load Scripture.');
  });
});

// ---------------------------------------------------------------------------
// Empty verses
// ---------------------------------------------------------------------------

describe('VerseDisplay — empty verses', () => {
  it('shows "No verses found" when verses array is empty', () => {
    renderVerseDisplay({ verses: [] });
    expect(screen.getByText('No verses found for this chapter.')).toBeDefined();
  });
});

// ---------------------------------------------------------------------------
// Verse rendering
// ---------------------------------------------------------------------------

describe('VerseDisplay — verse rendering', () => {
  it('renders verse numbers for each verse', () => {
    renderVerseDisplay();
    // Verse numbers are in <sup> elements with className "verse-number"
    expect(screen.getByText('1')).toBeDefined();
    expect(screen.getByText('2')).toBeDefined();
    expect(screen.getByText('3')).toBeDefined();
  });

  it('renders verse text content', () => {
    renderVerseDisplay();
    // Verse text is split into individual tappable word spans, so match
    // against the verse element's full text content.
    const verse1 = screen.getByLabelText('Verse 1');
    expect(verse1.textContent).toMatch(/In the beginning was the Word/);
  });

  it('renders each verse in a group with aria-label', () => {
    renderVerseDisplay();
    expect(screen.getByLabelText('Verse 1')).toBeDefined();
    expect(screen.getByLabelText('Verse 2')).toBeDefined();
    expect(screen.getByLabelText('Verse 3')).toBeDefined();
  });

  it('applies highlight class to selected verse', () => {
    const { container } = renderVerseDisplay({ highlightedVerse: 1 });
    const verseContainer = screen.getByLabelText('Verse 1');
    // The highlighted verse gets bg-highlight class
    expect(verseContainer.className).toContain('bg-highlight');
  });

  it('does not highlight non-selected verses', () => {
    const { container } = renderVerseDisplay({ highlightedVerse: 1 });
    const verse2 = screen.getByLabelText('Verse 2');
    expect(verse2.className).not.toContain('bg-highlight');
  });
});

// ---------------------------------------------------------------------------
// Verse tap interaction
// ---------------------------------------------------------------------------

describe('VerseDisplay — tap interaction', () => {
  it('calls onVerseTap when verse number is clicked', async () => {
    const onVerseTap = vi.fn();
    const user = userEvent.setup();
    renderVerseDisplay({ onVerseTap });

    const verseNumber = screen.getByLabelText('Select verse 1');
    await user.click(verseNumber);

    expect(onVerseTap).toHaveBeenCalledTimes(1);
    expect(onVerseTap).toHaveBeenCalledWith(1);
  });

  it('calls onWordTap when a word is clicked', async () => {
    const onWordTap = vi.fn();
    const user = userEvent.setup();
    renderVerseDisplay({ onWordTap });

    // Click on "beginning" (a word with a Strong's mapping)
    // The word buttons have aria-label "Study ..." or "Word: ..."
    const wordButtons = screen.getAllByRole('button');
    const wordWithStrongs = wordButtons.find(btn =>
      btn.getAttribute('aria-label')?.includes("Strong's")
    );
    expect(wordWithStrongs).toBeDefined();

    await user.click(wordWithStrongs!);
    expect(onWordTap).toHaveBeenCalledTimes(1);
  });

  it('onWordTap payload includes verseNumber, wordPosition, englishWord, strongsNumber', async () => {
    const onWordTap = vi.fn();
    const user = userEvent.setup();
    renderVerseDisplay({ onWordTap });

    // Find a word button that has Strong's data
    const wordButtons = screen.getAllByRole('button');
    const studyWord = wordButtons.find(btn =>
      btn.getAttribute('aria-label')?.includes("Strong's")
    );
    await user.click(studyWord!);

    const payload = onWordTap.mock.calls[0][0];
    expect(payload).toHaveProperty('verseNumber');
    expect(payload).toHaveProperty('wordPosition');
    expect(payload).toHaveProperty('englishWord');
    // strongsNumber is nullable (string | null)
    expect(payload).toHaveProperty('strongsNumber');
  });
});

// ---------------------------------------------------------------------------
// Keyboard accessibility
// ---------------------------------------------------------------------------

describe('VerseDisplay — keyboard accessibility', () => {
  it('verse numbers have tabIndex 0', () => {
    renderVerseDisplay();
    const verseNumber = screen.getByLabelText('Select verse 1');
    expect(verseNumber.getAttribute('tabIndex')).toBe('0');
  });

  it('verse numbers have aria-pressed reflecting selection state', () => {
    renderVerseDisplay({ highlightedVerse: 1 });
    const verse1 = screen.getByLabelText('Select verse 1');
    expect(verse1.getAttribute('aria-pressed')).toBe('true');

    const verse2 = screen.getByLabelText('Select verse 2');
    expect(verse2.getAttribute('aria-pressed')).toBe('false');
  });

  it('word tokens have tabIndex 0 for keyboard navigation', () => {
    renderVerseDisplay();
    const wordButtons = screen.getAllByRole('button');
    wordButtons.forEach(btn => {
      expect(btn.getAttribute('tabIndex')).toBe('0');
    });
  });
});

// ---------------------------------------------------------------------------
// Red-letter rendering
// ---------------------------------------------------------------------------

describe('VerseDisplay — red letter', () => {
  it('renders with redLetter=false by default (no red-letter class applied)', () => {
    const { container } = renderVerseDisplay({ redLetter: false });
    // The isWordRedLetter function always returns false in the stub
    // So no .red-letter class should appear
    const redLetterWords = container.querySelectorAll('.red-letter');
    expect(redLetterWords.length).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// Highlight colors
// ---------------------------------------------------------------------------

describe('VerseDisplay — highlight colors', () => {
  it('applies custom background color when chapterHighlights is provided', () => {
    const { container } = renderVerseDisplay({
      chapterHighlights: { 1: '#FFEB3B' },
    });
    const verse1 = screen.getByLabelText('Verse 1');
    expect(verse1.getAttribute('style')).toContain('background-color');
    // The component appends alpha 33 (20% opacity) to the hex for readability;
    // jsdom serializes #FFEB3B33 as rgba(255, 235, 59, 0.2).
    expect(verse1.getAttribute('style')).toContain('rgba(255, 235, 59');
  });

  it('shows highlight color indicator dot', () => {
    const { container } = renderVerseDisplay({
      chapterHighlights: { 2: '#FF5722' },
    });
    // The dot appears as a span with inline background-color style
    const verse2 = screen.getByLabelText('Verse 2');
    const dots = verse2.querySelectorAll('[aria-hidden="true"]');
    expect(dots.length).toBeGreaterThanOrEqual(1);
  });
});

// ---------------------------------------------------------------------------
// Verse action slot
// ---------------------------------------------------------------------------

describe('VerseDisplay — verse action slot', () => {
  it('renders action slot for highlighted verse', () => {
    const actionSlot = vi.fn((verseNum: number) => (
      <div data-testid={`action-${verseNum}`}>Actions for {verseNum}</div>
    ));
    renderVerseDisplay({ highlightedVerse: 1, verseActionSlot: actionSlot });
    expect(screen.getByText('Actions for 1')).toBeDefined();
  });

  it('does not render action slot for non-highlighted verse', () => {
    const actionSlot = vi.fn((verseNum: number) => (
      <div data-testid={`action-${verseNum}`}>Actions for {verseNum}</div>
    ));
    renderVerseDisplay({ highlightedVerse: 1, verseActionSlot: actionSlot });
    // Verse 2 is not highlighted, so no action slot for it
    expect(screen.queryByText('Actions for 2')).toBeNull();
  });
});
