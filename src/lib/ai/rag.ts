/**
 * RAG (Retrieval-Augmented Generation) pipeline.
 *
 * Retrieves relevant Bible verses, Strong's definitions, and passage study
 * data from in-memory seed data — no database dependency in the MVP.
 * Returns ranked Citation[] for grounding the AI response.
 */

import { VERSES } from '@/lib/bible/data';
import { STRONGS_ENTRIES } from '@/lib/bible/strongs-data';
import { PASSAGE_STUDIES, type PassageStudyData } from '@/lib/bible/passage-study-data';
import { formatReference } from '@/lib/bible/utils';
import type { Citation } from './types';

// ─── Public API ──────────────────────────────────────────────────────────────

/**
 * Retrieve relevant context for a user query.
 * Searches verse text, Strong's entries, and passage study data.
 * Returns up to 5 ranked citations.
 */
export function retrieveContext(query: string): Citation[] {
  const q = query.toLowerCase().trim();
  const citations: { citation: Citation; score: number }[] = [];

  // 1. Search verse text (John 1–5)
  searchVerses(q, citations);

  // 2. Search Strong's entries
  searchStrongs(q, citations);

  // 3. Search passage study themes / keywords
  searchPassageStudies(q, citations);

  // Deduplicate by reference + text, keep highest score
  const seen = new Set<string>();
  const deduped: { citation: Citation; score: number }[] = [];
  for (const entry of citations) {
    const key = `${entry.citation.reference}|${entry.citation.text}`;
    if (!seen.has(key)) {
      seen.add(key);
      deduped.push(entry);
    }
  }

  // Sort by score descending, take top 5
  deduped.sort((a, b) => b.score - a.score);
  return deduped.slice(0, 5).map((e) => e.citation);
}

// ─── Search Helpers ──────────────────────────────────────────────────────────

function searchVerses(
  q: string,
  out: { citation: Citation; score: number }[]
): void {
  for (const bookId of Object.keys(VERSES)) {
    const book = VERSES[bookId];
    if (!book) continue;
    for (const chapterStr of Object.keys(book)) {
      const chapter = Number(chapterStr);
      const verses = book[chapter];
      if (!verses) continue;
      for (const verse of verses) {
        const verseLC = verse.text.toLowerCase();
        const ref = formatReference(bookId, chapter, verse.verse);

        // Score: exact phrase match > word matches
        let score = 0;
        if (verseLC.includes(q)) {
          score = 100 + (verse.text.length - verseLC.indexOf(q));
        } else {
          const words = q.split(/\s+/).filter((w) => w.length > 2);
          const matchCount = words.filter((w) => verseLC.includes(w)).length;
          if (matchCount > 0) {
            score = matchCount * 20;
          }
        }

        if (score > 0) {
          out.push({
            citation: {
              reference: ref,
              text: verse.text,
              source: 'KJV',
            },
            score,
          });
        }
      }
    }
  }
}

function searchStrongs(
  q: string,
  out: { citation: Citation; score: number }[]
): void {
  const words = q.split(/\s+/).filter((w) => w.length > 2);

  for (const [strongsNum, entry] of Object.entries(STRONGS_ENTRIES)) {
    const haystack = [
      entry.original_word,
      entry.transliteration,
      entry.definition,
      entry.root_word,
      entry.strongs_number,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    let score = 0;
    if (haystack.includes(q)) {
      score = 90;
    } else {
      const matchCount = words.filter((w) => haystack.includes(w)).length;
      if (matchCount > 0) score = matchCount * 25;
    }

    if (score > 0) {
      out.push({
        citation: {
          reference: `${entry.strongs_number} (${entry.original_word})`,
          text: `${entry.transliteration}: ${entry.definition}`,
          source: 'Strong',
        },
        score,
      });
    }
  }
}

function searchPassageStudies(
  q: string,
  out: { citation: Citation; score: number }[]
): void {
  const words = q.split(/\s+/).filter((w) => w.length > 2);

  for (const bookId of Object.keys(PASSAGE_STUDIES)) {
    const book = PASSAGE_STUDIES[bookId];
    if (!book) continue;
    for (const chapterStr of Object.keys(book)) {
      const chapter = Number(chapterStr);
      const study: PassageStudyData = book[chapter];
      if (!study) continue;

      const haystack = [
        study.context,
        ...study.themes,
        ...study.keyWords.map((kw) => `${kw.english} ${kw.original} ${kw.strongs}`),
        ...study.reflection,
      ]
        .join(' ')
        .toLowerCase();

      let score = 0;
      if (haystack.includes(q)) score = 70;
      else {
        const matchCount = words.filter((w) => haystack.includes(w)).length;
        if (matchCount > 0) score = matchCount * 15;
      }

      if (score > 0) {
        out.push({
          citation: {
            reference: `Study: ${formatReference(bookId, chapter)}`,
            text: study.context.slice(0, 200) + '…',
            source: 'SSSB Study',
          },
          score,
        });
      }
    }
  }
}

// ─── System Prompt Builder (kept for future real-provider use) ───────────────

/**
 * Build a system prompt with RAG context for grounding a real LLM.
 */
export function buildSystemPrompt(citations: Citation[], userQuery: string): string {
  const parts: string[] = [
    'You are a Bible study assistant for Super Saint Study Bible. Your purpose is to help users understand Scripture.',
    '',
    'GROUND RULES:',
    '- Answer ONLY from the provided Scripture context below.',
    '- If the question cannot be answered from the provided verses, say: "I\'m here to help you study the Bible. Could you rephrase your question to focus on Scripture?"',
    '- Do NOT generate or fabricate Bible verses. Only reference verses provided in the context.',
    '- When citing a verse, use the exact reference format provided (e.g., "John 3:16 (KJV)").',
    '- Be respectful, pastoral in tone, and doctrinally neutral.',
    '- Keep answers concise and grounded in the text.',
    '',
  ];

  if (citations.length > 0) {
    parts.push('RELEVANT SCRIPTURE / CONTEXT:');
    for (const cite of citations) {
      parts.push(`- ${cite.reference} (${cite.source}): "${cite.text}"`);
    }
    parts.push('');
  }

  parts.push(`USER QUESTION: ${userQuery}`);
  return parts.join('\n');
}
