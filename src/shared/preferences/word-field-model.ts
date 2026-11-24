export type WordFieldPreferences = {
  transcription: boolean;
  meaning: boolean;
  partOfSpeech: boolean;
  examples: boolean;
  languageDetails: boolean;
  encounterSource: boolean;
};

export type WordFieldPreferenceKey = keyof WordFieldPreferences;

export const defaultWordFieldPreferences: WordFieldPreferences = {
  transcription: true,
  meaning: true,
  partOfSpeech: true,
  examples: true,
  languageDetails: true,
  encounterSource: true,
};

export type WordFieldPreferenceScope = 'list' | 'detail' | 'form';
export const defaultListFields: WordFieldPreferences = {
  transcription: true,
  meaning: false,
  partOfSpeech: false,
  examples: false,
  languageDetails: false,
  encounterSource: false,
};

export function defaultsForScope(scope: WordFieldPreferenceScope) {
  return scope === 'list' ? defaultListFields : defaultWordFieldPreferences;
}
export function preferenceStorageKey(scope: WordFieldPreferenceScope) {
  return scope === 'list' ? 'movanua.word-field-preferences.v1' : `movanua.word-field-preferences.${scope}.v1`;
}

export function parseWordFields(stored: string | null, scope: WordFieldPreferenceScope = 'list'): WordFieldPreferences {
  const defaults = defaultsForScope(scope);
  try {
    const parsed = JSON.parse(stored ?? "{}") as Partial<Record<WordFieldPreferenceKey, unknown>>;
    return Object.fromEntries(
      Object.entries(defaults).map(([key, defaultValue]) => [
        key,
        typeof parsed[key as WordFieldPreferenceKey] === 'boolean'
          ? parsed[key as WordFieldPreferenceKey]
          : defaultValue,
      ]),
    ) as WordFieldPreferences;
  } catch {
    return defaults;
  }
}
