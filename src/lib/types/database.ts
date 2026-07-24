// Database types — to be regenerated from Supabase CLI when DB is available.
// Placeholder types for MVP scaffolding.

export interface Database {
  public: {
    Tables: {
      translations: {
        Row: Translation;
        Insert: Omit<Translation, 'id' | 'created_at'>;
        Update: Partial<Omit<Translation, 'id'>>;
      };
      books: {
        Row: Book;
        Insert: Omit<Book, 'id'>;
        Update: Partial<Omit<Book, 'id'>>;
      };
      verses: {
        Row: Verse;
        Insert: Omit<Verse, 'id' | 'created_at'>;
        Update: Partial<Omit<Verse, 'id'>>;
      };
      strongs_entries: {
        Row: StrongsEntry;
        Insert: Omit<StrongsEntry, 'id' | 'created_at'>;
        Update: Partial<Omit<StrongsEntry, 'id'>>;
      };
      word_mappings: {
        Row: WordMapping;
        Insert: Omit<WordMapping, 'id'>;
        Update: Partial<Omit<WordMapping, 'id'>>;
      };
      cross_references: {
        Row: CrossReference;
        Insert: Omit<CrossReference, 'id'>;
        Update: Partial<Omit<CrossReference, 'id'>>;
      };
      user_profiles: {
        Row: UserProfile;
        Insert: Omit<UserProfile, 'created_at' | 'updated_at'>;
        Update: Partial<Omit<UserProfile, 'id'>>;
      };
      highlights: {
        Row: Highlight;
        Insert: Omit<Highlight, 'id' | 'created_at'>;
        Update: Partial<Omit<Highlight, 'id'>>;
      };
      bookmarks: {
        Row: Bookmark;
        Insert: Omit<Bookmark, 'id' | 'created_at'>;
        Update: Partial<Omit<Bookmark, 'id'>>;
      };
      notes: {
        Row: Note;
        Insert: Omit<Note, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Note, 'id'>>;
      };
      reading_history: {
        Row: ReadingHistory;
        Insert: Omit<ReadingHistory, 'id' | 'read_at'>;
        Update: Partial<Omit<ReadingHistory, 'id'>>;
      };
      user_studies: {
        Row: UserStudy;
        Insert: Omit<UserStudy, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<UserStudy, 'id'>>;
      };
      ai_conversations: {
        Row: AiConversation;
        Insert: Omit<AiConversation, 'id' | 'created_at'>;
        Update: Partial<Omit<AiConversation, 'id'>>;
      };
      ai_messages: {
        Row: AiMessage;
        Insert: Omit<AiMessage, 'id' | 'created_at'>;
        Update: Partial<Omit<AiMessage, 'id'>>;
      };
      ai_usage_logs: {
        Row: AiUsageLog;
        Insert: Omit<AiUsageLog, 'id' | 'created_at'>;
        Update: Partial<Omit<AiUsageLog, 'id'>>;
      };
      feature_flags: {
        Row: FeatureFlag;
        Insert: Omit<FeatureFlag, 'id' | 'updated_at'>;
        Update: Partial<Omit<FeatureFlag, 'id'>>;
      };
      admin_audit_logs: {
        Row: AdminAuditLog;
        Insert: Omit<AdminAuditLog, 'id' | 'created_at'>;
        Update: Partial<Omit<AdminAuditLog, 'id'>>;
      };
    };
  };
}

// ============================================================================
// Domain types
// ============================================================================

export interface Translation {
  id: string;
  name: string;
  abbreviation: string;
  publisher: string | null;
  copyright_status: string | null;
  license: string | null;
  attribution_text: string | null;
  source_url: string | null;
  import_date: string | null;
  usage_limits: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Book {
  id: string;
  name: string;
  abbreviation: string;
  testament: 'OT' | 'NT';
  book_order: number;
  chapters_count: number;
}

export interface Verse {
  id: string;
  translation_id: string;
  book_id: string;
  chapter_number: number;
  verse_number: number;
  text: string;
  created_at: string;
}

export interface StrongsEntry {
  id: string;
  strongs_number: string;
  language: 'Hebrew' | 'Greek';
  original_word: string;
  transliteration: string | null;
  pronunciation: string | null;
  definition: string;
  root_word: string | null;
  pos: string | null;
  etymology: string | null;
  created_at: string;
}

export interface WordMapping {
  id: string;
  verse_id: string;
  strongs_id: string;
  english_word: string;
  position_in_verse: number;
}

export interface CrossReference {
  id: string;
  source_verse_id: string;
  target_verse_id: string;
  relationship_type: string | null;
  weight: number;
}

export interface UserProfile {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  preferred_translation: string;
  theme_preference: 'light' | 'dark' | 'sepia';
  font_size: 'small' | 'medium' | 'large';
  created_at: string;
  updated_at: string;
}

export interface Highlight {
  id: string;
  user_id: string;
  verse_id: string;
  color: string;
  start_position: number | null;
  end_position: number | null;
  created_at: string;
}

export interface Bookmark {
  id: string;
  user_id: string;
  verse_id: string;
  label: string | null;
  created_at: string;
}

export interface Note {
  id: string;
  user_id: string;
  verse_id: string | null;
  content: string;
  is_private: boolean;
  created_at: string;
  updated_at: string;
}

export interface ReadingHistory {
  id: string;
  user_id: string;
  verse_id: string;
  translation_id: string | null;
  read_at: string;
}

export interface UserStudy {
  id: string;
  user_id: string;
  title: string;
  passage_ref: string | null;
  content: Record<string, unknown>;
  study_type: string | null;
  created_at: string;
  updated_at: string;
}

export interface AiConversation {
  id: string;
  user_id: string;
  model_name: string | null;
  created_at: string;
}

export interface AiMessage {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  citations: unknown | null;
  tokens_used: number | null;
  created_at: string;
}

export interface AiUsageLog {
  id: string;
  user_id: string | null;
  model_name: string | null;
  tokens_in: number | null;
  tokens_out: number | null;
  response_time_ms: number | null;
  estimated_cost: number | null;
  success: boolean | null;
  error_message: string | null;
  created_at: string;
}

export interface FeatureFlag {
  id: string;
  name: string;
  description: string | null;
  is_enabled: boolean;
  updated_at: string;
}

export interface AdminAuditLog {
  id: string;
  admin_id: string | null;
  action: string;
  target_type: string | null;
  target_id: string | null;
  details: unknown | null;
  created_at: string;
}
