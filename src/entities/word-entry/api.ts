import { supabase } from '@/lib/supabase';
import {
  normalizeEnglishPronunciationLocale,
  type EnglishPronunciationLocale,
} from '@/shared/speech/pronunciation';

export type LanguageDetail = {
  label: string;
  value: string;
};

export type WordEntry = {
  id: string;
  topic_id: string;
  source_text: string;
  target_text: string;
  meaning: string | null;
  context_text: string | null;
  encounter_source: string | null;
  part_of_speech: string | null;
  transcription: string | null;
  pronunciation_locale: EnglishPronunciationLocale | null;
  example_text: string | null;
  example_translation: string | null;
  language_details: LanguageDetail[];
  ai_enriched_at: string | null;
  ai_provider: string | null;
  created_at: string;
  updated_at: string;
};

export type WordEntryInput = {
  sourceText: string;
  targetText: string;
  meaning?: string | null;
  contextText?: string | null;
  encounterSource?: string | null;
  partOfSpeech?: string | null;
  transcription?: string | null;
  pronunciationLocale?: EnglishPronunciationLocale | null;
  exampleText?: string | null;
  exampleTranslation?: string | null;
  languageDetails?: LanguageDetail[] | null;
  aiEnrichedAt?: string | null;
  aiProvider?: string | null;
};

const wordEntrySelect =
  'id, topic_id, source_text, target_text, meaning, context_text, encounter_source, part_of_speech, transcription, pronunciation_locale, example_text, example_translation, language_details, ai_enriched_at, ai_provider, created_at, updated_at';

function normalizeOptional(value?: string | null) {
  return value?.trim() || null;
}

export function normalizeLanguageDetails(value: unknown): LanguageDetail[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .flatMap((item) => {
      if (!item || typeof item !== 'object') {
        return [];
      }

      const record = item as Record<string, unknown>;
      const label = typeof record.label === 'string' ? record.label.trim().slice(0, 80) : '';
      const detailValue = typeof record.value === 'string' ? record.value.trim().slice(0, 220) : '';

      if (!label || !detailValue) {
        return [];
      }

      return [{ label, value: detailValue }];
    })
    .slice(0, 6);
}

export function areLanguageDetailsEqual(left: LanguageDetail[], right: LanguageDetail[]) {
  const normalizedLeft = normalizeLanguageDetails(left);
  const normalizedRight = normalizeLanguageDetails(right);

  if (normalizedLeft.length !== normalizedRight.length) {
    return false;
  }

  return normalizedLeft.every((item, index) => (
    item.label === normalizedRight[index]?.label
    && item.value === normalizedRight[index]?.value
  ));
}

function normalizeInput(input: WordEntryInput) {
  const sourceText = input.sourceText.trim();
  const targetText = input.targetText.trim();

  if (!sourceText || !targetText) {
    throw new Error('Both words are required');
  }

  const normalized: Record<string, string | null | LanguageDetail[]> = {
    source_text: sourceText,
    target_text: targetText,
    meaning: normalizeOptional(input.meaning),
    context_text: normalizeOptional(input.contextText),
    encounter_source: normalizeOptional(input.encounterSource),
  };

  if (input.partOfSpeech !== undefined) {
    normalized.part_of_speech = normalizeOptional(input.partOfSpeech);
  }

  if (input.transcription !== undefined) {
    normalized.transcription = normalizeOptional(input.transcription);
  }

  if (input.pronunciationLocale !== undefined) {
    normalized.pronunciation_locale = normalizeEnglishPronunciationLocale(input.pronunciationLocale);
  }

  if (input.exampleText !== undefined) {
    normalized.example_text = normalizeOptional(input.exampleText);
  }

  if (input.exampleTranslation !== undefined) {
    normalized.example_translation = normalizeOptional(input.exampleTranslation);
  }

  if (input.languageDetails !== undefined) {
    normalized.language_details = normalizeLanguageDetails(input.languageDetails);
  }

  if (input.aiEnrichedAt !== undefined) {
    normalized.ai_enriched_at = input.aiEnrichedAt;
  }

  if (input.aiProvider !== undefined) {
    normalized.ai_provider = normalizeOptional(input.aiProvider);
  }

  return normalized;
}

