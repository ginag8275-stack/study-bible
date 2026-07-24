/**
 * POST /api/ai/chat
 *
 * Stateless chat endpoint for the AI assistant.
 * Accepts the conversation so far (optional) and the new user message,
 * runs RAG retrieval + provider inference, caches the result, and
 * returns the assistant's response with citations.
 */

import { NextRequest, NextResponse } from 'next/server';
import { getAiProvider, type AiConversation } from '@/lib/ai/provider';
import type { AiResponse } from '@/lib/ai/types';
import { getCachedResponse, setCachedResponse } from '@/lib/ai/cache';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { messages = [], query } = body as {
      messages?: { role: 'user' | 'assistant'; content: string }[];
      query?: string;
    };

    if (!query || typeof query !== 'string' || query.trim().length === 0) {
      return NextResponse.json(
        { error: 'A query string is required.' },
        { status: 400 }
      );
    }

    const trimmedQuery = query.trim();

    // Check cache first
    const cached = getCachedResponse(trimmedQuery);
    if (cached) {
      return NextResponse.json(cached);
    }

    // Build conversation context from message history
    const conversation: AiConversation = {
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    };

    // Get the active provider
    const provider = getAiProvider();

    // Send to provider
    const response: AiResponse = await provider.sendMessage(conversation, trimmedQuery);

    // Cache the result
    setCachedResponse(trimmedQuery, response);

    return NextResponse.json(response);
  } catch (error) {
    console.error('AI chat error:', error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'An unexpected error occurred.',
      },
      { status: 500 }
    );
  }
}
