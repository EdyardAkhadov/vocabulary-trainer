import { supabase } from '@/lib/supabase';
import { pickPairColorKeyAvoiding, validateColorKey, type PairColorKey } from './colors';

export type LanguagePair = {
  id: string;
  user_id: string;
  source_language_id: string | null;
  target_language_id: string | null;
  source_language_custom: string | null;
  target_language_custom: string | null;
  name: string;
  color_key: number;
  vocabulary_model_version: number;
  created_at: string;
};

export type LanguageSelection = {
  languageId: string | null;
  customName: string | null;
};

const pairSelect =
  'id, user_id, source_language_id, target_language_id, source_language_custom, target_language_custom, name, color_key, vocabulary_model_version, created_at';

function normalizeSelection(selection: LanguageSelection): LanguageSelection {
  const customName = selection.customName?.trim() || null;

  if (!selection.languageId && !customName) {
    throw new Error('Language is required');
  }

  if (selection.languageId && customName) {
    throw new Error('Choose a predefined language or enter a custom language, not both');
  }

  return {
    languageId: selection.languageId,
    customName,
  };
}

function selectionKey(selection: LanguageSelection) {
  return selection.languageId
    ? `id:${selection.languageId}`
    : `custom:${selection.customName?.trim().toLocaleLowerCase() ?? ''}`;
}

export async function getLanguagePairs(): Promise<LanguagePair[]> {
  const { data, error } = await supabase
    .from('language_pairs')
    .select(pairSelect)
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

  return data;
}

function normalizeComparableName(value: string) {
  return value.trim().replace(/\s+/g, ' ').toLocaleLowerCase();
}

export async function findLanguagePairNameDuplicate(name: string): Promise<LanguagePair | null> {
  const normalizedName = normalizeComparableName(name);

  if (!normalizedName) {
    return null;
  }

  const pairs = await getLanguagePairs();
  return pairs.find((pair) => normalizeComparableName(pair.name) === normalizedName) ?? null;
}

export async function getLanguagePair(pairId: string): Promise<LanguagePair> {
  const { data, error } = await supabase
    .from('language_pairs')
    .select(pairSelect)
    .eq('id', pairId)
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function createLanguagePair(
  source: LanguageSelection,
  target: LanguageSelection,
  name: string,
  selectedColor?: PairColorKey | null,
): Promise<LanguagePair> {
  validateColorKey(selectedColor);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('User is not authenticated');
  }

  const normalizedSource = normalizeSelection(source);
  const normalizedTarget = normalizeSelection(target);
  const trimmedName = name.trim();

  if (!trimmedName) {
    throw new Error('Language pair name cannot be empty');
  }

  if (selectionKey(normalizedSource) === selectionKey(normalizedTarget)) {
    throw new Error('Languages must be different');
  }

  const { data: existingColorRows } = await supabase
    .from('language_pairs')
    .select('color_key')
    .eq('user_id', user.id);

  const colorKey =
    selectedColor ??
    pickPairColorKeyAvoiding(
      (existingColorRows ?? []).map((row) => row.color_key as number | null),
    );

  const { data, error } = await supabase
    .from('language_pairs')
    .insert({
      user_id: user.id,
      source_language_id: normalizedSource.languageId,
      target_language_id: normalizedTarget.languageId,
      source_language_custom: normalizedSource.customName,
      target_language_custom: normalizedTarget.customName,
      name: trimmedName,
      color_key: colorKey,
      vocabulary_model_version: 2,
    })
    .select(pairSelect)
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function updateLanguagePair(
  pairId: string,
  source: LanguageSelection,
  target: LanguageSelection,
  name: string,
  selectedColor?: PairColorKey,
): Promise<LanguagePair> {
  validateColorKey(selectedColor);
  const normalizedSource = normalizeSelection(source);
  const normalizedTarget = normalizeSelection(target);
  const trimmedName = name.trim();

  if (!trimmedName) {
    throw new Error('Language pair name cannot be empty');
  }

  if (selectionKey(normalizedSource) === selectionKey(normalizedTarget)) {
    throw new Error('Languages must be different');
  }

  const { data, error } = await supabase
    .from('language_pairs')
    .update({
      ...(selectedColor === undefined ? {} : { color_key: selectedColor }),
      source_language_id: normalizedSource.languageId,
      target_language_id: normalizedTarget.languageId,
      source_language_custom: normalizedSource.customName,
      target_language_custom: normalizedTarget.customName,
      name: trimmedName,
      vocabulary_model_version: 2,
    })
    .eq('id', pairId)
    .select(pairSelect)
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function deleteLanguagePair(pairId: string): Promise<void> {
  const { error } = await supabase.from('language_pairs').delete().eq('id', pairId);

  if (error) {
    throw error;
  }
}
