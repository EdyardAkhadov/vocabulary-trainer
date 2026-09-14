import type { DictionaryGroup } from '@/entities/dictionary/api';
import type { WordEntry } from '@/entities/word-entry/api';

export type WordSort = 'newest' | 'oldest' | 'source-asc' | 'source-desc' | 'translation-asc' | 'translation-desc';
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

function compareText(left: string, right: string) {
  return left.localeCompare(right, undefined, { sensitivity: 'base', numeric: true });
}

export function sortWordEntries(words: WordEntry[], sort: WordSort) {
  return [...words].sort((left, right) => {
    switch (sort) {
      case 'oldest':
        return new Date(left.created_at).getTime() - new Date(right.created_at).getTime();
      case 'source-asc':
        return compareText(left.source_text, right.source_text);
      case 'source-desc':
        return compareText(right.source_text, left.source_text);
      case 'translation-asc':
        return compareText(left.target_text, right.target_text);
      case 'translation-desc':
        return compareText(right.target_text, left.target_text);
      case 'newest':
      default:
        return new Date(right.created_at).getTime() - new Date(left.created_at).getTime();
    }
  });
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
