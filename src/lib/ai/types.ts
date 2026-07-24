/**
 * Shared AI types — safe to import from client or server components.
 * No dependencies on server-only code or heavy data modules.
 */

/** A verse or definition citation grounding the AI response */
export interface Citation {
  /** Human-readable verse reference, e.g. "John 1:1" */
  reference: string;
  /** The full verse text */
  text: string;
  /** Translation abbreviation, e.g. "KJV" */
  source: string;
}

/** A single message in a conversation */
export interface AiMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

/** A conversation made up of messages */
export interface AiConversation {
  messages: AiMessage[];
}

/** The structured response from an AI provider */
export interface AiResponse {
  /** The assistant's prose answer */
  content: string;
  /** Verses & definitions the answer draws from */
  citations: Citation[];
  /** Estimated tokens consumed (0 for seed provider) */
  tokensUsed: number;
  /** Identifier of the underlying model */
  modelName: string;
}

/** AI provider interface */
export interface AiProvider {
  /** Human-readable label shown in the UI, e.g. "Demo AI" */
  name: string;
  /** Unique slug, e.g. "seed-demo" */
  id: string;
  /** Whether this provider needs an API key */
  requiresApiKey: boolean;
  /**
   * Send a user message in the context of an existing conversation.
   */
  sendMessage(conversation: AiConversation, userMessage: string): Promise<AiResponse>;
  /** Optional — generate embeddings for a text */
  embed?(text: string): Promise<number[]>;
}
