import type { DictionaryGroup } from '@/entities/dictionary/api';
import type { WordEntry } from '@/entities/word-entry/api';

import { compareText, type WordSort } from './word-sort';
export { sortWordEntries, type WordSort } from './word-sort';
export type WordStatusFilter = 'all' | 'learning' | 'learned';

export function wordMatchesSearch(word: WordEntry, search: string) {
  const normalizedSearch = search.trim().toLocaleLowerCase();

  if (!normalizedSearch) {
    return true;
  }

  const languageDetails = word.language_details.flatMap((detail) => [detail.label, detail.value]);
  const haystack = [
    word.source_text,
    word.target_text,
    word.meaning,
    word.transcription,
    word.part_of_speech,
    word.example_text,
    word.example_translation,
    word.encounter_source,
    ...languageDetails,
  ]
    .filter(Boolean)
    .join(' ')
    .toLocaleLowerCase();

  return haystack.includes(normalizedSearch);
}

export function wordMatchesPartOfSpeech(word: WordEntry, partOfSpeech: string) {
  return partOfSpeech === 'all' || word.part_of_speech === partOfSpeech;
}

function getGroupTimestamp(group: DictionaryGroup, mode: 'min' | 'max') {
  const timestamps = group.occurrences.map((occurrence) => new Date(occurrence.wordEntry.created_at).getTime());
  return mode === 'min' ? Math.min(...timestamps) : Math.max(...timestamps);
}

function getGroupTranslation(group: DictionaryGroup) {
  return group.occurrences
    .map((occurrence) => occurrence.wordEntry.target_text)
    .sort(compareText)[0] ?? '';
}

export function sortDictionaryGroups(groups: DictionaryGroup[], sort: WordSort) {
  return [...groups].sort((left, right) => {
    switch (sort) {
      case 'oldest':
        return getGroupTimestamp(left, 'min') - getGroupTimestamp(right, 'min');
      case 'source-asc':
        return compareText(left.learningText, right.learningText);
      case 'source-desc':
        return compareText(right.learningText, left.learningText);
      case 'translation-asc':
        return compareText(getGroupTranslation(left), getGroupTranslation(right));
      case 'translation-desc':
        return compareText(getGroupTranslation(right), getGroupTranslation(left));
      case 'newest':
      default:
        return getGroupTimestamp(right, 'max') - getGroupTimestamp(left, 'max');
    }
  });
}
