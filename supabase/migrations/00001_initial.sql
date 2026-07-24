-- ============================================================================
-- Super Saint Study Bible — Initial Database Migration (MVP)
-- ============================================================================
-- EXTENSIONS
-- ============================================================================
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================================================
-- 1. translations
-- ============================================================================
CREATE TABLE translations (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            TEXT NOT NULL,
    abbreviation    TEXT NOT NULL UNIQUE,
    publisher       TEXT,
    copyright_status TEXT,
    license         TEXT,
    attribution_text TEXT,
    source_url      TEXT,
    import_date     TIMESTAMPTZ,
    usage_limits    TEXT,
    is_active       BOOLEAN DEFAULT false,
    created_at      TIMESTAMPTZ DEFAULT now()
);

-- ============================================================================
-- 2. books
-- ============================================================================
CREATE TABLE books (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            TEXT NOT NULL,
    abbreviation    TEXT NOT NULL UNIQUE,
    testament       TEXT CHECK (testament IN ('OT', 'NT')),
    book_order      INT NOT NULL UNIQUE,
    chapters_count  INT NOT NULL
);

-- ============================================================================
-- 3. verses
-- ============================================================================
CREATE TABLE verses (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    translation_id  UUID NOT NULL REFERENCES translations(id) ON DELETE CASCADE,
    book_id         UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    chapter_number  INT NOT NULL,
    verse_number    INT NOT NULL,
    text            TEXT NOT NULL,
    created_at      TIMESTAMPTZ DEFAULT now(),
    CONSTRAINT uq_verse_ref UNIQUE (translation_id, book_id, chapter_number, verse_number)
);

CREATE INDEX idx_verses_lookup ON verses (translation_id, book_id, chapter_number, verse_number);
CREATE INDEX idx_verses_text_fts ON verses USING GIN (to_tsvector('english', text));

-- ============================================================================
-- 4. strongs_entries
-- ============================================================================
CREATE TABLE strongs_entries (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    strongs_number  TEXT NOT NULL UNIQUE,
    language        TEXT NOT NULL CHECK (language IN ('Hebrew', 'Greek')),
    original_word   TEXT NOT NULL,
    transliteration TEXT,
    pronunciation   TEXT,
    definition      TEXT NOT NULL,
    root_word       TEXT,
    pos             TEXT,
    etymology       TEXT,
    created_at      TIMESTAMPTZ DEFAULT now()
);

-- ============================================================================
-- 5. word_mappings
-- ============================================================================
CREATE TABLE word_mappings (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    verse_id          UUID NOT NULL REFERENCES verses(id) ON DELETE CASCADE,
    strongs_id        UUID NOT NULL REFERENCES strongs_entries(id) ON DELETE CASCADE,
    english_word      TEXT NOT NULL,
    position_in_verse INT NOT NULL
);

CREATE INDEX idx_word_mappings_verse ON word_mappings (verse_id);
CREATE INDEX idx_word_mappings_strongs ON word_mappings (strongs_id);

-- ============================================================================
-- 6. cross_references
-- ============================================================================
CREATE TABLE cross_references (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_verse_id   UUID NOT NULL REFERENCES verses(id) ON DELETE CASCADE,
    target_verse_id   UUID NOT NULL REFERENCES verses(id) ON DELETE CASCADE,
    relationship_type TEXT,
    weight            FLOAT DEFAULT 0.5
);

CREATE INDEX idx_crossref_source ON cross_references (source_verse_id);
CREATE INDEX idx_crossref_target ON cross_references (target_verse_id);

-- ============================================================================
-- 7. user_profiles
-- ============================================================================
CREATE TABLE user_profiles (
    id                    UUID PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
    display_name          TEXT,
    avatar_url            TEXT,
    preferred_translation TEXT DEFAULT 'KJV',
    theme_preference      TEXT DEFAULT 'light' CHECK (theme_preference IN ('light', 'dark', 'sepia')),
    font_size             TEXT DEFAULT 'medium' CHECK (font_size IN ('small', 'medium', 'large')),
    created_at            TIMESTAMPTZ DEFAULT now(),
    updated_at            TIMESTAMPTZ DEFAULT now()
);

