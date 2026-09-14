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

  if (normalizedPreferredLocale) {
    return normalizedPreferredLocale;
  }

  const normalizedCode = languageCode?.trim().toLocaleLowerCase();

  if (normalizedCode && SPEECH_LOCALES[normalizedCode]) {
    return SPEECH_LOCALES[normalizedCode];
  }

  const normalizedName = languageName ? normalizeLanguageName(languageName) : '';
  const codeFromName = LANGUAGE_NAME_CODES[normalizedName];
  return codeFromName ? SPEECH_LOCALES[codeFromName] : undefined;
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

  if (locale) {
    utterance.lang = locale;

    const voices = window.speechSynthesis.getVoices();
    const exactVoice = voices.find((voice) => voice.lang.toLocaleLowerCase() === locale.toLocaleLowerCase());
    const languagePrefix = locale.split('-')[0]?.toLocaleLowerCase();
    const languageVoice = voices.find((voice) => voice.lang.toLocaleLowerCase().startsWith(`${languagePrefix}-`));
    const hasExplicitEnglishVariant = normalizeEnglishPronunciationLocale(options?.preferredLocale) !== null;
    utterance.voice = exactVoice ?? (hasExplicitEnglishVariant ? null : languageVoice ?? null);
  }

  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
  return utterance;
}

export function stopPronunciation() {
  if (isSpeechSynthesisAvailable()) {
    window.speechSynthesis.cancel();
  }
}
