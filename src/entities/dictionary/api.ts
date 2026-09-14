import { getLanguagePairs, type LanguagePair } from '@/entities/language-pair/api';
import { getLanguages } from '@/entities/language/api';
import { getTopics, type Topic } from '@/entities/topic/api';
import { getWordEntriesForTopics, type WordEntry } from '@/entities/word-entry/api';

export type DictionaryOccurrence = {
  wordEntry: WordEntry;
  pair: LanguagePair;
  topic: Topic;
};

export type DictionaryDataset = {
  pairs: LanguagePair[];
  topics: Topic[];
  occurrences: DictionaryOccurrence[];
};

export type DictionaryGroup = {
  key: string;
  learningText: string;
  occurrences: DictionaryOccurrence[];
};

const LEADING_ARTICLES_BY_LANGUAGE: Record<string, string[]> = {
  en: ['a', 'an', 'the'],
  es: ['el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas'],
  fr: ['le', 'la', 'les', 'un', 'une', 'des', 'l'],
  de: ['der', 'die', 'das', 'den', 'dem', 'des', 'ein', 'eine', 'einen', 'einem', 'einer', 'eines'],
  it: ['il', 'lo', 'la', 'i', 'gli', 'le', 'un', 'uno', 'una', 'l'],
  pt: ['o', 'a', 'os', 'as', 'um', 'uma', 'uns', 'umas'],
  nl: ['de', 'het', 'een'],
  ga: ['an', 'na'],
};

function normalizeLanguageName(value: string) {
  return value.trim().toLocaleLowerCase();
}

/**
 * A shared dictionary is keyed by the language being learned (language 1 / source).
 * Multiple pairs such as Russian → English and Spanish → English therefore stay
 * separate, while English → Russian and English → Spanish are merged into one
 * English vocabulary dictionary.
 */
export function getLearningDictionaryKey(pair: LanguagePair) {
  if (pair.source_language_id) {
    return `id:${pair.source_language_id}`;
  }

  const customName = pair.source_language_custom?.trim();

  if (!customName) {
    return `pair:${pair.id}`;
  }

  return `custom:${normalizeLanguageName(customName)}`;
}

export function normalizeDictionaryWord(value: string) {
  return value.trim().replace(/\s+/g, ' ').toLocaleLowerCase();
}

