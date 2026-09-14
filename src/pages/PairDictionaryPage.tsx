import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';

import { useAppLanguage } from '@/app/providers/LanguageProvider';
import {
  getDictionaryDataset,
  groupDictionaryOccurrences,
  type DictionaryDataset,
} from '@/entities/dictionary/api';
import { getLanguages, type Language } from '@/entities/language/api';
import { getPairColorStyles } from '@/entities/language-pair/colors';
import { getPairLanguageName } from '@/entities/language-pair/display';
import { cn } from '@/lib/utils';
import { getLearnedWordIds } from '@/entities/study-progress/api';
import { WordListControls } from '@/shared/word-list/WordListControls';
import {
  sortDictionaryGroups,
  wordMatchesPartOfSpeech,
  wordMatchesSearch,
  type WordSort,
  type WordStatusFilter,
} from '@/shared/word-list/word-list-utils';
import { DictionaryWordList } from '@/widgets/dictionary/DictionaryWordList';

export function PairDictionaryPage() {
  const { pairId } = useParams();
  const { language: appLanguage, t } = useAppLanguage();
  const [dataset, setDataset] = useState<DictionaryDataset | null>(null);
  const [languages, setLanguages] = useState<Language[] | null>(null);
  const [learnedWordIds, setLearnedWordIds] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<WordStatusFilter>('all');
  const [sort, setSort] = useState<WordSort>('newest');
  const [partOfSpeech, setPartOfSpeech] = useState('all');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!pairId) {
      return;
    }

    const currentPairId = pairId;

    async function loadData() {
      try {
        const [dictionaryData, languagesData] = await Promise.all([
          getDictionaryDataset({ pairId: currentPairId }),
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
  }, [pairId, t.errors.loadData]);

  const groups = useMemo(() => {
    if (!dataset) {
      return [];
    }

    const normalizedSearch = search.trim().toLocaleLowerCase();

    const filteredOccurrences = dataset.occurrences.filter((occurrence) => {
      const isLearned = learnedWordIds.has(occurrence.wordEntry.id);
      const matchesStatus = status === 'all' || (status === 'learned' ? isLearned : !isLearned);
      const matchesTopic = !normalizedSearch
        || occurrence.topic.name.toLocaleLowerCase().includes(normalizedSearch);

      return matchesStatus
        && (wordMatchesSearch(occurrence.wordEntry, search) || matchesTopic)
        && wordMatchesPartOfSpeech(occurrence.wordEntry, partOfSpeech);
    });

    return sortDictionaryGroups(groupDictionaryOccurrences(filteredOccurrences), sort);
  }, [dataset, learnedWordIds, partOfSpeech, search, sort, status]);

  if (!pairId) {
    return <main className="mx-auto w-full max-w-4xl px-4 py-6 text-destructive sm:px-6 sm:py-8">{t.languagePairs.notFound}</main>;
  }

  if (error && !dataset) {
    return <main className="mx-auto w-full max-w-4xl px-4 py-6 text-destructive sm:px-6 sm:py-8">{error}</main>;
  }

  if (!dataset || !languages) {
    return <main className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-8">{t.common.loading}</main>;
  }

  const pair = dataset.pairs[0];

  if (!pair) {
    return <main className="mx-auto w-full max-w-4xl px-4 py-6 text-destructive sm:px-6 sm:py-8">{t.languagePairs.notFound}</main>;
  }

  const sourceName = getPairLanguageName(pair, 'source', languages, appLanguage, t.languagePairs.language1);
  const targetName = getPairLanguageName(pair, 'target', languages, appLanguage, t.languagePairs.language2);
  const totalUnique = groupDictionaryOccurrences(dataset.occurrences).length;
  const pairColor = getPairColorStyles(pair);

  return (
    <main className={cn('flex-1 py-6 sm:py-8', pairColor.pageBackground)}>
      <div className="mx-auto w-full max-w-4xl px-4 sm:px-6">
        <Link to={`/app/pair/${pairId}`} className="text-sm text-muted-foreground hover:text-foreground">← {t.common.back}: <span className={pairColor.text}>{pair.name}</span></Link>

        <div className="mt-6">
            <div className="flex flex-wrap items-center gap-2"><h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t.vocabulary.pairDictionary}</h1><span className={cn('rounded-full border px-2.5 py-1 text-xs font-semibold', pairColor.badge)}>{pair.name}</span></div>
            <p className="mt-2 text-sm text-muted-foreground">{sourceName} → {targetName}</p>
            <p className="mt-1 text-sm text-muted-foreground">{totalUnique} {t.vocabulary.uniqueWords} · {dataset.occurrences.length} {t.vocabulary.entries}</p>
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
            resultCount={groups.length}
            totalCount={totalUnique}
          />
        </div>

        <div className="mt-6">
          <DictionaryWordList groups={groups} languages={languages} learnedWordIds={learnedWordIds} />
        </div>
      </div>
    </main>
  );
}
