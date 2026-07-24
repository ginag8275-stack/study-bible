'use client';

import { AiChat } from '@/components/ai/AiChat';
import type { Citation } from '@/lib/ai/types';

interface AiChatClientProps {
  welcomeMessage: string;
}

const SUGGESTED_TOPICS = [
  'Explain John 1:1',
  'What does "logos" mean?',
  'Who wrote the Gospel of John?',
  'What does it mean to be born again?',
  'Tell me about the Samaritan woman',
  'What happened at the pool of Bethesda?',
];

export function AiChatClient({ welcomeMessage }: AiChatClientProps) {
  const handleSendMessage = async (
    message: string
  ): Promise<{ content: string; citations: Citation[] }> => {
    const response = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: message }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to get response');
    }

    const data = await response.json();
    return {
      content: data.content,
      citations: data.citations || [],
    };
  };

  return (
    <AiChat
      welcomeMessage={welcomeMessage}
      onSendMessage={handleSendMessage}
      suggestedTopics={SUGGESTED_TOPICS}
    />
  );
}
