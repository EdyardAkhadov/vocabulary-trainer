export function listeningWords<T extends { source_text: string; target_text: string }>(
  words: T[],
  pool: T[] = words,
): T[] {
  const meanings = new Map<string, Set<string>>();
  for (const word of pool) {
    const key = word.source_text.trim().toLocaleLowerCase();
    const values = meanings.get(key) ?? new Set<string>();
    values.add(word.target_text.trim().toLocaleLowerCase());
    meanings.set(key, values);
  }
  return words.filter(
    (w) =>
      w.source_text.trim() && meanings.get(w.source_text.trim().toLocaleLowerCase())?.size === 1,
  );
}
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
