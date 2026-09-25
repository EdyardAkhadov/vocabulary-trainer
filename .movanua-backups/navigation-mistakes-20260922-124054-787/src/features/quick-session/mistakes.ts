// Intersect with freshly loaded accessible words: deleted entries cannot reappear.
export function selectMistakes<T extends { id: string }>(
  words: T[],
  answers: { id: string; correct: boolean }[],
): T[] {
  const failed = new Set(answers.filter((a) => !a.correct).map((a) => a.id));
  const seen = new Set<string>();
  return words.filter((word) => {
    if (!failed.has(word.id) || seen.has(word.id)) return false;
    seen.add(word.id);
    return true;
  });
}
