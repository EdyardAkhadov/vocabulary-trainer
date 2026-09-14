import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type HighlightedWordTextProps = {
  text: string;
  word: string;
  languageCode?: string | null;
  className?: string;
};

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getSearchTerms(word: string, languageCode?: string | null) {
  const normalizedWord = word.trim().replace(/\s+/g, ' ');
  const terms = [normalizedWord];

  if (languageCode === 'en') {
    const withoutArticleOrInfinitive = normalizedWord.replace(/^(?:a|an|the|to)\s+/i, '').trim();

    if (withoutArticleOrInfinitive.length > 1 && withoutArticleOrInfinitive !== normalizedWord) {
      terms.push(withoutArticleOrInfinitive);
    }
  }

  return [...new Set(terms.filter((term) => term.length > 0))]
    .sort((left, right) => right.length - left.length);
}

function createWordPattern(word: string, languageCode?: string | null) {
  const alternatives = getSearchTerms(word, languageCode).map((term) => {
    const escapedTerm = escapeRegExp(term).replace(/\s+/g, '\\s+');
    const canHaveEnglishEnding = languageCode === 'en' && !term.includes(' ') && term.length > 2;

    return canHaveEnglishEnding ? `${escapedTerm}(?:s|es|ed|ing)?` : escapedTerm;
  });

  if (alternatives.length === 0) return null;

  return new RegExp(`(?<![\\p{L}\\p{N}])(?:${alternatives.join('|')})(?![\\p{L}\\p{N}])`, 'giu');
}

export function HighlightedWordText({
  text,
  word,
  languageCode = null,
  className,
}: HighlightedWordTextProps) {
  const pattern = createWordPattern(word, languageCode);

  if (!pattern) return <span className={className}>{text}</span>;

  const matches = [...text.matchAll(pattern)];

  if (matches.length === 0) return <span className={className}>{text}</span>;

  const content: ReactNode[] = [];
  let cursor = 0;

  matches.forEach((match, index) => {
    const matchIndex = match.index ?? 0;

    if (matchIndex > cursor) {
      content.push(text.slice(cursor, matchIndex));
    }

    content.push(
      <mark
        key={`${matchIndex}-${index}`}
        className="rounded-sm bg-brand/15 px-0.5 font-semibold text-brand ring-1 ring-brand/15 box-decoration-clone dark:bg-brand/20"
      >
        {match[0]}
      </mark>,
    );

    cursor = matchIndex + match[0].length;
  });

  if (cursor < text.length) {
    content.push(text.slice(cursor));
  }

  return <span className={cn('wrap-break-word', className)}>{content}</span>;
}