function normalizeComparableWord(value: string) {
  return value
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/[’‘`´]/g, "'")
    .replace(/[-–—_/]+/g, ' ')
    .replace(/[^\p{L}\p{N}'\s]/gu, ' ')
    .replace(/'/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLocaleLowerCase();
}

function stripLeadingArticle(value: string, languageCode?: string) {
  const normalized = normalizeComparableWord(value);

  if (!normalized || !languageCode) {
    return normalized;
  }

  const articles = LEADING_ARTICLES_BY_LANGUAGE[languageCode.toLocaleLowerCase()];

  if (!articles) {
    return normalized;
  }

  const [firstToken, ...rest] = normalized.split(' ');

  if (rest.length > 0 && articles.includes(firstToken)) {
    return rest.join(' ');
  }

  return normalized;
}

function isSingleAdjacentTransposition(left: string, right: string) {
  if (left.length !== right.length || left.length < 5 || left === right) {
    return false;
  }

  const differingIndexes: number[] = [];

  for (let index = 0; index < left.length; index += 1) {
    if (left[index] !== right[index]) {
      differingIndexes.push(index);

      if (differingIndexes.length > 2) {
        return false;
      }
    }
  }

  if (differingIndexes.length !== 2) {
    return false;
  }

  const [first, second] = differingIndexes;

  return second === first + 1
    && left[first] === right[second]
    && left[second] === right[first];
}

function levenshteinDistance(left: string, right: string) {
  if (left === right) {
    return 0;
  }

  if (!left) {
    return right.length;
  }

  if (!right) {
    return left.length;
  }

  let previous = Array.from({ length: right.length + 1 }, (_, index) => index);

  for (let leftIndex = 1; leftIndex <= left.length; leftIndex += 1) {
    const current = [leftIndex];

    for (let rightIndex = 1; rightIndex <= right.length; rightIndex += 1) {
      const substitutionCost = left[leftIndex - 1] === right[rightIndex - 1] ? 0 : 1;
      current[rightIndex] = Math.min(
        current[rightIndex - 1] + 1,
        previous[rightIndex] + 1,
        previous[rightIndex - 1] + substitutionCost,
      );
    }

    previous = current;
  }

  return previous[right.length];
}

function getLearningWordSimilarity(left: string, right: string, languageCode?: string) {
  const normalizedLeft = normalizeComparableWord(left);
  const normalizedRight = normalizeComparableWord(right);

  if (!normalizedLeft || !normalizedRight) {
    return 0;
  }

  if (normalizedLeft === normalizedRight) {
    return 1;
  }

  const articlelessLeft = stripLeadingArticle(left, languageCode);
  const articlelessRight = stripLeadingArticle(right, languageCode);

  if (articlelessLeft && articlelessLeft === articlelessRight) {
    return 0.99;
  }

  const compactLeft = articlelessLeft.replace(/\s+/g, '');
  const compactRight = articlelessRight.replace(/\s+/g, '');

  if (compactLeft.length >= 5 && compactLeft === compactRight) {
    return 0.97;
  }

  if (isSingleAdjacentTransposition(compactLeft, compactRight)) {
    return 0.94;
  }

  const longestLength = Math.max(compactLeft.length, compactRight.length);

  if (longestLength >= 8 && Math.abs(compactLeft.length - compactRight.length) <= 1) {
    const distance = levenshteinDistance(compactLeft, compactRight);

    if (distance <= 1) {
      return 0.92;
    }
  }

  return 0;
}

export async function getDictionaryDataset(options?: {
  pairId?: string;
  learningKey?: string;
}): Promise<DictionaryDataset> {
  const allPairs = await getLanguagePairs();

  const pairs = allPairs.filter((pair) => {
    if (options?.pairId) {
      return pair.id === options.pairId;
    }

    if (options?.learningKey) {
      return getLearningDictionaryKey(pair) === options.learningKey;
    }

    return true;
  });

  if (pairs.length === 0) {
    return { pairs: [], topics: [], occurrences: [] };
  }

  const topicGroups = await Promise.all(pairs.map((pair) => getTopics(pair.id)));
  const topics = topicGroups.flat();
  const topicIds = topics.map((topic) => topic.id);
  const wordEntries = await getWordEntriesForTopics(topicIds);

  const pairById = new Map(pairs.map((pair) => [pair.id, pair]));
  const topicById = new Map(topics.map((topic) => [topic.id, topic]));

  const occurrences = wordEntries.flatMap((wordEntry) => {
    const topic = topicById.get(wordEntry.topic_id);

    if (!topic) {
      return [];
    }

    const pair = pairById.get(topic.language_pair_id);

    if (!pair) {
      return [];
    }

    return [{ wordEntry, pair, topic }];
  });

  return { pairs, topics, occurrences };
}

export function groupDictionaryOccurrences(occurrences: DictionaryOccurrence[]): DictionaryGroup[] {
  const groups = new Map<string, DictionaryGroup>();

  for (const occurrence of occurrences) {
    const key = normalizeDictionaryWord(occurrence.wordEntry.source_text);
    const existing = groups.get(key);

    if (existing) {
      existing.occurrences.push(occurrence);
      continue;
    }

    groups.set(key, {
      key,
      learningText: occurrence.wordEntry.source_text,
      occurrences: [occurrence],
    });
  }

  return [...groups.values()].sort((left, right) =>
    left.learningText.localeCompare(right.learningText, undefined, { sensitivity: 'base' }),
  );
}

export async function findLearningWordDuplicates(
  pairId: string,
  learningText: string,
): Promise<DictionaryOccurrence[]> {
  const normalizedLearningText = normalizeComparableWord(learningText);

  if (!normalizedLearningText) {
    return [];
  }

  const [allPairs, languages] = await Promise.all([getLanguagePairs(), getLanguages()]);
  const pair = allPairs.find((item) => item.id === pairId);

  if (!pair) {
    return [];
  }

  const learningLanguageCode = pair.source_language_id
    ? languages.find((language) => language.id === pair.source_language_id)?.code
    : undefined;
  const learningKey = getLearningDictionaryKey(pair);
  const dataset = await getDictionaryDataset({ learningKey });

  return dataset.occurrences
    .map((occurrence) => ({
      occurrence,
      similarity: getLearningWordSimilarity(
        occurrence.wordEntry.source_text,
        learningText,
        learningLanguageCode,
      ),
    }))
    .filter((match) => match.similarity >= 0.9)
    .sort((left, right) => right.similarity - left.similarity)
    .map((match) => match.occurrence);
}
