import { supabase } from '@/lib/supabase';
import type { WordEntry } from '@/entities/word-entry/api';
export type TrainingPriority = { is_due: boolean; due_at: string | null; is_new: boolean };
type Row = TrainingPriority & {
  id: string;
  word: WordEntry;
  topic_name: string;
  is_learned: boolean;
  is_difficult: boolean;
};
export async function getTestCollection(pair: string, topic: string | null = null) {
  const priorities: Record<string, TrainingPriority> = {};
  const words: WordEntry[] = [],
    learned = new Set<string>(),
    difficult = new Set<string>(),
    topics: Record<string, string> = {};
  let after: string | null = null;
  for (;;) {
    const { data, error } = await supabase.rpc('get_pair_test_words', {
      p_pair: pair,
      p_topic: topic,
      p_after: after,
    });
    if (error) throw error;
    const page = data as Row[];
    for (const row of page) {
      priorities[row.id] = { is_due: row.is_due, due_at: row.due_at, is_new: row.is_new };
      words.push(row.word);
      topics[row.word.topic_id] = row.topic_name;
      if (row.is_learned) learned.add(row.id);
      if (row.is_difficult) difficult.add(row.id);
    }
    if (page.length < 400) return { words, learned, difficult, topics, priorities };
    const cursor = page[page.length - 1].id;
    if (cursor === after) throw new Error('Invalid pagination cursor');
    after = cursor;
  }
}
