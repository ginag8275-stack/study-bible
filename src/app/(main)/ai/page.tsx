import type { Metadata } from 'next';
import { AiChatClient } from './AiChatClient';
import { getWelcomeMessage } from '@/lib/ai/seed-provider';

export const metadata: Metadata = {
  title: 'AI Study Assistant — Super Saint Study Bible',
  description:
    'Ask questions about Scripture grounded in the Bible text. Explore John 1–5 with Strong\'s Concordance data.',
};

export default function AiPage() {
  const welcomeMessage = getWelcomeMessage();

  return (
    <div className="space-y-4">
      <div className="border-b border-border pb-4">
        <h1 className="font-serif text-2xl font-semibold text-text-heading">
          AI Study Assistant
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Ask questions about Scripture. All answers are grounded in the Bible text.
        </p>
      </div>

      <AiChatClient welcomeMessage={welcomeMessage} />
    </div>
  );
}
