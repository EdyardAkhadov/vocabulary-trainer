import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Check, Pencil, Trash2 } from 'lucide-react';

import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { Button } from '@/components/ui/button';
import { getLanguages, type Language } from '@/entities/language/api';
import { getLearningDictionaryKey } from '@/entities/dictionary/api';
import { getLanguagePair, type LanguagePair } from '@/entities/language-pair/api';
import { getPairColorStyles, getTopicColorKey } from '@/entities/language-pair/colors';
import { getPairLanguageName } from '@/entities/language-pair/display';
import { getSrsProgressForWords, type SrsProgress } from '@/entities/srs/api';
import { getLearnedWordIds, setWordLearned } from '@/entities/study-progress/api';
import { getTopic, type Topic } from '@/entities/topic/api';
import { getWordEncounters, type WordEncounter } from '@/entities/word-encounter/api';
import { deleteWordEntry, getWordEntry, type WordEntry } from '@/entities/word-entry/api';
import { EditWordEntryForm } from '@/features/word-entry/edit/EditWordEntryForm';
import { CreateWordEncounterForm } from '@/features/word-encounter/create/CreateWordEncounterForm';
import { cn } from '@/lib/utils';
import { HighlightedLearningText } from '@/shared/ui/HighlightedLearningText';
import { learningToolsTranslations } from '@/shared/i18n/learning-tools-translations';
import { wordFormTranslations, type PartOfSpeechValue } from '@/shared/i18n/word-form-translations';
import { WordFieldPreferencesPanel } from '@/shared/preferences/WordFieldPreferencesPanel';
import { useWordFieldPreferences } from '@/shared/preferences/word-field-preferences';
import { PronunciationButton } from '@/shared/speech/PronunciationButton';
import { isEnglishPronunciationLanguage } from '@/shared/speech/pronunciation';
import { PronunciationLocaleBadge } from '@/shared/speech/PronunciationVariantField';

type WordDetailData = {
  wordEntry: WordEntry;
  topic: Topic;
  pair: LanguagePair;
  languages: Language[];
  encounters: WordEncounter[];
  isLearned: boolean;
  srsProgress: SrsProgress | null;
  loadedAtMs: number;
};

function formatDate(value: string, locale: string) {
  try {
    return new Intl.DateTimeFormat(locale, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(value));
  } catch {
    return new Date(value).toLocaleString();
  }
}

function formatRelativeReview(value: string, locale: string, referenceNowMs: number) {
  const difference = new Date(value).getTime() - referenceNowMs;
  const absolute = Math.abs(difference);

  try {
    const formatter = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });

    if (absolute < 60 * 60 * 1000) {
      return formatter.format(Math.round(difference / (60 * 1000)), 'minute');
    }

    if (absolute < 24 * 60 * 60 * 1000) {
      return formatter.format(Math.round(difference / (60 * 60 * 1000)), 'hour');
    }

    return formatter.format(Math.round(difference / (24 * 60 * 60 * 1000)), 'day');
  } catch {
    return new Date(value).toLocaleString();
  }
}

