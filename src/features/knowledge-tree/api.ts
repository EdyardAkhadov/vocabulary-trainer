import { supabase } from '@/lib/supabase';
import type { LanguagePair } from '@/entities/language-pair/api';
import { loadTreeData } from '@/shared/knowledge-tree/load';

export function loadTree(pairs: LanguagePair[], signal: AbortSignal) {
  return loadTreeData(supabase, pairs, signal);
}
