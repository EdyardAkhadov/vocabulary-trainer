import { getLearningDictionaryKey } from '../../../src/shared/knowledge-tree/dictionary-key';
import type { TopicWord } from '../features/WordDetails';
import { supabase } from './supabase';

export type DictionaryEntry = TopicWord & {
  topics: {
    id: string;
    name: string;
    language_pairs: {
      id: string;
      name: string;
      color_key: number | null;
      source_language_id: string | null;
      source_language_custom: string | null;
      language: { code: string; name: string } | null;
    };
  };
  study_progress: { is_learned: boolean }[];
};

export async function loadDictionary(
  userId: string,
  pairId: string | undefined,
  signal: AbortSignal,
) {
  const rows: DictionaryEntry[] = [];
  let cursor = '';
  for (;;) {
    let query = supabase
      .from('word_entries')
      .select(
        'id,source_text,target_text,meaning,transcription,pronunciation_locale,context_text,encounter_source,part_of_speech,example_text,example_translation,language_details,created_at,topics!inner(id,name,language_pairs!inner(id,name,color_key,source_language_id,source_language_custom,language:languages!source_language_id(code,name))),study_progress(is_learned)',
      )
      .eq('topics.language_pairs.user_id', userId)
      .eq('study_progress.user_id', userId)
      .order('id')
      .limit(400);
    if (pairId) query = query.eq('topics.language_pairs.id', pairId);
    if (cursor) query = query.gt('id', cursor);
    const { data, error } = await query.abortSignal(signal).returns<DictionaryEntry[]>();
    if (error) throw error;
    rows.push(...(data ?? []));
    if (!data || data.length < 400) return rows;
    cursor = data[data.length - 1].id;
  }
}

function normalize(text: string) {
  return text.trim().replace(/\s+/g, ' ').toLocaleLowerCase();
}
export function dictionaryGroups(
  rows: DictionaryEntry[],
  search: string,
  language: string,
  status: 'all' | 'learningOnly' | 'learnedOnly',
) {
  const query = normalize(search);
  const groups = new Map<string, DictionaryEntry[]>();
  for (const row of rows) {
    const pair = row.topics.language_pairs,
      key = getLearningDictionaryKey(pair);
    if (language && language !== key) continue;
    if (
      status !== 'all' &&
      row.study_progress.some((p) => p.is_learned) !== (status === 'learnedOnly')
    )
      continue;
    if (
      query &&
      !normalize(
        [
          row.source_text,
          row.target_text,
          row.meaning,
          row.transcription,
          row.context_text,
          row.encounter_source,
          row.example_text,
          row.example_translation,
          row.part_of_speech,
          row.topics.name,
          pair.name,
          ...(Array.isArray(row.language_details) ? row.language_details : []).flatMap((d) => [
            d?.label,
            d?.value,
          ]),
        ]
          .filter(Boolean)
          .join(' '),
      ).includes(query)
    )
      continue;
    const groupKey = JSON.stringify([key, normalize(row.source_text)]);
    const group = groups.get(groupKey);
    if (group) group.push(row);
    else groups.set(groupKey, [row]);
  }
  return [...groups].sort(([, a], [, b]) => a[0].source_text.localeCompare(b[0].source_text));
}
