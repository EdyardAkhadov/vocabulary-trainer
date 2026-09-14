import { useMemo, useState } from 'react';
import { Link } from 'react-router';

import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { Button } from '@/components/ui/button';
import { getPairColorStyles } from '@/entities/language-pair/colors';
import type { WordEntry } from '@/entities/word-entry/api';
import { cn } from '@/lib/utils';
import { wordFormTranslations, type PartOfSpeechValue } from '@/shared/i18n/word-form-translations';
import { useWordFieldPreferences } from '@/shared/preferences/word-field-preferences';
import { PronunciationLocaleBadge } from '@/shared/speech/PronunciationVariantField';
import { HighlightedWordText } from '@/shared/text/HighlightedWordText';
import { WordListControls } from '@/shared/word-list/WordListControls';
import {
  sortWordEntries,
  wordMatchesPartOfSpeech,
  wordMatchesSearch,
  type WordSort,
  type WordStatusFilter,
} from '@/shared/word-list/word-list-utils';

type WordEntryListProps = {
  wordEntries: WordEntry[];
  learnedWordIds: Set<string>;
  updatingLearnedWordId: string | null;
  sourceLanguageName: string;
  sourceLanguageCode?: string | null;
  targetLanguageName: string;
  pairColorKey: number;
  onAdd?: () => void;
  onEdit: (wordEntry: WordEntry) => void;
  onDelete: (wordEntry: WordEntry) => void;
  onLearnedChange: (wordEntry: WordEntry, isLearned: boolean) => void;
};

