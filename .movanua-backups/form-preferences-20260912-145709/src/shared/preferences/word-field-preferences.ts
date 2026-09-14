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

const STORAGE_KEY = 'movanua.word-field-preferences.v1';
const CHANGE_EVENT = 'movanua:word-field-preferences-change';

function readPreferences(): WordFieldPreferences {
  if (typeof window === 'undefined') {
    return defaultWordFieldPreferences;
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);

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

function persistPreferences(preferences: WordFieldPreferences) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    window.dispatchEvent(new CustomEvent<WordFieldPreferences>(CHANGE_EVENT, { detail: preferences }));
  } catch {
    // The preference still works for the current component when storage is unavailable.
  }
}

export function useWordFieldPreferences() {
  const [preferences, setPreferences] = useState<WordFieldPreferences>(readPreferences);

  useEffect(() => {
    function handleChange(event: Event) {
      const customEvent = event as CustomEvent<WordFieldPreferences>;
      setPreferences(customEvent.detail ?? readPreferences());
    }

    function handleStorage(event: StorageEvent) {
      if (event.key === STORAGE_KEY) {
        setPreferences(readPreferences());
      }
    }

    window.addEventListener(CHANGE_EVENT, handleChange);
    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener(CHANGE_EVENT, handleChange);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const setPreference = useCallback((key: WordFieldPreferenceKey, value: boolean) => {
    const next = { ...preferences, [key]: value };
    setPreferences(next);
    persistPreferences(next);
  }, [preferences]);

  const resetPreferences = useCallback(() => {
    const next = { ...defaultWordFieldPreferences };
    setPreferences(next);
    persistPreferences(next);
  }, []);

  return { preferences, setPreference, resetPreferences };
}
