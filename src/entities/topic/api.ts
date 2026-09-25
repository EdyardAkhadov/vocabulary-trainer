import { validateColorKey, type PairColorKey } from '@/entities/language-pair/colors';
import { supabase } from '@/lib/supabase';

export type Topic = {
  id: string;
  language_pair_id: string;
  name: string;
  color_key: number | null;
  created_at: string;
};

export async function getTopic(topicId: string): Promise<Topic> {
  const { data, error } = await supabase
    .from('topics')
    .select('id, language_pair_id, name, color_key, created_at')
    .eq('id', topicId)
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function getTopics(languagePairId: string): Promise<Topic[]> {
  const { data, error } = await supabase
    .from('topics')
    .select('id, language_pair_id, name, color_key, created_at')
    .eq('language_pair_id', languagePairId)
    .order('created_at', { ascending: true });

  if (error) {
    throw error;
  }

  return data;
}

function normalizeComparableName(value: string) {
  return value.trim().replace(/\s+/g, ' ').toLocaleLowerCase();
}

export async function findTopicNameDuplicate(
  languagePairId: string,
  name: string,
): Promise<Topic | null> {
  const normalizedName = normalizeComparableName(name);

  if (!normalizedName) {
    return null;
  }

  const topics = await getTopics(languagePairId);
  return topics.find((topic) => normalizeComparableName(topic.name) === normalizedName) ?? null;
}

export async function createTopic(
  languagePairId: string,
  name: string,
  colorKey: PairColorKey | null = null,
): Promise<Topic> {
  validateColorKey(colorKey);
  const trimmedName = name.trim();

  if (!trimmedName) {
    throw new Error('Topic name cannot be empty');
  }

  const { data, error } = await supabase
    .from('topics')
    .insert({
      language_pair_id: languagePairId,
      color_key: colorKey,
      name: trimmedName,
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function updateTopic(
  topicId: string,
  name: string,
  colorKey?: PairColorKey | null,
): Promise<Topic> {
  validateColorKey(colorKey);
  const trimmedName = name.trim();

  if (!trimmedName) {
    throw new Error('Topic name cannot be empty');
  }

  const { data, error } = await supabase
    .from('topics')
    .update({
      ...(colorKey === undefined ? {} : { color_key: colorKey }),
      name: trimmedName,
    })
    .eq('id', topicId)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function deleteTopic(topicId: string): Promise<void> {
  const { error } = await supabase.from('topics').delete().eq('id', topicId);

  if (error) {
    throw error;
  }
}
