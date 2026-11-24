import type { AppLanguage } from './translations';

const displayLocale: Record<AppLanguage, string> = {
  en: 'en',
  ru: 'ru',
  uk: 'uk',
  de: 'de',
  es: 'es',
  fr: 'fr',
  it: 'it',
  pt: 'pt',
  pl: 'pl',
  tr: 'tr',
  zh: 'zh-Hans',
  ja: 'ja',
  ko: 'ko',
  ar: 'ar',
  hi: 'hi',
  ga: 'ga',
};

export function getLanguageName(
  languageCode: string,
  appLanguage: AppLanguage,
  fallback?: string,
): string {
  const irishNames: Record<string, string> = { en: 'Béarla', ru: 'Rúisis', uk: 'Úcráinis', de: 'Gearmáinis', es: 'Spáinnis', fr: 'Fraincis', it: 'Iodáilis', pt: 'Portaingéilis', pl: 'Polainnis', tr: 'Tuircis', zh: 'Sínis', ja: 'Seapáinis', ko: 'Cóiréis', ar: 'Araibis', hi: 'Hiondúis', ga: 'Gaeilge' };
  if (appLanguage === 'ga' && irishNames[languageCode.split('-')[0]]) return irishNames[languageCode.split('-')[0]];
  try {
    const displayNames = new Intl.DisplayNames([displayLocale[appLanguage], 'en'], {
      type: 'language',
    });

    return displayNames.of(languageCode) ?? fallback ?? languageCode;
  } catch {
    return fallback ?? languageCode;
  }
}
