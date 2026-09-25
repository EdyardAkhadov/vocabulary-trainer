import { supabase } from '@/lib/supabase';
export type ActivityDay = { date: string; words: number; tests: number };
export type Activity = {
  today: string;
  currentStreak: number;
  bestStreak: number;
  days: ActivityDay[];
};
export async function getActivity(): Promise<Activity> {
  const { data, error } = await supabase.rpc('get_activity_calendar');
  if (error) throw error;
  return data;
}
