export type PairColorKey = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

export function normalizePairColorKey(value: number | null | undefined): PairColorKey {
  const normalized = Number.isFinite(value) ? Math.abs(Math.trunc(value ?? 0)) % 8 : 0;
  return normalized as PairColorKey;
}

export function getTopicColorKey(
  topic: { color_key?: number | null } | null | undefined,
  pairKey: number | null | undefined,
): PairColorKey {
  return normalizePairColorKey(topic?.color_key ?? pairKey);
}
