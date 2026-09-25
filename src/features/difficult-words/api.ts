import { supabase } from '@/lib/supabase';
export type DifficultWord = {
  id: string;
  source_text: string;
  target_text: string;
  topic_id: string;
  topic_name: string;
  pair_id: string;
  pair_name: string;
  correct_run: number;
};
export async function getDifficultPage(
  topic: string | null = null,
  after: string | null = null,
): Promise<DifficultWord[]> {
  const { data, error } = await supabase.rpc('get_difficult_words', {
    p_topic: topic,
    p_after: after,
  });
  if (error) throw error;
  return data;
}
export async function getDifficultIds(topic: string | null, pair?: string): Promise<Set<string>> {
  const ids = new Set<string>();
  let after: string | null = null;
  for (;;) {
    const page = await getDifficultPage(topic, after);
    for (const word of page) if (!pair || word.pair_id === pair) ids.add(word.id);
    if (page.length < 200) return ids;
    after = page[page.length - 1].id;
  }
}
