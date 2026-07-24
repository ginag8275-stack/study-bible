/**
 * Provider-neutral AI interface for Super Saint Study Bible.
 *
 * MVP ships with a seed demo provider (no API key required).
 * Paid providers (OpenAI, Anthropic, Groq) are pre-wired for future activation
 * when credentials are supplied via environment variables.
 */

// ─── Domain Types (re-exported from types.ts for convenience) ────────────────

import type { AiProvider, AiConversation, AiResponse, AiMessage } from './types';
import { createSeedProvider } from './seed-provider';
export type { Citation, AiMessage, AiConversation, AiResponse, AiProvider } from './types';

// ─── Provider Config Registry ────────────────────────────────────────────────

export interface ProviderConfig {
  id: string;
  name: string;
  requiresApiKey: boolean;
}

/**
 * All registered providers (available for the user to select once
 * multiple providers are configured).
 */
export const PROVIDER_CONFIGS: ProviderConfig[] = [
  { id: 'seed-demo', name: 'Demo AI', requiresApiKey: false },
];

// ─── Provider Factory ────────────────────────────────────────────────────────

/**
 * Return the active AiProvider based on the AI_PROVIDER env var.
 * Falls back to the seed demo provider when no real provider is configured.
 */
export function getAiProvider(): AiProvider {
  const providerId = process.env.AI_PROVIDER || 'seed-demo';

  switch (providerId) {
    case 'openai':
      return createOpenAIProvider();
    case 'anthropic':
      return createAnthropicProvider();
    case 'groq':
      return createGroqProvider();
    case 'seed-demo':
    default:
      return createSeedProvider();
  }
}

// ─── Real Provider Implementations (pre-wired, inactive without keys) ────────

function createOpenAIProvider(): AiProvider {
  return {
    id: 'openai',
    name: 'OpenAI',
    requiresApiKey: true,
    async sendMessage(
      conversation: AiConversation,
      userMessage: string
    ): Promise<AiResponse> {
      const apiKey = process.env.OPENAI_API_KEY;
      if (!apiKey) throw new Error('OPENAI_API_KEY is not configured');

      const messages: AiMessage[] = [
        ...conversation.messages,
        { role: 'user', content: userMessage },
      ];

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: process.env.AI_MODEL || 'gpt-4o-mini',
          messages,
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return {
        content: data.choices[0].message.content,
        citations: [],
        tokensUsed:
          (data.usage?.prompt_tokens || 0) + (data.usage?.completion_tokens || 0),
        modelName: data.model,
      };
    },
  };
}

function createAnthropicProvider(): AiProvider {
  return {
    id: 'anthropic',
    name: 'Anthropic',
    requiresApiKey: true,
    async sendMessage(
      conversation: AiConversation,
      userMessage: string
    ): Promise<AiResponse> {
      const apiKey = process.env.ANTHROPIC_API_KEY;
      if (!apiKey) throw new Error('ANTHROPIC_API_KEY is not configured');

      const systemMsg = conversation.messages.find((m) => m.role === 'system');
      const otherMsgs = conversation.messages.filter((m) => m.role !== 'system');

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: process.env.AI_MODEL || 'claude-3-haiku-20240307',
          system: systemMsg?.content || '',
          messages: [
            ...otherMsgs.map((m) => ({ role: m.role, content: m.content })),
            { role: 'user', content: userMessage },
          ],
          max_tokens: 1024,
        }),
      });

      if (!response.ok) {
        throw new Error(`Anthropic API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return {
        content: data.content[0].text,
        citations: [],
        tokensUsed:
          (data.usage?.input_tokens || 0) + (data.usage?.output_tokens || 0),
        modelName: data.model,
      };
    },
  };
}

function createGroqProvider(): AiProvider {
  return {
    id: 'groq',
    name: 'Groq',
    requiresApiKey: true,
    async sendMessage(
      conversation: AiConversation,
      userMessage: string
    ): Promise<AiResponse> {
      const apiKey = process.env.GROQ_API_KEY;
      if (!apiKey) throw new Error('GROQ_API_KEY is not configured');

      const messages: AiMessage[] = [
        ...conversation.messages,
        { role: 'user', content: userMessage },
      ];

      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: process.env.AI_MODEL || 'llama-3.1-8b-instant',
          messages,
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        throw new Error(`Groq API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return {
        content: data.choices[0].message.content,
        citations: [],
        tokensUsed:
          (data.usage?.prompt_tokens || 0) + (data.usage?.completion_tokens || 0),
        modelName: data.model,
      };
    },
  };
}
