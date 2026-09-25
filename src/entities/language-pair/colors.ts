import type { LanguagePair } from './api';

export type PairColorKey = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

type PairColorStyle = {
  text: string;
  subtleText: string;
  border: string;
  softBackground: string;
  pageBackground: string;
  badge: string;
  dot: string;
};

const PAIR_COLOR_STYLES: Record<PairColorKey, PairColorStyle> = {
  0: {
    text: 'text-blue-700 dark:text-blue-300',
    subtleText: 'text-blue-700/80 dark:text-blue-300/90',
    border: 'border-l-blue-500',
    softBackground: 'bg-blue-500/[0.035] dark:bg-blue-400/[0.06]',
    pageBackground: 'bg-blue-500/[0.055] dark:bg-blue-400/[0.045]',
    badge: 'border-blue-500/25 bg-blue-500/10 text-blue-700 dark:text-blue-300',
    dot: 'bg-blue-500',
  },
  1: {
    text: 'text-violet-700 dark:text-violet-300',
    subtleText: 'text-violet-700/80 dark:text-violet-300/90',
    border: 'border-l-violet-500',
    softBackground: 'bg-violet-500/[0.035] dark:bg-violet-400/[0.06]',
    pageBackground: 'bg-violet-500/[0.055] dark:bg-violet-400/[0.045]',
    badge: 'border-violet-500/25 bg-violet-500/10 text-violet-700 dark:text-violet-300',
    dot: 'bg-violet-500',
  },
  2: {
    text: 'text-rose-700 dark:text-rose-300',
    subtleText: 'text-rose-700/80 dark:text-rose-300/90',
    border: 'border-l-rose-500',
    softBackground: 'bg-rose-500/[0.035] dark:bg-rose-400/[0.06]',
    pageBackground: 'bg-rose-500/[0.055] dark:bg-rose-400/[0.045]',
    badge: 'border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300',
    dot: 'bg-rose-500',
  },
  3: {
    text: 'text-amber-700 dark:text-amber-300',
    subtleText: 'text-amber-700/80 dark:text-amber-300/90',
    border: 'border-l-amber-500',
    softBackground: 'bg-amber-500/[0.04] dark:bg-amber-400/[0.06]',
    pageBackground: 'bg-amber-500/[0.065] dark:bg-amber-400/[0.045]',
    badge: 'border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300',
    dot: 'bg-amber-500',
  },
  4: {
    text: 'text-emerald-700 dark:text-emerald-300',
    subtleText: 'text-emerald-700/80 dark:text-emerald-300/90',
    border: 'border-l-emerald-500',
    softBackground: 'bg-emerald-500/[0.035] dark:bg-emerald-400/[0.06]',
    pageBackground: 'bg-emerald-500/[0.055] dark:bg-emerald-400/[0.045]',
    badge: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    dot: 'bg-emerald-500',
  },
  5: {
    text: 'text-cyan-700 dark:text-cyan-300',
    subtleText: 'text-cyan-700/80 dark:text-cyan-300/90',
    border: 'border-l-cyan-500',
    softBackground: 'bg-cyan-500/[0.035] dark:bg-cyan-400/[0.06]',
    pageBackground: 'bg-cyan-500/[0.055] dark:bg-cyan-400/[0.045]',
    badge: 'border-cyan-500/25 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300',
    dot: 'bg-cyan-500',
  },
  6: {
    text: 'text-orange-700 dark:text-orange-300',
    subtleText: 'text-orange-700/80 dark:text-orange-300/90',
    border: 'border-l-orange-500',
    softBackground: 'bg-orange-500/[0.035] dark:bg-orange-400/[0.06]',
    pageBackground: 'bg-orange-500/[0.055] dark:bg-orange-400/[0.045]',
    badge: 'border-orange-500/25 bg-orange-500/10 text-orange-700 dark:text-orange-300',
    dot: 'bg-orange-500',
  },
  7: {
    text: 'text-fuchsia-700 dark:text-fuchsia-300',
    subtleText: 'text-fuchsia-700/80 dark:text-fuchsia-300/90',
    border: 'border-l-fuchsia-500',
    softBackground: 'bg-fuchsia-500/[0.035] dark:bg-fuchsia-400/[0.06]',
    pageBackground: 'bg-fuchsia-500/[0.055] dark:bg-fuchsia-400/[0.045]',
    badge: 'border-fuchsia-500/25 bg-fuchsia-500/10 text-fuchsia-700 dark:text-fuchsia-300',
    dot: 'bg-fuchsia-500',
  },
};

export function normalizePairColorKey(value: number | null | undefined): PairColorKey {
  const normalized = Number.isFinite(value) ? Math.abs(Math.trunc(value ?? 0)) % 8 : 0;
  return normalized as PairColorKey;
}

export function getPairColorStyles(pairOrKey: LanguagePair | number | null | undefined) {
  const value =
    typeof pairOrKey === 'object' && pairOrKey !== null ? pairOrKey.color_key : pairOrKey;

  return PAIR_COLOR_STYLES[normalizePairColorKey(value)];
}

export function pickRandomPairColorKey(): PairColorKey {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const values = new Uint32Array(1);
    crypto.getRandomValues(values);
    return (values[0] % 8) as PairColorKey;
  }

  return Math.floor(Math.random() * 8) as PairColorKey;
}

export function pickPairColorKeyAvoiding(
  usedValues: Array<number | null | undefined>,
): PairColorKey {
  const used = new Set(usedValues.map(normalizePairColorKey));
  const available = (Object.keys(PAIR_COLOR_STYLES).map(Number) as PairColorKey[]).filter(
    (key) => !used.has(key),
  );

  if (available.length === 0) {
    return pickRandomPairColorKey();
  }

  const randomIndex = pickRandomPairColorKey() % available.length;
  return available[randomIndex];
}

export function colorKeyFromString(value: string): PairColorKey {
  let hash = 0;

  for (let index = 0; index < value.length; index += 1) {
    hash = ((hash << 5) - hash + value.charCodeAt(index)) | 0;
  }

  return normalizePairColorKey(hash);
}

/** Topic overrides are independent; NULL follows future changes to the pair. */
export function getTopicColorKey(
  topic: { color_key?: number | null } | null | undefined,
  pairKey: number | null | undefined,
): PairColorKey {
  return normalizePairColorKey(topic?.color_key ?? pairKey);
}

export function validateColorKey(value: number | null | undefined): void {
  if (value != null && (!Number.isInteger(value) || value < 0 || value > 7))
    throw new Error('Invalid palette index');
}
