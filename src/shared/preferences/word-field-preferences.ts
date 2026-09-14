import { useCallback, useEffect, useState } from 'react';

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
export function preferenceStorageKey(scope: WordFieldPreferenceScope) {
  return scope === 'list' ? 'movanua.word-field-preferences.v1' : `movanua.word-field-preferences.${scope}.v1`;
}
const CHANGE_EVENT = 'movanua:word-field-preferences-change';

function readPreferences(scope: WordFieldPreferenceScope): WordFieldPreferences {
  if (typeof window === 'undefined') {
    return defaultWordFieldPreferences;
  }

  try {
    const stored = window.localStorage.getItem(preferenceStorageKey(scope));

    if (!stored) {
      return defaultWordFieldPreferences;
    }

    const parsed = JSON.parse(stored) as Partial<Record<WordFieldPreferenceKey, unknown>>;
    return Object.fromEntries(
      Object.entries(defaultWordFieldPreferences).map(([key, defaultValue]) => [
        key,
        typeof parsed[key as WordFieldPreferenceKey] === 'boolean'
          ? parsed[key as WordFieldPreferenceKey]
          : defaultValue,
      ]),
    ) as WordFieldPreferences;
  } catch {
    return defaultWordFieldPreferences;
  }
}

function persistPreferences(preferences: WordFieldPreferences, scope: WordFieldPreferenceScope) {
  try {
    window.localStorage.setItem(preferenceStorageKey(scope), JSON.stringify(preferences));
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { scope, preferences } }));
  } catch {
    // The preference still works for the current component when storage is unavailable.
  }
}

export function useWordFieldPreferences(scope: WordFieldPreferenceScope = 'list') {
  const [preferences, setPreferences] = useState<WordFieldPreferences>(() => readPreferences(scope));

  useEffect(() => {
    function handleChange(event: Event) {
      const customEvent = event as CustomEvent<{ scope: WordFieldPreferenceScope; preferences: WordFieldPreferences }>;
      if (customEvent.detail?.scope === scope) setPreferences(customEvent.detail.preferences);
    }

    function handleStorage(event: StorageEvent) {
      if (event.key === preferenceStorageKey(scope) || event.key === null) {
        setPreferences(readPreferences(scope));
      }
    }

    window.addEventListener(CHANGE_EVENT, handleChange);
    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener(CHANGE_EVENT, handleChange);
      window.removeEventListener('storage', handleStorage);
    };
  }, [scope]);

  const setPreference = useCallback((key: WordFieldPreferenceKey, value: boolean) => {
    const next = { ...preferences, [key]: value };
    setPreferences(next);
    persistPreferences(next, scope);
  }, [preferences, scope]);

  const resetPreferences = useCallback(() => {
    const next = { ...defaultWordFieldPreferences };
    setPreferences(next);
    persistPreferences(next, scope);
  }, [scope]);

  return { preferences, setPreference, resetPreferences };
}