export function WordEntryList({
  wordEntries,
  learnedWordIds,
  updatingLearnedWordId,
  sourceLanguageName,
  sourceLanguageCode = null,
  targetLanguageName,
  pairColorKey,
  onAdd,
  onEdit,
  onDelete,
  onLearnedChange,
}: WordEntryListProps) {
  const { language, t } = useAppLanguage();
  const { preferences } = useWordFieldPreferences();
  const wordFormCopy = wordFormTranslations[language];
  const pairColor = getPairColorStyles(pairColorKey);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<WordSort>('newest');
  const [partOfSpeech, setPartOfSpeech] = useState('all');
  const [status, setStatus] = useState<WordStatusFilter>('all');

  const visibleWords = useMemo(() => sortWordEntries(wordEntries.filter((wordEntry) => {
    const isLearned = learnedWordIds.has(wordEntry.id);
    const matchesStatus = status === 'all'
      || (status === 'learned' ? isLearned : !isLearned);

    return matchesStatus
      && wordMatchesSearch(wordEntry, search)
      && wordMatchesPartOfSpeech(wordEntry, partOfSpeech);
  }), sort), [learnedWordIds, partOfSpeech, search, sort, status, wordEntries]);

  return (
    <section className="mt-8 sm:mt-10">
      <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold">{t.words.title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t.words.title}: {wordEntries.length}
          </p>
        </div>

        {onAdd && (
          <Button
            type="button"
            className="min-h-11 w-full bg-brand text-brand-foreground hover:bg-brand/90 sm:w-auto"
            onClick={onAdd}
          >
            + {t.words.addButton}
          </Button>
        )}
      </div>

      {wordEntries.length > 0 && (
        <WordListControls
          search={search}
          onSearchChange={setSearch}
          sort={sort}
          onSortChange={setSort}
          partOfSpeech={partOfSpeech}
          onPartOfSpeechChange={setPartOfSpeech}
          status={status}
          onStatusChange={setStatus}
          resultCount={visibleWords.length}
          totalCount={wordEntries.length}
        />
      )}

      {wordEntries.length === 0 ? (
        <div className="rounded-xl border border-dashed p-6 text-center sm:p-8">
          <p className="font-medium">{t.words.noWords}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t.words.noWordsDescription}</p>
        </div>
      ) : visibleWords.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed p-6 text-center sm:p-8">
          <p className="font-medium">{t.vocabulary.noResults}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t.vocabulary.noResultsDescription}</p>
        </div>
      ) : (
        <div className="mt-4 grid gap-3">
          {visibleWords.map((wordEntry) => {
            const isLearned = learnedWordIds.has(wordEntry.id);
            const isUpdatingLearned = updatingLearnedWordId === wordEntry.id;
            const partOfSpeechLabel = wordEntry.part_of_speech
              ? wordFormCopy.partOfSpeech[wordEntry.part_of_speech as PartOfSpeechValue] ?? wordEntry.part_of_speech
              : null;

            return (
              <article
                key={wordEntry.id}
                className={
                  isLearned
                    ? 'group relative isolate rounded-xl border border-green-600/35 bg-zinc-50 p-4 transition-all hover:-translate-y-0.5 hover:shadow-md dark:bg-zinc-900/70 sm:p-5'
                    : 'group relative isolate rounded-xl border bg-zinc-50 p-4 transition-all hover:-translate-y-0.5 hover:border-brand/25 hover:shadow-md dark:bg-zinc-900/70 sm:p-5'
                }
              >
                <Link
                  to={`/app/word/${wordEntry.id}`}
                  aria-label={`${wordEntry.source_text} — ${wordEntry.target_text}`}
                  className="absolute inset-0 z-0 rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-brand/35"
                />

                <div className="pointer-events-none relative z-10">
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={
                      isLearned
                        ? 'inline-flex min-h-7 items-center rounded-full border border-green-600/30 bg-green-500/10 px-2.5 text-xs font-medium text-green-700 dark:text-green-400'
                        : 'inline-flex min-h-7 items-center rounded-full border bg-muted/40 px-2.5 text-xs font-medium text-muted-foreground'
                    }
                  >
                    {isLearned ? `✓ ${t.words.learned}` : t.words.learning}
                  </span>

                  <span className="inline-flex min-h-8 items-center px-2 text-xs font-semibold text-brand transition-transform group-hover:translate-x-0.5">
                    {t.wordDetails.viewDetails} →
                  </span>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">{sourceLanguageName}</p>
                    <p className={cn('mt-1 wrap-break-word text-xl font-bold tracking-tight sm:text-2xl', pairColor.text)}>
                      {wordEntry.source_text}
                    </p>
                    {preferences.transcription && wordEntry.transcription && (
                      <p className="mt-1 text-xs font-medium text-muted-foreground">
                        {wordEntry.transcription}
                        {sourceLanguageCode === 'en' && (
                          <PronunciationLocaleBadge locale={wordEntry.pronunciation_locale} className="ml-2 align-middle" />
                        )}
                      </p>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">{targetLanguageName}</p>
                    <p className="mt-1 wrap-break-word text-base font-semibold sm:text-lg">{wordEntry.target_text}</p>
                  </div>
                </div>

                {preferences.partOfSpeech && partOfSpeechLabel && (
                  <span className="mt-3 inline-flex min-h-7 items-center rounded-full border bg-background/70 px-2.5 text-xs font-medium text-muted-foreground">
                    {partOfSpeechLabel}
                  </span>
                )}

                {((preferences.meaning && wordEntry.meaning)
                  || (preferences.examples && (wordEntry.example_text || wordEntry.example_translation))
                  || (preferences.languageDetails && wordEntry.language_details.length > 0)
                  || (preferences.encounterSource && wordEntry.encounter_source)) && (
                  <div className="mt-4 space-y-3 border-t pt-4">
                    {preferences.meaning && wordEntry.meaning && (
                      <div>
                        <p className="text-xs text-muted-foreground">{t.words.meaning}</p>
                        <p className="mt-1 wrap-break-word text-sm">{wordEntry.meaning}</p>
                      </div>
                    )}
                    {preferences.examples && wordEntry.example_text && (
                      <div>
                        <p className="text-xs text-muted-foreground">{t.smartAdd.example}</p>
                        <p className="mt-1 text-sm">
                          <HighlightedWordText
                            text={wordEntry.example_text}
                            word={wordEntry.source_text}
                            languageCode={sourceLanguageCode}
                          />
                        </p>
                        {wordEntry.example_translation && (
                          <p className="mt-1 wrap-break-word text-xs text-muted-foreground">{wordEntry.example_translation}</p>
                        )}
                      </div>
                    )}
                    {preferences.languageDetails && wordEntry.language_details.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {wordEntry.language_details.map((detail, index) => (
                          <span key={`${detail.label}-${index}`} className="rounded-full border bg-background/70 px-2.5 py-1 text-xs text-muted-foreground">
                            <span className="font-semibold text-foreground">{detail.label}:</span> {detail.value}
                          </span>
                        ))}
                      </div>
                    )}
                    {preferences.encounterSource && wordEntry.encounter_source && (
                      <div>
                        <p className="text-xs text-muted-foreground">{t.vocabulary.encounterSource}</p>
                        <p className="mt-1 wrap-break-word text-sm">{wordEntry.encounter_source}</p>
                      </div>
                    )}
                  </div>
                )}

                <div className="pointer-events-auto relative z-20 mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  <Button
                    type="button"
                    variant="outline"
                    className={cn(
                      'col-span-2 min-h-11 sm:col-span-1',
                      isLearned
                        ? 'border-emerald-600/40 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/15 dark:text-emerald-400'
                        : 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700 hover:text-white',
                    )}
                    disabled={isUpdatingLearned}
                    onClick={() => onLearnedChange(wordEntry, !isLearned)}
                  >
                    {isUpdatingLearned
                      ? t.common.saving
                      : isLearned
                        ? t.words.markLearning
                        : t.words.markLearned}
                  </Button>

                  <Button type="button" variant="outline" className="min-h-11" onClick={() => onEdit(wordEntry)}>
                    {t.common.edit}
                  </Button>

                  <Button type="button" variant="destructive" className="min-h-11" onClick={() => onDelete(wordEntry)}>
                    {t.common.delete}
                  </Button>
                </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
