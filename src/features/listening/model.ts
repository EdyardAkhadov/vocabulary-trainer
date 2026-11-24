export { listeningWords } from '../../shared/speech/listening-words.ts';

export function listeningVoice<T extends { lang: string }>(
  voices: T[],
  locale: string | undefined,
  strict: boolean,
): T | null {
  if (!locale) return null;
  const normalize = (s: string) => s.toLowerCase().replaceAll('_', '-');
  const exact = voices.find((v) => normalize(v.lang) === normalize(locale));
  return (
    exact ??
    (!strict
      ? voices.find((v) => normalize(v.lang).split('-')[0] === normalize(locale).split('-')[0])
      : null) ??
    null
  );
}
