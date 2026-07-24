'use client';

import { useMemo } from 'react';
import { PassageStudy } from '@/components/study/PassageStudy';
import { getChapterVerses, formatReference } from '@/lib/bible/utils';
import { getPassageStudy } from '@/lib/bible/passage-study-data';
import type { VerseData } from '@/lib/bible/data';
import type { PassageStudyData } from '@/lib/bible/passage-study-data';

interface PassageStudyPageClientProps {
  book: string;
  chapter: number;
}

export function PassageStudyPageClient({
  book,
  chapter,
}: PassageStudyPageClientProps) {
  // All data is static in the MVP, so useMemo provides the synchronous data
  const verses: VerseData[] = useMemo(
    () => getChapterVerses(book, chapter),
    [book, chapter]
  );

  const studyData: PassageStudyData | null = useMemo(
    () => getPassageStudy(book, chapter),
    [book, chapter]
  );

  const reference = useMemo(() => formatReference(book, chapter), [book, chapter]);

  return (
    <PassageStudy
      book={book}
      chapter={chapter}
      reference={reference}
      verses={verses}
      studyData={studyData}
    />
  );
}
