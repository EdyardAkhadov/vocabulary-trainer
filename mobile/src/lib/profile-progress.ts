import { localDayBounds } from '../../../src/shared/study/day-bounds';
import { supabase } from './supabase';

type Day = { date: string; words: number; tests: number };
type Calendar = { today: string; currentStreak: number; bestStreak: number; days: Day[] };

export async function loadProfileProgress(userId: string, signal: AbortSignal) {
  const { start, end } = localDayBounds();
  async function progress() {
    let cursor = '',
      answers = 0,
      correct = 0,
      learned = 0,
      studied = 0;
    const today = new Set<string>();
    for (;;) {
      let query = supabase
        .from('study_progress')
        .select('id,word_entry_id,times_seen,times_correct,is_learned,last_answered_at')
        .eq('user_id', userId)
        .order('id')
        .limit(400)
        .abortSignal(signal);
      if (cursor) query = query.gt('id', cursor);
      const { data, error } = await query;
      if (error) throw error;
      for (const row of data ?? []) {
        answers += row.times_seen ?? 0;
        correct += row.times_correct ?? 0;
        if (row.times_seen > 0) studied++;
        if (row.is_learned) learned++;
        const when = Date.parse(row.last_answered_at);
        if (when >= Date.parse(start) && when < Date.parse(end)) today.add(row.word_entry_id);
      }
      if (!data || data.length < 400) break;
      cursor = data[data.length - 1].id;
    }
    return {
      today,
      studied,
      learned,
      answers,
      accuracy: answers ? Math.round((100 * correct) / answers) : 0,
    };
  }
  async function reviews() {
    let cursor = '';
    const ids: string[] = [];
    for (;;) {
      let query = supabase
        .from('word_review_progress')
        .select('id,word_entry_id')
        .eq('user_id', userId)
        .gte('last_reviewed_at', start)
        .lt('last_reviewed_at', end)
        .order('id')
        .limit(400)
        .abortSignal(signal);
      if (cursor) query = query.gt('id', cursor);
      const { data, error } = await query;
      if (error) throw error;
      ids.push(...(data ?? []).map((row) => row.word_entry_id as string));
      if (!data || data.length < 400) return ids;
      cursor = data[data.length - 1].id;
    }
  }
  const [stats, reviewed, words, activity] = await Promise.all([
    progress(),
    reviews(),
    supabase.from('word_entries').select('id', { count: 'exact', head: true }).abortSignal(signal),
    supabase.rpc('get_activity_calendar').abortSignal(signal),
  ]);
  if (words.error) throw words.error;
  if (activity.error) throw activity.error;
  for (const id of reviewed) stats.today.add(id);
  return {
    ...stats,
    today: stats.today.size,
    words: words.count ?? 0,
    calendar: activity.data as Calendar,
  };
}
