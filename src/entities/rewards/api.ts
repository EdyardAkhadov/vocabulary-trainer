import { supabase } from '@/lib/supabase';
export type Rewards = {
  balance: number;
  alias: string;
  listed: boolean;
  badge: string;
  owned: string[];
  leaders: { alias: string; badge: string; words: number }[];
};
export async function getRewards(): Promise<Rewards> {
  const { data, error } = await supabase.rpc('get_rewards');
  if (error) throw error;
  return data as Rewards;
}
export async function setRewardProfile(alias: string, listed: boolean) {
  const { error } = await supabase.rpc('set_reward_profile', { p_alias: alias, p_listed: listed });
  if (error) throw error;
}
export async function buyBadge(badge: string) {
  const { error } = await supabase.rpc('buy_reward_badge', { p_badge: badge });
  if (error) throw error;
}
export async function startRewardTest(
  words: string[],
  mode: string,
  format: 'choice' | 'written' | 'mixed' = 'choice',
  writtenWords: string[] = [],
): Promise<string> {
  const { data, error } = await supabase.rpc(
    format === 'mixed'
      ? 'start_reward_mixed_test'
      : format === 'written'
        ? 'start_reward_written_test'
        : 'start_reward_test',
    { p_words: words, p_mode: mode, ...(format === 'mixed' ? { p_written: writtenWords } : {}) },
  );
  if (error) throw error;
  return data as string;
}
export async function answerRewardTest(
  test: string,
  word: string,
  answer: string,
): Promise<{ correct: boolean; earned: number }> {
  const { data, error } = await supabase.rpc('answer_reward_test', {
    p_test: test,
    p_word: word,
    p_answer: answer,
  });
  if (error) throw error;
  return data;
}