export function WordDetailPage() {
  const { wordId } = useParams();
  const navigate = useNavigate();
  const { language: appLanguage, t } = useAppLanguage();
  const { preferences } = useWordFieldPreferences('detail');
  const [data, setData] = useState<WordDetailData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isUpdatingLearned, setIsUpdatingLearned] = useState(false);
  const [isEncounterFormOpen, setIsEncounterFormOpen] = useState(false);
  const [isEditFormOpen, setIsEditFormOpen] = useState(false);
  const encounterFormRef = useRef<HTMLDivElement | null>(null);
  const editFormRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!wordId) {
      return;
    }

    const currentWordId = wordId;

    async function loadData() {
      try {
        setError(null);
        const wordEntry = await getWordEntry(currentWordId);
        const topic = await getTopic(wordEntry.topic_id);
        const [pair, languages, encounters, learnedIds, srsProgress] = await Promise.all([
          getLanguagePair(topic.language_pair_id),
          getLanguages(),
          getWordEncounters(currentWordId),
          getLearnedWordIds([currentWordId]),
          getSrsProgressForWords([currentWordId]),
        ]);

        setData({
          wordEntry,
          topic,
          pair,
          languages,
          encounters,
          isLearned: learnedIds.has(currentWordId),
          srsProgress: srsProgress[0] ?? null,
          loadedAtMs: Date.now(),
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : t.errors.loadData);
      }
    }

    void loadData();
  }, [t.errors.loadData, wordId]);

  useEffect(() => {
    if (!isEncounterFormOpen) {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      encounterFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [isEncounterFormOpen]);

  useEffect(() => {
    if (!isEditFormOpen) {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      editFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [isEditFormOpen]);

  const sourceLanguageName = useMemo(() => {
    if (!data) {
      return '';
    }

    return getPairLanguageName(
      data.pair,
      'source',
      data.languages,
      appLanguage,
      t.languagePairs.language1,
    );
  }, [appLanguage, data, t.languagePairs.language1]);

  const targetLanguageName = useMemo(() => {
    if (!data) {
      return '';
    }

    return getPairLanguageName(
      data.pair,
      'target',
      data.languages,
      appLanguage,
      t.languagePairs.language2,
    );
  }, [appLanguage, data, t.languagePairs.language2]);

  if (!wordId) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-6 text-destructive sm:px-6 sm:py-8">
        {t.errors.loadData}
      </main>
    );
  }

  if (error && !data) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-6 text-destructive sm:px-6 sm:py-8">
        {error}
      </main>
    );
  }

  if (!data) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-8">{t.common.loading}</main>
    );
  }

  const detailData = data;
  const pairColor = getPairColorStyles(
    getTopicColorKey(detailData.topic, detailData.pair.color_key),
  );
  const encounterCount = detailData.encounters.length;
  const learningKey = getLearningDictionaryKey(detailData.pair);
  const wordFormCopy = wordFormTranslations[appLanguage];
  const toolsCopy = learningToolsTranslations[appLanguage];
  const sourceLanguageCode = detailData.pair.source_language_id
    ? (detailData.languages.find((language) => language.id === detailData.pair.source_language_id)
        ?.code ?? null)
    : null;
  const partOfSpeechLabel = detailData.wordEntry.part_of_speech
    ? (wordFormCopy.partOfSpeech[detailData.wordEntry.part_of_speech as PartOfSpeechValue] ??
      detailData.wordEntry.part_of_speech)
    : null;
  const isEnglishSource = isEnglishPronunciationLanguage(sourceLanguageCode, sourceLanguageName);

  function getMemoryStatus() {
    if (detailData.isLearned) {
      return t.review.learningPaused;
    }

    const progress = detailData.srsProgress;

    if (!progress) {
      return t.review.newStatus;
    }

    if (new Date(progress.due_at).getTime() <= detailData.loadedAtMs) {
      return t.review.dueNow;
    }

    return t.review.scheduled;
  }

  async function handleLearnedChange() {
    setError(null);
    setIsUpdatingLearned(true);

    try {
      const nextValue = !detailData.isLearned;
      await setWordLearned(detailData.wordEntry.id, nextValue);
      setData((current) => (current ? { ...current, isLearned: nextValue } : current));
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errors.saveProgress);
    } finally {
      setIsUpdatingLearned(false);
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      `${t.confirmations.deleteWordTitle}\n\n${detailData.wordEntry.source_text} → ${detailData.wordEntry.target_text}\n\n${t.confirmations.deleteWord}`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setError(null);
      await deleteWordEntry(detailData.wordEntry.id);
      navigate(`/app/pair/${detailData.pair.id}/topic/${detailData.topic.id}`, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errors.deleteWord);
    }
  }

  return (
    <main className={cn('flex-1 py-3 sm:py-8', pairColor.pageBackground)}>
      <div className="mx-auto w-full max-w-3xl px-3 sm:px-6">
        <Link
          to={`/app/pair/${detailData.pair.id}/topic/${detailData.topic.id}`}
          className="hidden text-sm font-medium text-foreground/70 transition-colors hover:text-foreground sm:inline-flex"
        >
          ← {t.wordDetails.backToTopic}
        </Link>

        {error && (
          <div className="mb-5 rounded-xl border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive sm:mt-5">
            {error}
          </div>
        )}

        <section className="rounded-[1.35rem] border border-border/70 bg-card/95 p-4 shadow-sm sm:mt-6 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <p className="min-w-0 truncate text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {sourceLanguageName}
            </p>
            <span
              className={
                detailData.isLearned
                  ? 'inline-flex h-7 shrink-0 items-center rounded-full border border-emerald-600/25 bg-emerald-500/10 px-2.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400'
                  : 'inline-flex h-7 shrink-0 items-center rounded-full bg-muted/70 px-2.5 text-[11px] font-semibold text-muted-foreground'
              }
            >
              {detailData.isLearned ? `✓ ${t.words.learned}` : t.words.learning}
            </span>
          </div>

          <h1
            className={cn(
              'mt-2 wrap-break-word text-3xl font-bold tracking-tight sm:text-4xl',
              pairColor.text,
            )}
          >
            {detailData.wordEntry.source_text}
          </h1>

          {preferences.transcription && (
            <div className="mt-1.5 flex min-h-10 items-center gap-1.5">
              {detailData.wordEntry.transcription && (
                <p className="wrap-break-word text-sm font-medium text-muted-foreground">
                  {detailData.wordEntry.transcription}
                </p>
              )}
              {isEnglishSource && (
                <PronunciationLocaleBadge locale={detailData.wordEntry.pronunciation_locale} />
              )}
              <PronunciationButton
                text={detailData.wordEntry.source_text}
                languageCode={sourceLanguageCode}
                languageName={sourceLanguageName}
                preferredLocale={detailData.wordEntry.pronunciation_locale}
                className="shrink-0"
              />
            </div>
          )}

          <div className="mt-3 rounded-xl bg-muted/45 px-4 py-3.5">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {targetLanguageName}
            </p>
            <p className="mt-1 wrap-break-word text-xl font-semibold tracking-tight sm:text-2xl">
              {detailData.wordEntry.target_text}
            </p>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {preferences.partOfSpeech && partOfSpeechLabel && (
              <span
                title={t.smartAdd.partOfSpeech}
                className="inline-flex h-7 items-center rounded-full bg-muted/70 px-2.5 text-[11px] font-semibold text-muted-foreground"
              >
                {partOfSpeechLabel}
              </span>
            )}
            <Link
              to={`/app/pair/${detailData.pair.id}`}
              className={cn(
                'inline-flex h-7 items-center rounded-full border px-2.5 text-[11px] font-semibold transition-opacity hover:opacity-80',
                pairColor.badge,
              )}
            >
              {detailData.pair.name}
            </Link>
            <Link
              to={`/app/pair/${detailData.pair.id}/topic/${detailData.topic.id}`}
              className="inline-flex h-7 items-center rounded-full bg-muted/70 px-2.5 text-[11px] font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {detailData.topic.name}
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,1fr)]">
            <Button
              type="button"
              className={cn(
                'col-span-2 h-10 gap-2 sm:col-span-1 sm:h-9',
                detailData.isLearned
                  ? 'border border-emerald-600/40 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/15 dark:text-emerald-400'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700',
              )}
              disabled={isUpdatingLearned}
              onClick={() => {
                void handleLearnedChange();
              }}
            >
              <Check aria-hidden="true" />
              {isUpdatingLearned
                ? t.common.saving
                : detailData.isLearned
                  ? t.words.markLearning
                  : t.words.markLearned}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-10 gap-2 sm:h-9"
              onClick={() => {
                setIsEncounterFormOpen(false);
                setIsEditFormOpen(true);
              }}
            >
              <Pencil aria-hidden="true" />
              {t.common.edit}
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="h-10 gap-2 border border-destructive/20 text-destructive hover:bg-destructive/10 hover:text-destructive sm:h-9"
              onClick={() => {
                void handleDelete();
              }}
            >
              <Trash2 aria-hidden="true" />
              {t.common.delete}
            </Button>
          </div>
        </section>

        <WordFieldPreferencesPanel scope="detail" className="mt-3 sm:mt-4" />

        <section
          className={cn(
            'mt-3 grid overflow-hidden rounded-2xl border border-border/70 bg-card/90 shadow-sm sm:mt-4',
            preferences.meaning && 'sm:grid-cols-[minmax(0,1.35fr)_minmax(0,0.9fr)]',
          )}
        >
          {preferences.meaning && (
            <div className="p-4 sm:p-5">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {t.words.meaning}
              </p>
              <p className="mt-2 wrap-break-word text-sm leading-6">
                {detailData.wordEntry.meaning || '—'}
              </p>
            </div>
          )}

          <div
            className={cn(
              'bg-muted/20 px-4 py-3.5 sm:bg-transparent sm:p-5',
              preferences.meaning && 'border-t border-border/60 sm:border-l sm:border-t-0',
            )}
          >
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {t.wordDetails.added}
            </p>
            <p className="mt-1.5 text-sm font-medium">
              {formatDate(detailData.wordEntry.created_at, appLanguage)}
            </p>
            <p className="mt-1.5 text-xs text-muted-foreground">
              {encounterCount} {t.wordDetails.encounters}
            </p>
          </div>
        </section>

        {preferences.languageDetails && detailData.wordEntry.language_details.length > 0 && (
          <section className="mt-4 rounded-2xl border border-border/70 bg-card/90 p-4 sm:p-5">
            <h2 className="text-lg font-semibold">{toolsCopy.languageDetails}</h2>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              {toolsCopy.languageDetailsHint}
            </p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {detailData.wordEntry.language_details.map((detail, index) => (
                <div key={`${detail.label}-${index}`} className="rounded-xl bg-muted/40 p-3">
                  <p className="text-xs font-semibold text-muted-foreground">{detail.label}</p>
                  <p className="mt-1 wrap-break-word text-sm font-medium leading-6">
                    {detail.value}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {preferences.examples &&
          (detailData.wordEntry.example_text || detailData.wordEntry.example_translation) && (
            <section className="mt-4 rounded-2xl border border-border/70 bg-card/90 p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold">{t.smartAdd.example}</h2>
                <div className="flex items-center gap-2">
                  {detailData.wordEntry.example_text && (
                    <PronunciationButton
                      text={detailData.wordEntry.example_text}
                      languageCode={sourceLanguageCode}
                      languageName={sourceLanguageName}
                      preferredLocale={detailData.wordEntry.pronunciation_locale}
                    />
                  )}
                  {detailData.wordEntry.ai_provider && (
                    <span className="rounded-full border bg-violet-500/10 px-2.5 py-1 text-[11px] font-semibold text-violet-700 dark:text-violet-300">
                      AI
                    </span>
                  )}
                </div>
              </div>
              {detailData.wordEntry.example_text && (
                <p className="mt-3 wrap-break-word text-sm leading-6">
                  <HighlightedLearningText
                    text={detailData.wordEntry.example_text}
                    learningText={detailData.wordEntry.source_text}
                    highlightClassName={pairColor.text}
                  />
                </p>
              )}
              {detailData.wordEntry.example_translation && (
                <p className="mt-2 wrap-break-word text-sm leading-6 text-muted-foreground">
                  {detailData.wordEntry.example_translation}
                </p>
              )}
            </section>
          )}

        {preferences.encounterSource && detailData.wordEntry.encounter_source && (
          <section className="mt-4 rounded-2xl border border-border/70 bg-card/90 p-4 sm:p-5">
            <h2 className="text-lg font-semibold">{t.vocabulary.encounterSource}</h2>
            <p className="mt-2 wrap-break-word text-sm leading-6">
              {detailData.wordEntry.encounter_source}
            </p>
          </section>
        )}

        <section className="mt-4 rounded-2xl border border-border/70 bg-card/90 p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold">{t.review.memorySchedule}</h2>
              <p className="mt-1 text-xs text-muted-foreground">{t.review.ratingHelp}</p>
            </div>
            {!detailData.isLearned && (
              <Link
                to={`/app/review?language=${encodeURIComponent(learningKey)}`}
                className="inline-flex min-h-10 w-full items-center justify-center rounded-lg border bg-background px-3 text-sm font-semibold hover:bg-muted sm:w-auto"
              >
                {t.review.reviewLanguage}
              </Link>
            )}
          </div>

          <div className="mt-4 rounded-xl bg-muted/35 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {t.review.nextReview}
                </p>
                <p
                  className={cn(
                    'mt-2 text-base font-bold',
                    detailData.srsProgress && !detailData.isLearned ? pairColor.text : '',
                  )}
                >
                  {getMemoryStatus()}
                </p>
              </div>
              <span
                className={cn(
                  'rounded-full border px-3 py-1.5 text-xs font-semibold',
                  pairColor.badge,
                )}
              >
                {(detailData.srsProgress?.next_direction ?? 'recognition') === 'recognition'
                  ? `${sourceLanguageName} → ${targetLanguageName}`
                  : `${targetLanguageName} → ${sourceLanguageName}`}
              </span>
            </div>
            {detailData.srsProgress && !detailData.isLearned && (
              <p className="mt-2 text-xs text-muted-foreground">
                {formatRelativeReview(
                  detailData.srsProgress.due_at,
                  appLanguage,
                  detailData.loadedAtMs,
                )}
              </p>
            )}
          </div>
        </section>

        {isEditFormOpen && (
          <div ref={editFormRef} className="scroll-mt-20">
            <EditWordEntryForm
              key={detailData.wordEntry.id}
              wordEntry={detailData.wordEntry}
              sourceLanguageName={sourceLanguageName}
              targetLanguageName={targetLanguageName}
              sourceLanguageCode={sourceLanguageCode}
              onUpdated={(updatedWordEntry) => {
                setData((current) =>
                  current
                    ? {
                        ...current,
                        wordEntry: updatedWordEntry,
                        encounters: current.encounters.map((encounter) =>
                          encounter.is_initial
                            ? {
                                ...encounter,
                                context_text: updatedWordEntry.context_text,
                                encounter_source: updatedWordEntry.encounter_source,
                              }
                            : encounter,
                        ),
                      }
                    : current,
                );
                setIsEditFormOpen(false);
              }}
              onCancel={() => setIsEditFormOpen(false)}
              onError={setError}
            />
          </div>
        )}

        <section className="mt-6 sm:mt-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold sm:text-2xl">
                {t.wordDetails.encounterHistory}
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                {t.wordDetails.encounterHistoryDescription}
              </p>
            </div>

            {!isEncounterFormOpen && (
              <Button
                type="button"
                className="min-h-11 w-full bg-brand text-brand-foreground hover:bg-brand/90 sm:w-auto"
                onClick={() => {
                  setIsEditFormOpen(false);
                  setIsEncounterFormOpen(true);
                }}
              >
                + {t.wordDetails.sawAgain}
              </Button>
            )}
          </div>

          {isEncounterFormOpen && (
            <div ref={encounterFormRef} className="mt-4 scroll-mt-20">
              <CreateWordEncounterForm
                wordEntryId={detailData.wordEntry.id}
                onCreated={(encounter) => {
                  setData((current) =>
                    current
                      ? { ...current, encounters: [encounter, ...current.encounters] }
                      : current,
                  );
                  setIsEncounterFormOpen(false);
                }}
                onCancel={() => setIsEncounterFormOpen(false)}
                onError={setError}
              />
            </div>
          )}

          <div className="mt-4 grid gap-3">
            {detailData.encounters.map((encounter, index) => (
              <article
                key={encounter.id}
                className="relative rounded-2xl border border-border/70 bg-card/90 p-4 sm:p-5"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-1 flex flex-col items-center self-stretch">
                    <span className={cn('h-3 w-3 shrink-0 rounded-full', pairColor.dot)} />
                    {index < detailData.encounters.length - 1 && (
                      <span className="mt-1 h-full w-px bg-border" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold">
                        {encounter.is_initial
                          ? t.wordDetails.firstEncounter
                          : t.wordDetails.laterEncounter}
                      </p>
                      <time
                        className="text-xs text-muted-foreground"
                        dateTime={encounter.encountered_at}
                      >
                        {formatDate(encounter.encountered_at, appLanguage)}
                      </time>
                    </div>

                    {preferences.encounterSource && encounter.encounter_source && (
                      <p className="mt-3 text-xs text-muted-foreground">
                        {t.vocabulary.encounterSource}:{' '}
                        <span className="font-medium text-foreground">
                          {encounter.encounter_source}
                        </span>
                      </p>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
