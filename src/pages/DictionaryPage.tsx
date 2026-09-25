import { getTreeCopy } from '@/shared/i18n/knowledge-tree';
import { getCatalogCopy } from '@/shared/i18n/catalog';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';

import { useAppLanguage } from '@/app/providers/LanguageProvider';
import {
  getDictionaryDataset,
  getLearningDictionaryKey,
  groupDictionaryOccurrences,
  type DictionaryDataset,
} from '@/entities/dictionary/api';
import { getLanguages, type Language } from '@/entities/language/api';
import { colorKeyFromString, getPairColorStyles } from '@/entities/language-pair/colors';
import { getPairLanguageName } from '@/entities/language-pair/display';
import { getLearnedWordIds } from '@/entities/study-progress/api';
import { cn } from '@/lib/utils';
import { vocabularySemantics } from '@/shared/i18n/vocabulary-semantics';
import { WordListControls } from '@/shared/word-list/WordListControls';
import {
  sortDictionaryGroups,
  wordMatchesPartOfSpeech,
  wordMatchesSearch,
  type WordSort,
  type WordStatusFilter,
} from '@/shared/word-list/word-list-utils';
import { DictionaryWordList } from '@/widgets/dictionary/DictionaryWordList';

export function DictionaryPage() {
  const { language: appLanguage, t } = useAppLanguage();
  const semanticCopy = vocabularySemantics[appLanguage];
  const [searchParams, setSearchParams] = useSearchParams();
  const learningKey = searchParams.get('language') ?? searchParams.get('target');

  const [dataset, setDataset] = useState<DictionaryDataset | null>(null);
  const [languages, setLanguages] = useState<Language[] | null>(null);
  const [learnedWordIds, setLearnedWordIds] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<WordStatusFilter>('all');
  const [sort, setSort] = useState<WordSort>('newest');
  const [partOfSpeech, setPartOfSpeech] = useState('all');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [dictionaryData, languagesData] = await Promise.all([
          getDictionaryDataset(learningKey ? { learningKey } : undefined),
          getLanguages(),
        ]);
        const learnedIds = await getLearnedWordIds(
          dictionaryData.occurrences.map((occurrence) => occurrence.wordEntry.id),
        );

        setDataset(dictionaryData);
        setLanguages(languagesData);
        setLearnedWordIds(learnedIds);
      } catch (err) {
        setError(err instanceof Error ? err.message : t.errors.loadData);
      }
    }

    void loadData();
  }, [learningKey, t.errors.loadData]);

  const groupedWords = useMemo(() => {
    if (!dataset || !learningKey) {
      return [];
    }

    const normalizedSearch = search.trim().toLocaleLowerCase();
    const filteredOccurrences = dataset.occurrences.filter((occurrence) => {
      const isLearned = learnedWordIds.has(occurrence.wordEntry.id);
      const matchesStatus = status === 'all' || (status === 'learned' ? isLearned : !isLearned);
      const matchesLocation =
        !normalizedSearch ||
        `${occurrence.pair.name} ${occurrence.topic.name}`
          .toLocaleLowerCase()
          .includes(normalizedSearch);

      return (
        matchesStatus &&
        (wordMatchesSearch(occurrence.wordEntry, search) || matchesLocation) &&
        wordMatchesPartOfSpeech(occurrence.wordEntry, partOfSpeech)
      );
    });

    return sortDictionaryGroups(groupDictionaryOccurrences(filteredOccurrences), sort);
  }, [dataset, learnedWordIds, learningKey, partOfSpeech, search, sort, status]);

  if (error && !dataset) {
    return (
      <main className="mx-auto w-full max-w-4xl px-4 py-6 text-destructive sm:px-6 sm:py-8">
        {error}
      </main>
    );
  }

  if (!dataset || !languages) {
    return (
      <main className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-8">{t.common.loading}</main>
    );
  }

  if (!learningKey) {
    const groupedPairs = new Map<string, typeof dataset.pairs>();

    for (const pair of dataset.pairs) {
      const key = getLearningDictionaryKey(pair);
      groupedPairs.set(key, [...(groupedPairs.get(key) ?? []), pair]);
    }

    const dictionaries = [...groupedPairs.entries()]
      .map(([key, pairs]) => {
        const pairIds = new Set(pairs.map((pair) => pair.id));
        const occurrences = dataset.occurrences.filter((occurrence) =>
          pairIds.has(occurrence.pair.id),
        );
        const uniqueWords = groupDictionaryOccurrences(occurrences).length;
        const firstPair = pairs[0];
        const learningName = getPairLanguageName(
          firstPair,
          'source',
          languages,
          appLanguage,
          t.languagePairs.language1,
        );

        return { key, pairs, uniqueWords, learningName };
      })
      .sort((left, right) => left.learningName.localeCompare(right.learningName));

    return (
      <main className="bg-background py-6 sm:py-8">
        <div className="mx-auto w-full max-w-4xl px-4 sm:px-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {t.vocabulary.dictionaries}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              {semanticCopy.dictionariesDescription}
            </p>
            <Link
              to="/app/tree"
              className="mt-3 inline-flex min-h-11 items-center rounded-xl border px-4 text-sm text-brand"
            >
              {getTreeCopy(appLanguage).title} →
            </Link>
            <Link
              to="/app/catalog"
              className="mt-3 ms-2 inline-flex min-h-11 items-center rounded-xl bg-brand/10 px-4 text-sm font-semibold text-brand"
            >
              {getCatalogCopy(appLanguage).title} →
            </Link>
          </div>

          {dictionaries.length === 0 ? (
            <div className="mt-8 rounded-xl border border-dashed p-6 text-center sm:p-8">
              <p className="font-medium">{t.vocabulary.noDictionaries}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {t.vocabulary.noDictionariesDescription}
              </p>
            </div>
          ) : (
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {dictionaries.map((dictionary) => {
                const dictionaryColor = getPairColorStyles(colorKeyFromString(dictionary.key));

                return (
                  <button
                    key={dictionary.key}
                    type="button"
                    onClick={() => setSearchParams({ language: dictionary.key })}
                    className={cn(
                      'rounded-xl border border-l-4 bg-card p-5 text-left transition-colors hover:bg-muted/40',
                      dictionaryColor.border,
                      dictionaryColor.softBackground,
                    )}
                  >
                    <p className={cn('text-lg font-bold', dictionaryColor.text)}>
                      {dictionary.learningName}
                    </p>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {dictionary.uniqueWords} {t.vocabulary.uniqueWords} ·{' '}
                      {dictionary.pairs.length} {t.vocabulary.languagePairs}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {dictionary.pairs.slice(0, 4).map((pair) => {
                        const pairColor = getPairColorStyles(pair);
                        return (
                          <span
                            key={pair.id}
                            className={cn(
                              'rounded-full border px-2 py-0.5 text-xs font-medium',
                              pairColor.badge,
                            )}
                          >
                            {pair.name}
                          </span>
                        );
                      })}
                    </div>
                    <p className="mt-4 text-sm font-medium text-brand">
                      {t.vocabulary.openDictionary} →
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </main>
    );
  }

  const firstPair = dataset.pairs[0];
  const learningName = firstPair
    ? getPairLanguageName(firstPair, 'source', languages, appLanguage, t.languagePairs.language1)
    : t.vocabulary.dictionary;
  const totalUnique = groupDictionaryOccurrences(dataset.occurrences).length;
  const dictionaryColor = getPairColorStyles(colorKeyFromString(learningKey));

  return (
    <main className="bg-background py-6 sm:py-8">
      <div className="mx-auto w-full max-w-4xl px-4 sm:px-6">
        <button
          type="button"
          onClick={() => {
            setSearch('');
            setStatus('all');
            setSort('newest');
            setPartOfSpeech('all');
            setSearchParams({});
          }}
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← {t.vocabulary.backToDictionaries}
        </button>

        <div className="mt-6">
          <Link
            to={`/app/tree?language=${encodeURIComponent(learningKey)}`}
            className="mb-3 inline-flex min-h-11 items-center rounded-xl border px-4 text-sm text-brand"
          >
            {getTreeCopy(appLanguage).title} →
          </Link>
          <h1 className={cn('text-2xl font-bold tracking-tight sm:text-3xl', dictionaryColor.text)}>
            {learningName}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {totalUnique} {t.vocabulary.uniqueWords} · {dataset.occurrences.length}{' '}
            {t.vocabulary.entries} · {dataset.pairs.length} {t.vocabulary.languagePairs}
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {dataset.pairs.map((pair) => {
              const pairColor = getPairColorStyles(pair);
              return (
                <Link
                  key={pair.id}
                  to={`/app/pair/${pair.id}/dictionary`}
                  className={cn(
                    'rounded-full border px-2.5 py-1 text-xs font-medium transition-opacity hover:opacity-80',
                    pairColor.badge,
                  )}
                >
                  {pair.name}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="mt-6">
          <WordListControls
            search={search}
            onSearchChange={setSearch}
            sort={sort}
            onSortChange={setSort}
            partOfSpeech={partOfSpeech}
            onPartOfSpeechChange={setPartOfSpeech}
            status={status}
            onStatusChange={setStatus}
            resultCount={groupedWords.length}
            totalCount={totalUnique}
          />
        </div>

        <div className="mt-6">
          <DictionaryWordList
            groups={groupedWords}
            languages={languages}
            learnedWordIds={learnedWordIds}
          />
        </div>
      </div>
    </main>
  );
}
