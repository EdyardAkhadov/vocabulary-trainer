import { supabase } from '@/lib/supabase';
export type CatalogPack = {
  id: string;
  slug: string;
  source_code: string;
  level: string;
  title_key: string;
  version: number;
  word_count: number;
};
export type CatalogWord = {
  id: string;
  source_text: string;
  target_text: string;
  meaning: string;
  part_of_speech: string;
  transcription: string;
  pronunciation_locale: string;
  example_text: string;
  example_translation: string;
  source_note: string;
  version: number;
};
export type ImportResult = { topic_id: string; pair_id: string; added: number; skipped: number };
export type CatalogSearch = { supported: boolean; words: CatalogWord[] };
export async function getCatalogTranslationLanguages(): Promise<string[]> {
  const { data, error } = await supabase.rpc('list_catalog_translation_languages');
  if (error) throw error;
  return data as string[];
}
export async function searchCatalogWords(pair: string, query: string): Promise<CatalogSearch> {
  const { data, error } = await supabase.rpc('search_catalog_words', {
    p_pair: pair,
    p_query: query.trim(),
  });
  if (error) throw error;
  return data as CatalogSearch;
}
export async function listCatalog(target: string): Promise<CatalogPack[]> {
  const { data, error } = await supabase.rpc('list_catalog_packs', { p_target: target });
  if (error) throw error;
  return data as CatalogPack[];
}
export async function getCatalogWords(pack: string, target: string): Promise<CatalogWord[]> {
  const { data, error } = await supabase.rpc('get_catalog_pack', {
    p_pack: pack,
    p_target: target,
  });
  if (error) throw error;
  return data as CatalogWord[];
}
export async function importCatalog(input: {
  pack: string;
  pair: string;
  topic: string | null;
  name: string;
  target: string;
  request: string;
}): Promise<ImportResult> {
  const { data, error } = await supabase.rpc('import_catalog_pack', {
    p_pack: input.pack,
    p_pair: input.pair,
    p_topic: input.topic,
    p_name: input.name,
    p_target: input.target,
    p_request: input.request,
  });
  if (error) throw error;
  return data as ImportResult;
}
