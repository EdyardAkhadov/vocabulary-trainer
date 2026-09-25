import { supabase } from '@/lib/supabase';
import type { AnimalArt } from '@/entities/zoo/api';
export type PetAvatar = { id: string; name: string; art: AnimalArt };
export async function getPetAvatar(): Promise<PetAvatar | null> {
  const { data, error } = await supabase.rpc('get_pet_avatar');
  if (error) throw error;
  return data;
}
export async function setPetAvatar(pet: string | null) {
  const { error } = await supabase.rpc('set_pet_avatar', { p_pet: pet });
  if (error) throw error;
}
