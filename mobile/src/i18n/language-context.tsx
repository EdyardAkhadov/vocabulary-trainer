import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { APP_LANGUAGE_OPTIONS } from '../../../src/shared/i18n/app-language-options';
import { useSessionUser } from '../lib/session';
import { supabase } from '../lib/supabase';
import type { AppLanguage } from './translations';

function supported(value: unknown): AppLanguage | undefined {
  return APP_LANGUAGE_OPTIONS.find((item) => item.value === value)?.value;
}
function deviceLanguage() {
  try {
    return supported(Intl.DateTimeFormat().resolvedOptions().locale.split(/[-_]/)[0]) ?? 'en';
  } catch {
    return 'en';
  }
}
const Context = createContext<{
  language: AppLanguage;
  save: (value: AppLanguage) => Promise<void>;
} | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const user = useSessionUser();
  const key = 'movanua:interface-language:' + (user?.id ?? 'guest');
  const userId = user?.id;
  const fallback = supported(user?.user_metadata?.app_language) ?? deviceLanguage();
  const [selection, setSelection] = useState<{ key: string; value: AppLanguage }>();
  const version = useRef(0);
  const language = selection?.key === key ? selection.value : fallback;

  useEffect(() => {
    const request = ++version.current;
    let active = true;
    function apply(value: unknown) {
      const code = supported(value);
      if (active && request === version.current && code) setSelection({ key, value: code });
    }
    void (async () => {
      apply(await AsyncStorage.getItem(key).catch(() => null));
      if (!userId || request !== version.current) return;
      const { data } = await supabase
        .from('profiles')
        .select('app_language')
        .eq('user_id', userId)
        .maybeSingle();
      if (!active || request !== version.current) return;
      const value = supported(data?.app_language);
      if (value) {
        apply(value);
        await AsyncStorage.setItem(key, value);
      }
    })().catch(() => {});
    return () => {
      active = false;
    };
  }, [key, userId]);

  async function save(value: AppLanguage) {
    const request = ++version.current;
    if (userId) {
      const { data, error } = await supabase
        .from('profiles')
        .update({ app_language: value, updated_at: new Date().toISOString() })
        .eq('user_id', userId)
        .select('user_id')
        .maybeSingle();
      if (error) throw error;
      if (!data) {
        const result = await supabase.auth.updateUser({ data: { app_language: value } });
        if (result.error) throw result.error;
      }
      await AsyncStorage.setItem(key, value).catch(() => {});
    } else await AsyncStorage.setItem(key, value);
    if (request === version.current) setSelection({ key, value });
  }
  return <Context.Provider value={{ language, save }}>{children}</Context.Provider>;
}
export function useLanguagePreference() {
  const context = useContext(Context);
  if (!context) throw new Error('Missing LanguageProvider');
  return context;
}
export function useAppLanguage() {
  return useLanguagePreference().language;
}
