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