-- ============================================================================
-- 8. highlights
-- ============================================================================
CREATE TABLE highlights (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
    verse_id        UUID NOT NULL REFERENCES verses(id) ON DELETE CASCADE,
    color           TEXT DEFAULT '#FFD700',
    start_position  INT,
    end_position    INT,
    created_at      TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_highlights_user ON highlights (user_id);

-- ============================================================================
-- 9. bookmarks
-- ============================================================================
CREATE TABLE bookmarks (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
    verse_id    UUID NOT NULL REFERENCES verses(id) ON DELETE CASCADE,
    label       TEXT,
    created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_bookmarks_user ON bookmarks (user_id);

-- ============================================================================
-- 10. notes
-- ============================================================================
CREATE TABLE notes (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
    verse_id    UUID REFERENCES verses(id) ON DELETE SET NULL,
    content     TEXT NOT NULL,
    is_private  BOOLEAN DEFAULT true,
    created_at  TIMESTAMPTZ DEFAULT now(),
    updated_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_notes_user ON notes (user_id);

-- ============================================================================
-- 11. reading_history
-- ============================================================================
CREATE TABLE reading_history (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
    verse_id        UUID NOT NULL REFERENCES verses(id) ON DELETE CASCADE,
    translation_id  UUID REFERENCES translations(id) ON DELETE SET NULL,
    read_at         TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_reading_history_user ON reading_history (user_id);

-- ============================================================================
-- 12. user_studies
-- ============================================================================
CREATE TABLE user_studies (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
    title         TEXT NOT NULL,
    passage_ref   TEXT,
    content       JSONB DEFAULT '{}',
    study_type    TEXT,
    created_at    TIMESTAMPTZ DEFAULT now(),
    updated_at    TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_user_studies_user ON user_studies (user_id);

-- ============================================================================
-- 13. ai_conversations
-- ============================================================================
CREATE TABLE ai_conversations (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
    model_name  TEXT,
    created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_ai_conversations_user ON ai_conversations (user_id);

-- ============================================================================
-- 14. ai_messages
-- ============================================================================
CREATE TABLE ai_messages (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES ai_conversations(id) ON DELETE CASCADE,
    role            TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content         TEXT NOT NULL,
    citations       JSONB,
    tokens_used     INT,
    created_at      TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_ai_messages_conversation ON ai_messages (conversation_id);

-- ============================================================================
-- 15. ai_usage_logs
-- ============================================================================
CREATE TABLE ai_usage_logs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID REFERENCES auth.users ON DELETE SET NULL,
    model_name      TEXT,
    tokens_in       INT,
    tokens_out      INT,
    response_time_ms INT,
    estimated_cost  NUMERIC(10,6),
    success         BOOLEAN,
    error_message   TEXT,
    created_at      TIMESTAMPTZ DEFAULT now()
);

-- ============================================================================
-- 16. feature_flags
-- ============================================================================
CREATE TABLE feature_flags (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name        TEXT NOT NULL UNIQUE,
    description TEXT,
    is_enabled  BOOLEAN DEFAULT false,
    updated_at  TIMESTAMPTZ DEFAULT now()
);

-- ============================================================================
-- 17. admin_audit_logs
-- ============================================================================
CREATE TABLE admin_audit_logs (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id    UUID REFERENCES auth.users,
    action      TEXT NOT NULL,
    target_type TEXT,
    target_id   TEXT,
    details     JSONB,
    created_at  TIMESTAMPTZ DEFAULT now()
);

-- ============================================================================
-- ROW-LEVEL SECURITY
-- ============================================================================
ALTER TABLE user_profiles    ENABLE ROW LEVEL SECURITY;
ALTER TABLE highlights       ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmarks        ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes            ENABLE ROW LEVEL SECURITY;
ALTER TABLE reading_history  ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_studies     ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_messages      ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_usage_logs    ENABLE ROW LEVEL SECURITY;

-- Public-read tables
ALTER TABLE verses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Verses are publicly readable" ON verses FOR SELECT USING (true);

ALTER TABLE translations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Translations are publicly readable" ON translations FOR SELECT USING (true);

ALTER TABLE books ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Books are publicly readable" ON books FOR SELECT USING (true);

ALTER TABLE strongs_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Strongs entries are publicly readable" ON strongs_entries FOR SELECT USING (true);

ALTER TABLE word_mappings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Word mappings are publicly readable" ON word_mappings FOR SELECT USING (true);

ALTER TABLE cross_references ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Cross references are publicly readable" ON cross_references FOR SELECT USING (true);

-- ============================================================================
-- TRIGGERS
-- ============================================================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.user_profiles (id, display_name)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data ->> 'display_name', 'Bible Student')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION handle_new_user();

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_user_profiles_updated_at
    BEFORE UPDATE ON user_profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_notes_updated_at
    BEFORE UPDATE ON notes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_user_studies_updated_at
    BEFORE UPDATE ON user_studies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- FTS SEARCH FUNCTION
-- ============================================================================
CREATE OR REPLACE FUNCTION search_verses_fts(
    query_text TEXT,
    limit_count INT DEFAULT 20
)
RETURNS TABLE(
    verse_id UUID,
    text TEXT,
    reference TEXT,
    translation TEXT,
    rank REAL
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        v.id AS verse_id,
        v.text,
        b.name || ' ' || v.chapter_number::TEXT || ':' || v.verse_number::TEXT AS reference,
        t.abbreviation AS translation,
        ts_rank(to_tsvector('english', v.text), plainto_tsquery('english', query_text)) AS rank
    FROM verses v
    JOIN books b ON v.book_id = b.id
    JOIN translations t ON v.translation_id = t.id
    WHERE t.is_active = true
      AND to_tsvector('english', v.text) @@ plainto_tsquery('english', query_text)
    ORDER BY rank DESC
    LIMIT limit_count;
END;
$$ LANGUAGE plpgsql;
