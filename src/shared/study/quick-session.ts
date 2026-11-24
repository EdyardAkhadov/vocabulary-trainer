export type TrainingPriority = { is_due: boolean; due_at: string | null; is_new: boolean };
export type AnswerFormat = 'mixed' | 'choice' | 'written';
export const quickSessionSizes = [5, 10, 20];

export function selectSession<T extends { id: string }>(
  words: readonly T[],
  priorities: Record<string, TrainingPriority>,
  difficult: ReadonlySet<string>,
  size: number,
) {
  if (
    words.some(
      (word) =>
        typeof priorities[word.id]?.is_due !== 'boolean' ||
        typeof priorities[word.id]?.is_new !== 'boolean',
    )
  )
    throw new Error('Quick-session metadata unavailable');
  const count = quickSessionSizes.includes(size) ? size : 10;
  const rank = (id: string) =>
    priorities[id]?.is_due ? 0 : difficult.has(id) ? 1 : priorities[id]?.is_new ? 2 : 3;
  return words
    .filter((w) => rank(w.id) < 3)
    .sort(
      (a, b) =>
        rank(a.id) - rank(b.id) ||
        (rank(a.id) === 0
          ? Date.parse(priorities[a.id].due_at!) - Date.parse(priorities[b.id].due_at!)
          : 0) ||
        a.id.localeCompare(b.id),
    )
    .slice(0, count);
}

export function planFormats(ids: string[], format: AnswerFormat, uniqueAnswers: number) {
  const actual: AnswerFormat = uniqueAnswers < 4 ? 'written' : format;
  return {
    format: actual,
    written: ids.filter(
      (_, index) => actual === 'written' || (actual === 'mixed' && index % 2 === 1),
    ),
  };
}

// Intersect with freshly loaded accessible words: deleted entries cannot reappear.
export function selectMistakes<T extends { id: string }>(
  words: readonly T[],
  answers: readonly { id: string; correct: boolean }[],
): T[] {
  const failed = new Set(answers.filter((answer) => !answer.correct).map((answer) => answer.id));
  const seen = new Set<string>();
  return words.filter((word) => {
    if (!failed.has(word.id) || seen.has(word.id)) return false;
    seen.add(word.id);
    return true;
  });
}
