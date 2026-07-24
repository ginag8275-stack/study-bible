'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { CitationCard } from './CitationCard';
import type { Citation } from '@/lib/ai/types';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  citations?: Citation[];
}

interface AiChatProps {
  /** Initial welcome message shown when no messages exist */
  welcomeMessage: string;
  /** Called when the user sends a message; returns the assistant's response */
  onSendMessage: (message: string) => Promise<{
    content: string;
    citations: Citation[];
  }>;
  /** Suggested quick-start topics */
  suggestedTopics?: string[];
}

// ─── Typing Indicator ────────────────────────────────────────────────────────

function TypingDots() {
  return (
    <div className="flex items-center gap-1 px-1 py-0.5" aria-label="Assistant is typing">
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground/50 [animation-delay:0ms]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground/50 [animation-delay:150ms]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground/50 [animation-delay:300ms]" />
    </div>
  );
}

// ─── Component ───────────────────────────────────────────────────────────────

export function AiChat({
  welcomeMessage,
  onSendMessage,
  suggestedTopics = [],
}: AiChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom when messages change
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading, scrollToBottom]);

  // Send message handler
  const handleSend = useCallback(
    async (text?: string) => {
      const messageText = (text ?? input).trim();
      if (!messageText || loading) return;

      const userMsg: ChatMessage = { role: 'user', content: messageText };
      setMessages((prev) => [...prev, userMsg]);
      setInput('');
      setLoading(true);

      try {
        const response = await onSendMessage(messageText);
        const assistantMsg: ChatMessage = {
          role: 'assistant',
          content: response.content,
          citations: response.citations,
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content:
              "I'm sorry — I had trouble processing that question. Please try again.",
          },
        ]);
      } finally {
        setLoading(false);
        // Re-focus input after response
        setTimeout(() => inputRef.current?.focus(), 100);
      }
    },
    [input, loading, onSendMessage]
  );

  // Handle Enter key
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Handle quick-start topic click
  const handleTopicClick = (topic: string) => {
    handleSend(topic);
  };

  return (
    <div className="flex flex-col" style={{ height: 'calc(100vh - 10rem)' }}>
      {/* Messages area */}
      <div className="flex-1 space-y-4 overflow-y-auto pb-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center pt-4">
            {/* Welcome message bubble */}
            <div className="flex w-full justify-start animate-fade-in">
              <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-surface border border-border px-4 py-3.5 shadow-sm">
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-text-verse">
                  {welcomeMessage}
                </p>
              </div>
            </div>

            {/* Suggested topics */}
            {suggestedTopics.length > 0 && (
              <div className="mt-6 w-full">
                <p className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Try asking about
                </p>
                <div className="flex flex-wrap gap-2">
                  {suggestedTopics.map((topic) => (
                    <button
                      key={topic}
                      onClick={() => handleTopicClick(topic)}
                      disabled={loading}
                      className="inline-flex items-center rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-text-verse transition-colors hover:bg-secondary/10 hover:border-secondary disabled:opacity-50"
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            className={cn(
              'flex animate-fade-in',
              msg.role === 'user' ? 'justify-end' : 'justify-start'
            )}
          >
            <div
              className={cn(
                'max-w-[85%] rounded-2xl px-4 py-3 shadow-sm',
                msg.role === 'user'
                  ? 'rounded-br-md bg-primary text-primary-foreground'
                  : 'rounded-bl-md bg-surface border border-border text-text-verse'
              )}
            >
              <p className="whitespace-pre-wrap text-sm leading-relaxed">
                {msg.content}
              </p>

              {/* Citations */}
              {msg.citations && msg.citations.length > 0 && (
                <div className="mt-3 space-y-2 border-t border-border pt-2.5">
                  <p className="text-2xs font-medium text-muted-foreground uppercase tracking-wide">
                    Sources
                  </p>
                  {msg.citations.map((cite, j) => (
                    <CitationCard
                      key={j}
                      reference={cite.reference}
                      text={cite.text}
                      source={cite.source}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {loading && (
          <div className="flex justify-start animate-fade-in">
            <div className="rounded-2xl rounded-bl-md bg-surface border border-border px-4 py-3 shadow-sm">
              <TypingDots />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="border-t border-border pt-3">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question about Scripture..."
            className="flex-1 rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-text-verse placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-border-focus transition-shadow"
            maxLength={4000}
            disabled={loading}
            aria-label="Type your question"
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || loading}
            className="tap-target inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-30 transition-opacity"
            aria-label="Send message"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
            ) : (
              <Send className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>
        </div>
        <p className="mt-2 text-2xs text-muted-foreground text-center">
          AI responses are grounded in Scripture. Always verify with the Word.
        </p>
      </div>
    </div>
  );
}
