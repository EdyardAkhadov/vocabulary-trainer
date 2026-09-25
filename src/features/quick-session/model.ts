import type { WordEntry } from '@/entities/word-entry/api';
import type { TrainingPriority } from '@/features/pair-tests/api';
export function selectSession(
  words: WordEntry[],
  priorities: Record<string, TrainingPriority>,
  difficult: Set<string>,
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
  const count = [5, 10, 20].includes(size) ? size : 10;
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
