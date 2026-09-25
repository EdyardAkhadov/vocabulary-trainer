import { supabase } from '@/lib/supabase';
export type Achievement = {
  id: string;
  kind: 'words' | 'tests' | 'streak' | 'pets';
  count: number;
  target: number;
  points: number;
  claimed: boolean;
};
export async function getAchievements(): Promise<Achievement[]> {
  const { data, error } = await supabase.rpc('get_achievements');
  if (error) throw error;
  return data;
}
export async function claimAchievement(id: string): Promise<Achievement[]> {
  const { data, error } = await supabase.rpc('claim_achievement', { p_achievement: id });
  if (error) throw error;
  return data;
}
