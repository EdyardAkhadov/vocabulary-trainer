import { supabase } from '@/lib/supabase';

export type WordEncounter = {
  id: string;
  word_entry_id: string;
  context_text: string | null;
  encounter_source: string | null;
  encountered_at: string;
  is_initial: boolean;
  created_at: string;
};

export type WordEncounterInput = {
  contextText?: string | null;
  encounterSource?: string | null;
};

const encounterSelect =
  'id, word_entry_id, context_text, encounter_source, encountered_at, is_initial, created_at';

function normalizeOptional(value?: string | null) {
  return value?.trim() || null;
}

export async function getWordEncounters(wordEntryId: string): Promise<WordEncounter[]> {
  const { data, error } = await supabase
    .from('word_encounters')
    .select(encounterSelect)
    .eq('word_entry_id', wordEntryId)
    .order('encountered_at', { ascending: false });

  if (error) {
    throw error;
  }

  return data ?? [];
}

export async function createWordEncounter(
  wordEntryId: string,
  input: WordEncounterInput,
): Promise<WordEncounter> {
  const { data, error } = await supabase
    .from('word_encounters')
    .insert({
      word_entry_id: wordEntryId,
      context_text: normalizeOptional(input.contextText),
      encounter_source: normalizeOptional(input.encounterSource),
      is_initial: false,
    })
    .select(encounterSelect)
    .single();

  if (error) {
    throw error;
  }

  return data;
}