function normalizeWordEntry(row: unknown): WordEntry {
  const record = row as Omit<WordEntry, 'language_details' | 'pronunciation_locale'> & {
    language_details?: unknown;
    pronunciation_locale?: unknown;
  };

  return {
    ...record,
    language_details: normalizeLanguageDetails(record.language_details),
    pronunciation_locale: normalizeEnglishPronunciationLocale(record.pronunciation_locale),
  };
}

export async function getWordEntry(wordEntryId: string): Promise<WordEntry> {
  const { data, error } = await supabase
    .from('word_entries')
    .select(wordEntrySelect)
    .eq('id', wordEntryId)
    .single();

  if (error) {
    throw error;
  }

  return normalizeWordEntry(data);
}

export async function getWordEntries(topicId: string): Promise<WordEntry[]> {
  const { data, error } = await supabase
    .from('word_entries')
    .select(wordEntrySelect)
    .eq('topic_id', topicId)
    .order('created_at', { ascending: true });

  if (error) {
    throw error;
  }

  return (data ?? []).map(normalizeWordEntry);
}

export async function getWordEntriesForTopics(topicIds: string[]): Promise<WordEntry[]> {
  if (topicIds.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from('word_entries')
    .select(wordEntrySelect)
    .in('topic_id', topicIds)
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []).map(normalizeWordEntry);
}

export async function createWordEntry(
  topicId: string,
  sourceText: string,
  targetText: string,
  meaning: string | null,
  contextText: string | null = null,
  encounterSource: string | null = null,
): Promise<WordEntry> {
  return createWordEntryWithInput(topicId, {
    sourceText,
    targetText,
    meaning,
    contextText,
    encounterSource,
  });
}

export async function createWordEntryWithInput(
  topicId: string,
  input: WordEntryInput,
  catalog?: { entryId: string; requestId: string },
): Promise<WordEntry> {
  const normalized = normalizeInput(input);

  if (catalog) {
    const { data, error } = await supabase.rpc('create_catalog_word', {
      p_topic: topicId, p_entry: catalog.entryId, p_input: normalized, p_request: catalog.requestId,
    });
    if (error) throw error;
    return normalizeWordEntry(data);
  }

  const { data, error } = await supabase
    .from('word_entries')
    .insert({
      topic_id: topicId,
      ...normalized,
    })
    .select(wordEntrySelect)
    .single();

  if (error) {
    throw error;
  }

  return normalizeWordEntry(data);
}

export async function updateWordEntry(
  wordEntryId: string,
  sourceText: string,
  targetText: string,
  meaning: string | null,
  contextText: string | null = null,
  encounterSource: string | null = null,
  partOfSpeech: string | null = null,
  transcription: string | null = null,
  exampleText: string | null = null,
  exampleTranslation: string | null = null,
  languageDetails: LanguageDetail[] = [],
  pronunciationLocale: EnglishPronunciationLocale | null = null,
): Promise<WordEntry> {
  const normalized = normalizeInput({
    sourceText,
    targetText,
    meaning,
    contextText,
    encounterSource,
    partOfSpeech,
    transcription,
    pronunciationLocale,
    exampleText,
    exampleTranslation,
    languageDetails,
  });

  const { data, error } = await supabase
    .from('word_entries')
    .update(normalized)
    .eq('id', wordEntryId)
    .select(wordEntrySelect)
    .single();

  if (error) {
    throw error;
  }

  return normalizeWordEntry(data);
}

export async function deleteWordEntry(wordEntryId: string): Promise<void> {
  const { error } = await supabase.from('word_entries').delete().eq('id', wordEntryId);

  if (error) {
    throw error;
  }
}
