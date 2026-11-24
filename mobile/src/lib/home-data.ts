import { localDayBounds } from '../../../src/shared/study/day-bounds';
import { supabase } from './supabase';
import { readRecentTopics } from './recent-topic';

export async function getHomeTopics(userId: string) {
  const recent = await readRecentTopics(userId);
  if (!recent.length) return [];
  const { data, error } = await supabase
    .from('topics')
    .select('id,name,language_pairs!inner(id,name,color_key,user_id)')
    .eq('language_pairs.user_id', userId)
    .in(
      'id',
      recent.map((item) => item.topicId),
    )
    .returns<
      {
        id: string;
        name: string;
        language_pairs: { id: string; name: string; color_key: number | null };
      }[]
    >();
  if (error) throw error;
  return recent.flatMap((item) =>
    (data ?? []).filter(
      (topic) => topic.id === item.topicId && topic.language_pairs.id === item.pairId,
    ),
  );
}
// Count each entry once across tests and SRS. Timestamp filters and keyset
// pagination avoid both cumulative-answer counts and the 1000-row API cap.
export async function getTodayReviewed(userId: string, now = new Date()) {
  const { start, end } = localDayBounds(now);
  async function read(table: string, column: string) {
    const ids: string[] = [];
    let cursor = '';
    for (;;) {
      let query = supabase
        .from(table)
        .select('id,word_entry_id')
        .eq('user_id', userId)
        .gte(column, start)
        .lt(column, end)
        .order('id')
        .limit(400);
      if (cursor) query = query.gt('id', cursor);
      const { data, error } = await query;
      if (error) throw error;
      const rows = data ?? [];
      ids.push(...rows.map((r) => r.word_entry_id as string));
      if (rows.length < 400) break;
      cursor = rows.at(-1)!.id;
    }
    return ids;
  }
  const [tests, reviews] = await Promise.all([
    read('study_progress', 'last_answered_at'),
    read('word_review_progress', 'last_reviewed_at'),
  ]);
  return new Set([...tests, ...reviews]).size;
}
