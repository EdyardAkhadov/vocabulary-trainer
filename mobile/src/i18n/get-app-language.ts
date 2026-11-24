import type { User } from '@supabase/supabase-js';
import { translations, type AppLanguage } from './translations';

export function getAppLanguage(user: User | null): AppLanguage {
  const code = user?.user_metadata?.app_language;
  return typeof code === 'string' && Object.hasOwn(translations, code)
    ? (code as AppLanguage)
    : 'en';
}
