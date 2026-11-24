import { getLearningDictionaryKey } from '../../../src/shared/knowledge-tree/dictionary-key';
import { supabase } from './supabase';
import type { StudyDirection } from './study';

type Pair = {
  id: string;
  name: string;
  source_language_id: string | null;
  source_language_custom: string | null;
  languages: { native_name: string; name: string } | null;
};
type Row = {
  id: string;
  source_text: string;
  target_text: string;
  topics: { language_pairs: Pair };
  study_progress: { is_learned: boolean }[];
  word_review_progress: { due_at: string; next_direction: StudyDirection }[];
};
export type ReviewCard = {
  id: string;
  source: string;
  target: string;
  direction: StudyDirection;
  due: number | null;
};
type Group = { key: string; name: string; cards: ReviewCard[] };

export async function loadDailyReviews(userId: string, signal: AbortSignal) {
  const groups = new Map<string, Group>();
  const now = Date.now();
  let cursor = '';
  for (;;) {
    let query = supabase
      .from('word_entries')
      .select(
        'id,source_text,target_text,topics!inner(language_pairs!inner(id,name,source_language_id,source_language_custom,languages!source_language_id(name,native_name))),study_progress(is_learned),word_review_progress(due_at,next_direction)',
      )
      .eq('topics.language_pairs.user_id', userId)
      .eq('study_progress.user_id', userId)
      .eq('word_review_progress.user_id', userId)
      .order('id')
      .limit(400);
    if (cursor) query = query.gt('id', cursor);
    const { data, error } = await query.abortSignal(signal).returns<Row[]>();
    if (error) throw error;
    for (const row of data ?? []) {
      const progress = row.word_review_progress[0];
      const due = progress ? Date.parse(progress.due_at) : null;
      if (row.study_progress.some((p) => p.is_learned) || (due !== null && due > now)) continue;
      const pair = row.topics.language_pairs,
        key = getLearningDictionaryKey(pair);
      const group = groups.get(key) ?? {
        key,
        name:
          pair.source_language_custom ||
          pair.languages?.native_name ||
          pair.languages?.name ||
          pair.name,
        cards: [],
      };
      group.cards.push({
        id: row.id,
        source: row.source_text,
        target: row.target_text,
        direction: progress?.next_direction ?? 'recognition',
        due,
      });
      groups.set(key, group);
    }
    if (!data || data.length < 400) break;
    cursor = data[data.length - 1].id;
  }
  for (const group of groups.values()) {
    const due = group.cards.filter((c) => c.due !== null).sort((a, b) => a.due! - b.due!);
    const fresh = group.cards.filter((c) => c.due === null).slice(0, 8);
    group.cards = [...due, ...fresh].slice(0, 30);
  }
  return [...groups.values()].sort((a, b) => b.cards.length - a.cards.length);
}
