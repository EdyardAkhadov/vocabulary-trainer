const SPEECH_LOCALES: Record<string, string> = {
  en: 'en-US',
  es: 'es-ES',
  fr: 'fr-FR',
  de: 'de-DE',
  it: 'it-IT',
  pt: 'pt-PT',
  zh: 'zh-CN',
  ja: 'ja-JP',
  ko: 'ko-KR',
  ar: 'ar-SA',
  hi: 'hi-IN',
  tr: 'tr-TR',
  pl: 'pl-PL',
  nl: 'nl-NL',
  ru: 'ru-RU',
  uk: 'uk-UA',
  id: 'id-ID',
  vi: 'vi-VN',
  th: 'th-TH',
  he: 'he-IL',
  cs: 'cs-CZ',
  ro: 'ro-RO',
  el: 'el-GR',
  sv: 'sv-SE',
  da: 'da-DK',
  no: 'nb-NO',
  fi: 'fi-FI',
  ga: 'ga-IE',
};

export const englishPronunciationLocales = ['en-GB', 'en-US'] as const;
export type EnglishPronunciationLocale = (typeof englishPronunciationLocales)[number];

export function normalizeEnglishPronunciationLocale(value: unknown): EnglishPronunciationLocale | null {
  return value === 'en-GB' || value === 'en-US' ? value : null;
}

export function isEnglishPronunciationLanguage(
  languageCode?: string | null,
  languageName?: string | null,
) {
  const normalizedCode = languageCode?.trim().toLocaleLowerCase();

  if (normalizedCode === 'en' || normalizedCode?.startsWith('en-')) {
    return true;
  }

  return languageName?.trim().toLocaleLowerCase() === 'english';
}

const LANGUAGE_NAME_CODES: Record<string, string> = {
  українська: 'uk', 'українська мова': 'uk', русский: 'ru', английский: 'en', англійська: 'en',
  español: 'es', français: 'fr', deutsch: 'de', italiano: 'it', português: 'pt', polski: 'pl',
  türkçe: 'tr', 日本語: 'ja', 한국어: 'ko', 中文: 'zh', العربية: 'ar', हिन्दी: 'hi',
  nederlands: 'nl', svenska: 'sv', suomi: 'fi', dansk: 'da', norsk: 'no', čeština: 'cs',
  română: 'ro', ελληνικά: 'el', עברית: 'he', ไทย: 'th', 'tiếng việt': 'vi', 'bahasa indonesia': 'id',
  english: 'en', spanish: 'es', french: 'fr', german: 'de', italian: 'it', portuguese: 'pt',
  chinese: 'zh', japanese: 'ja', korean: 'ko', arabic: 'ar', hindi: 'hi', turkish: 'tr',
  polish: 'pl', dutch: 'nl', russian: 'ru', ukrainian: 'uk', indonesian: 'id', vietnamese: 'vi',
  thai: 'th', hebrew: 'he', czech: 'cs', romanian: 'ro', greek: 'el', swedish: 'sv', danish: 'da',
  norwegian: 'no', finnish: 'fi', irish: 'ga', gaeilge: 'ga',
};

function normalizeLanguageName(value: string) {
  return value.trim().toLocaleLowerCase();
}

export function resolveSpeechLocale(
  languageCode?: string | null,
  languageName?: string | null,
  preferredLocale?: string | null,
) {
  const normalizedPreferredLocale = normalizeEnglishPronunciationLocale(preferredLocale);

  const normalizedName = languageName ? normalizeLanguageName(languageName) : '';
  const code = languageCode?.trim() || (Object.hasOwn(LANGUAGE_NAME_CODES, normalizedName)
    ? LANGUAGE_NAME_CODES[normalizedName] : undefined);
  if (!code || !/^[a-z]{2,3}(?:[-_][a-z0-9]{2,8})*$/i.test(code)) return undefined;
  const tag = code.replaceAll('_', '-');
  if (normalizedPreferredLocale && /^en(?:-|$)/i.test(tag)) return normalizedPreferredLocale;
  return SPEECH_LOCALES[tag.toLowerCase()] ?? tag;
}

export function selectPronunciationVoice<T>(voices: readonly T[], languageOf: (voice: T) => string, requested?: string, strict = false) {
  if (!requested) return undefined;
  const normalize = (value: string) => value.replaceAll('_', '-').toLowerCase();
  const tag = normalize(requested);
  const exact = voices.find((voice) => normalize(languageOf(voice)) === tag);
  if (exact || strict) return exact;
  const [base] = tag.split('-');
  const script = tag.split('-').find((part) => part.length === 4);
  return voices.find((voice) => {
    const parts = normalize(languageOf(voice)).split('-');
    return parts[0] === base && (!script || parts.includes(script));
  });
}

export function isSpeechSynthesisAvailable() {
  return typeof window !== 'undefined'
    && 'speechSynthesis' in window
    && typeof window.SpeechSynthesisUtterance !== 'undefined';
}

export function speakPronunciation(
  text: string,
  options?: {
    languageCode?: string | null;
    languageName?: string | null;
    preferredLocale?: string | null;
    rate?: number;
  },
) {
  const trimmed = text.trim();

  if (!trimmed || !isSpeechSynthesisAvailable()) {
    return null;
  }

  const locale = resolveSpeechLocale(
    options?.languageCode,
    options?.languageName,
    options?.preferredLocale,
  );
  const utterance = new SpeechSynthesisUtterance(trimmed);
  utterance.rate = options?.rate ?? 0.9;

  const voice = selectPronunciationVoice(window.speechSynthesis.getVoices(), v => v.lang, locale,
    !!locale && locale === normalizeEnglishPronunciationLocale(options?.preferredLocale));
  if (!voice) return null;
  utterance.lang = voice.lang;
  utterance.voice = voice;

  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
  return utterance;
}

export function stopPronunciation() {
  if (isSpeechSynthesisAvailable()) {
    window.speechSynthesis.cancel();
  }
}
