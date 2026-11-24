import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useSyncExternalStore } from 'react';
import type { CollectionSort } from '../../../src/shared/word-list/collection-sort';
import type { WordSort } from '../../../src/shared/word-list/word-sort';
import { defaultListFields, parseWordFields } from '../../../src/shared/preferences/word-field-model';
import { partOfSpeechValues } from '../i18n/word-form-translations';

function preference<T>(key: string, initial: T, decode: (raw: string) => T) {
  let current = initial;
  let edited = false;
  let loading: Promise<void> | undefined;
  let writes = Promise.resolve();
  const listeners = new Set<() => void>();
  function update(value: T) {
    current = value;
    listeners.forEach(notify => notify());
  }
  return {
    snapshot: () => current,
    subscribe(notify: () => void) {
      listeners.add(notify);
      return () => { listeners.delete(notify); };
    },
    load() {
      loading ??= AsyncStorage.getItem(key).then(raw => {
        if (!edited && raw !== null) update(decode(raw));
      }).catch(() => {});
    },
    save(value: T) {
      edited = true;
      update(value);
      writes = writes.then(() => AsyncStorage.setItem(key, JSON.stringify(value))).catch(() => {});
    },
  };
}

function scopedPreference<T>(name: string, initial: T, decode: (raw: string) => T) {
  const stores = new Map<string, ReturnType<typeof preference<T>>>();
  return function usePreference(scope: string) {
    let store = stores.get(scope);
    if (!store) {
      store = preference('movanua.list.v2.' + scope + '.' + name, initial, decode);
      stores.set(scope, store);
    }
    const value = useSyncExternalStore(store.subscribe, store.snapshot, store.snapshot);
    useEffect(() => { store.load(); }, [store]);
    return [value, store.save] as const;
  };
}

function choice<T extends string>(name: string, initial: T, options: readonly T[]) {
  return scopedPreference<T>(name, initial, raw => {
    const value: unknown = JSON.parse(raw);
    return options.find(option => option === value) ?? initial;
  });
}

export const useCollectionSort = choice<CollectionSort>('sort', 'newest', ['newest', 'oldest', 'name-asc', 'name-desc']);
export const useWordSort = choice<WordSort>('sort', 'newest', ['newest', 'oldest', 'source-asc', 'source-desc', 'translation-asc', 'translation-desc']);
export const useStatusFilter = choice('status', 'all', ['all', 'learningOnly', 'learnedOnly'] as const);
export const usePartFilter = choice<string>('part', 'all', ['all', ...partOfSpeechValues]);
export const useListFields = scopedPreference('fields', defaultListFields, parseWordFields);
export const useDailyGoal = scopedPreference<number>('daily-goal', 10, raw => {
  const value = Number(raw);
  return [5,10,20].includes(value) ? value : 10;
});
