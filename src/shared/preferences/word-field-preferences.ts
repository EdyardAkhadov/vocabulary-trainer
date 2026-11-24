import { useCallback, useEffect, useState } from 'react';

import { defaultsForScope, parseWordFields, preferenceStorageKey, type WordFieldPreferenceKey, type WordFieldPreferenceScope, type WordFieldPreferences } from './word-field-model';
export * from './word-field-model';

const CHANGE_EVENT = 'movanua:word-field-preferences-change';

function readPreferences(scope: WordFieldPreferenceScope): WordFieldPreferences {
  if (typeof window === 'undefined') {
    return defaultsForScope(scope);
  }

  try {
    return parseWordFields(window.localStorage.getItem(preferenceStorageKey(scope)), scope);
  } catch {
    return defaultsForScope(scope);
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
    const next = { ...defaultsForScope(scope) };
    setPreferences(next);
    persistPreferences(next, scope);
  }, [scope]);

  return { preferences, setPreference, resetPreferences };
}
