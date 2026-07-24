'use client';

import { useState, useCallback } from 'react';
import { createBrowserClient } from '@/lib/supabase/client';
import type { StrongsEntry, WordMapping } from '@/lib/types/database';

interface WordStudyState {
  strongsEntry: StrongsEntry | null;
  mappings: WordMapping[];
  loading: boolean;
  error: string | null;
}

export function useWordStudy() {
  const [state, setState] = useState<WordStudyState>({
    strongsEntry: null,
    mappings: [],
    loading: false,
    error: null,
  });

  const supabase = createBrowserClient();

  const lookUpStrongs = useCallback(async (strongsId: string) => {
    setState((prev) => ({ ...prev, loading: true, error: null }));

    try {
      const { data: entry, error: entryError } = await supabase
        .from('strongs_entries')
        .select('*')
        .eq('id', strongsId)
        .single();

      if (entryError) throw entryError;

      const { data: mappings, error: mapError } = await supabase
        .from('word_mappings')
        .select('*')
        .eq('strongs_id', strongsId);

      if (mapError) throw mapError;

      setState({
        strongsEntry: entry,
        mappings: mappings || [],
        loading: false,
        error: null,
      });
    } catch (err) {
      setState((prev) => ({
        ...prev,
        error: err instanceof Error ? err.message : 'Failed to look up word',
        loading: false,
      }));
    }
  }, []);

  const lookUpWordAtPosition = useCallback(async (verseId: string, position: number) => {
    setState((prev) => ({ ...prev, loading: true, error: null }));

    try {
      const { data: mapping, error: mapError } = await supabase
        .from('word_mappings')
        .select('*, strongs_entries(*)')
        .eq('verse_id', verseId)
        .eq('position_in_verse', position)
        .single();

      if (mapError) throw mapError;

      if (mapping?.strongs_entries) {
        setState({
          strongsEntry: mapping.strongs_entries as unknown as StrongsEntry,
          mappings: [mapping as unknown as WordMapping],
          loading: false,
          error: null,
        });
      }
    } catch (err) {
      setState((prev) => ({
        ...prev,
        error: err instanceof Error ? err.message : 'Failed to look up word',
        loading: false,
      }));
    }
  }, []);

  const clearStudy = useCallback(() => {
    setState({ strongsEntry: null, mappings: [], loading: false, error: null });
  }, []);

  return {
    ...state,
    lookUpStrongs,
    lookUpWordAtPosition,
    clearStudy,
  };
}
