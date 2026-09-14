import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function chooseHighlightNeedle(text: string, learningText: string) {
  const haystack = text.toLocaleLowerCase();
  const full = learningText.trim();

  if (full && haystack.includes(full.toLocaleLowerCase())) {
    return full;
  }

  const tokens = full.match(/[\p{L}\p{N}'’’-]+/gu) ?? [];
  return tokens
    .filter((token) => token.length >= 2 && haystack.includes(token.toLocaleLowerCase()))
    .sort((left, right) => right.length - left.length)[0] ?? '';
}

type HighlightedLearningTextProps = {
  text: string;
  learningText: string;
  highlightClassName?: string;
};

export function HighlightedLearningText({
  text,
  learningText,
  highlightClassName,
}: HighlightedLearningTextProps): ReactNode {
  const needle = chooseHighlightNeedle(text, learningText);

  if (!needle) {
    return text;
  }

  const matcher = new RegExp(`(${escapeRegExp(needle)})`, 'giu');
  const parts = text.split(matcher);
  const needleLower = needle.toLocaleLowerCase();

  return parts.map((part, index) => (
    part.toLocaleLowerCase() === needleLower
      ? <strong key={`${index}-${part}`} className={cn('font-bold', highlightClassName)}>{part}</strong>
      : part
  ));
}
