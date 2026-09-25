import { supabase } from '@/lib/supabase';
export type Mission = {
  id: 'words' | 'test';
  count: number;
  target: number;
  points: number;
  claimed: boolean;
};
export type Missions = {
  day: string;
  streak: number;
  activeToday: boolean;
  resetsAt: string;
  quests: Mission[];
};
export async function getMissions(): Promise<Missions> {
  const { data, error } = await supabase.rpc('get_daily_missions');
  if (error) throw error;
  return data;
}
export async function claimMission(quest: Mission['id'], day: string): Promise<Missions> {
  const { data, error } = await supabase.rpc('claim_daily_mission', { p_quest: quest, p_day: day });
  if (error) throw error;
  return data;
}
