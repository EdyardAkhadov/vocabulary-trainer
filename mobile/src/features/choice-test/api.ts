import { supabase } from '../../lib/supabase';
import type { TestDirection, TestWord } from './questions';
import type { AnswerFormat, TrainingPriority } from '../../../../src/shared/study/quick-session';

type CollectionRow = TrainingPriority & {
  id: string;
  word: TestWord;
  is_learned: boolean;
  is_difficult: boolean;
  topic_name: string;
};

export async function loadTestWords(pairId: string, topicId: string | null) {
  const words: TestWord[] = [];
  const learned = new Set<string>();
  const difficult = new Set<string>();
  const topicByWord = new Map<string, string>();
  const priorities: Record<string, TrainingPriority> = {};
  let after: string | null = null;

  for (;;) {
    const { data, error } = await supabase.rpc('get_pair_test_words', {
      p_pair: pairId,
      p_topic: topicId,
      p_after: after,
    });
    if (error) throw error;
    const page = data as CollectionRow[];
    for (const row of page) {
      words.push(row.word);
      if (row.is_learned) learned.add(row.id);
      if (row.is_difficult) difficult.add(row.id);
      if (!topicId) topicByWord.set(row.id, row.topic_name);
      priorities[row.id] = { is_due: row.is_due, due_at: row.due_at, is_new: row.is_new };
    }
    if (page.length < 400) return { words, learned, difficult, topicByWord, priorities };
    const cursor = page[page.length - 1].id;
    if (cursor === after) throw new Error('Invalid word pagination cursor');
    after = cursor;
  }
}

export async function loadChoiceTest(pairId: string, topicId: string | null, userId: string) {
  const [pair, topic, languages, collection] = await Promise.all([
    supabase
      .from('language_pairs')
      .select('name,source_language_id,target_language_id,source_language_custom,target_language_custom')
      .eq('id', pairId)
      .eq('user_id', userId)
      .single(),
    topicId ? supabase
      .from('topics')
      .select('name')
      .eq('id', topicId)
      .eq('language_pair_id', pairId)
      .single() : null,
    supabase.from('languages').select('id,name,native_name,code'),
    loadTestWords(pairId, topicId),
  ]);
  if (pair.error) throw pair.error;
  if (topic?.error) throw topic.error;
  if (languages.error) throw languages.error;

  const names = new Map(
    languages.data.map(({ id, name, native_name }) => [id, native_name || name]),
  );
  return {
    ...collection,
    title: (topic?.data?.name ?? pair.data.name) as string,
    sourceCode: languages.data.find(row => row.id === pair.data.source_language_id)?.code as string | undefined,
    sourceSpeechName: pair.data.source_language_custom || languages.data.find(row => row.id === pair.data.source_language_id)?.name as string | undefined,
    targetCode: languages.data.find(row => row.id === pair.data.target_language_id)?.code as string | undefined,
    targetSpeechName: pair.data.target_language_custom || languages.data.find(row => row.id === pair.data.target_language_id)?.name as string | undefined,
    source: pair.data.source_language_custom?.trim() || names.get(pair.data.source_language_id),
    target: pair.data.target_language_custom?.trim() || names.get(pair.data.target_language_id),
  };
}

export type TestData = Awaited<ReturnType<typeof loadChoiceTest>> & { userId: string };

export async function startChoiceTest(
  wordIds: string[],
  direction: TestDirection,
  format: AnswerFormat = 'choice',
  writtenIds: string[] = [],
): Promise<string> {
  const rpc = format === 'mixed' ? 'start_reward_mixed_test' : format === 'written' ? 'start_reward_written_test' : 'start_reward_test';
  const { data, error } = await supabase.rpc(rpc, {
    p_words: wordIds,
    p_mode: direction,
    ...(format === 'mixed' ? { p_written: writtenIds } : {}),
  });
  if (error) throw error;
  return data;
}

export async function gradeChoice(
  testId: string,
  wordId: string,
  answer: string,
): Promise<{ correct: boolean; earned: number }> {
  const { data, error } = await supabase.rpc('answer_reward_test', {
    p_test: testId,
    p_word: wordId,
    p_answer: answer,
  });
  if (error) throw error;
  return { correct: data.correct, earned: data.earned };
}
