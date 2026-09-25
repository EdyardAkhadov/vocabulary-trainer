import { supabase } from '@/lib/supabase';
export function localDayBounds(now = new Date()) {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start: start.toISOString(), end: end.toISOString() };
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
export function readGoal(userId: string) {
  try {
    const value = Number(localStorage.getItem(`movanua:daily-goal:${userId}`));
    return [5, 10, 20].includes(value) ? value : 10;
  } catch {
    return 10;
  }
}
