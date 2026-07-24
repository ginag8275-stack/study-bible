import type { Metadata } from 'next';
import { PassageStudyPageClient } from './client';

interface PassageStudyPageProps {
  params: { book: string; chapter: string };
}

export async function generateMetadata({
  params,
}: PassageStudyPageProps): Promise<Metadata> {
  const book = decodeURIComponent(params.book);
  const chapter = parseInt(params.chapter, 10);
  return {
    title: `${book} ${chapter} — Passage Study — Super Saint Study Bible`,
  };
}

export default function PassageStudyPage({ params }: PassageStudyPageProps) {
  const book = decodeURIComponent(params.book);
  const chapter = parseInt(params.chapter, 10);

  return <PassageStudyPageClient book={book} chapter={chapter} />;
}
