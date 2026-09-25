import { getRewardsCopy } from '@/shared/i18n/rewards';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';

import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { Button } from '@/components/ui/button';
import {
  colorKeyFromString,
  getPairColorStyles,
  getTopicColorKey,
} from '@/entities/language-pair/colors';
import { getPairLanguageName } from '@/entities/language-pair/display';
import { getLanguages, type Language } from '@/entities/language/api';
import {
  calculateSrsSchedule,
  getDailyReviewOverview,
  getDailyReviewQueue,
  recordSrsReview,
  type DailyReviewItem,
  type DailyReviewOverview,
  type SrsRating,
} from '@/entities/srs/api';
import { recordStudyResult } from '@/entities/study-progress/api';
import { cn } from '@/lib/utils';
import { HighlightedLearningText } from '@/shared/ui/HighlightedLearningText';
import { PronunciationButton } from '@/shared/speech/PronunciationButton';
import { PronunciationLocaleBadge } from '@/shared/speech/PronunciationVariantField';
import { useWordFieldPreferences } from '@/shared/preferences/word-field-preferences';

const ratings: SrsRating[] = ['again', 'hard', 'good', 'easy'];

function formatRelativeDate(value: string, locale: string, referenceNowMs: number) {
  const difference = new Date(value).getTime() - referenceNowMs;
  const absolute = Math.abs(difference);

  try {
    const formatter = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });

    if (absolute < 60 * 60 * 1000) {
      return formatter.format(Math.max(1, Math.round(difference / (60 * 1000))), 'minute');
    }

    if (absolute < 24 * 60 * 60 * 1000) {
      return formatter.format(Math.max(1, Math.round(difference / (60 * 60 * 1000))), 'hour');
    }

    return formatter.format(Math.max(1, Math.round(difference / (24 * 60 * 60 * 1000))), 'day');
  } catch {
    return new Date(value).toLocaleString();
  }
}

function ratingClass(rating: SrsRating) {
  switch (rating) {
    case 'again':
      return 'border-red-500/30 bg-red-500/10 text-red-700 hover:bg-red-500/15 dark:text-red-300';
    case 'hard':
      return 'border-amber-500/35 bg-amber-500/10 text-amber-800 hover:bg-amber-500/15 dark:text-amber-300';
    case 'good':
      return 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/15 dark:text-emerald-300';
    case 'easy':
      return 'border-blue-500/35 bg-blue-500/10 text-blue-700 hover:bg-blue-500/15 dark:text-blue-300';
  }
}

export function DailyReviewPage() {
  const [searchParams] = useSearchParams();
  const learningKey = searchParams.get('language');
  const { language: appLanguage, t } = useAppLanguage();
  const { preferences } = useWordFieldPreferences();

  const [overview, setOverview] = useState<DailyReviewOverview | null>(null);
  const [languages, setLanguages] = useState<Language[] | null>(null);
  const [sessionItems, setSessionItems] = useState<DailyReviewItem[] | null>(null);
  const [mistakes, setMistakes] = useState<DailyReviewItem[]>([]);
  const saveLock = useRef(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [ratingCounts, setRatingCounts] = useState<Record<SrsRating, number>>({
    again: 0,
    hard: 0,
    good: 0,
    easy: 0,
  });
  const [error, setError] = useState<string | null>(null);
  const [referenceNowMs, setReferenceNowMs] = useState(0);
  const cardRef = useRef<HTMLElement | null>(null);
  const ratingSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let isActive = true;

    async function loadData() {
      try {
        const [overviewData, languageData, queueData] = await Promise.all([
          getDailyReviewOverview(),
          getLanguages(),
          learningKey ? getDailyReviewQueue(learningKey) : Promise.resolve(null),
        ]);

        if (!isActive) {
          return;
        }

        setOverview(overviewData);
        setLanguages(languageData);
        setSessionItems(queueData);
        setCurrentIndex(0);
        setMistakes([]);
        setIsRevealed(false);
        setRatingCounts({ again: 0, hard: 0, good: 0, easy: 0 });
        setReferenceNowMs(Date.now());
        setError(null);
      } catch (err) {
        if (isActive) {
          setError(err instanceof Error ? err.message : t.errors.loadData);
        }
      }
    }

    void loadData();

    return () => {
      isActive = false;
    };
  }, [learningKey, t.errors.loadData]);

  const selectedOverview = useMemo(
    () => overview?.languages.find((item) => item.learningKey === learningKey) ?? null,
    [learningKey, overview],
  );

  if (error && !overview) {
    return (
      <main className="flex-1 bg-background py-5 sm:py-8">
        <div className="mx-auto w-full max-w-2xl px-4 sm:px-6">
          <Link
            to="/app"
            className="text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            ← {t.common.back}
          </Link>
          <div className="mt-5 rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
            {error}
          </div>
        </div>
      </main>
    );
  }

  if (!overview || !languages) {
    return (
      <main className="flex flex-1 items-center justify-center bg-background px-4 py-8">
        <p>{t.common.loading}</p>
      </main>
    );
  }

  if (!learningKey) {
    const available = overview.languages.filter((item) => item.todayCount > 0);

    return (
      <main className="flex-1 bg-background py-5 sm:py-8">
        <div className="mx-auto w-full max-w-2xl px-4 sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <Link
              to="/app"
              className="inline-flex min-h-10 items-center rounded-lg border bg-card px-3 text-sm font-medium hover:bg-muted"
            >
              × {t.review.finishReview}
            </Link>
            <span className="text-sm font-semibold text-muted-foreground">
              {overview.totalToday}
            </span>
          </div>

          <section className="mt-5 rounded-2xl border bg-card p-4 shadow-sm sm:p-6">
            <p className="text-sm font-medium text-brand">MovaNua</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              {t.review.todayTitle}
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {t.review.todayDescription}
            </p>
          </section>

          {available.length === 0 ? (
            <section className="mt-4 rounded-2xl border border-dashed bg-card p-6 text-center sm:p-8">
              <h2 className="text-xl font-semibold">✓ {t.review.noReviews}</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                {t.review.noReviewsDescription}
              </p>
              <Link
                to="/app"
                className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg border bg-background px-4 text-sm font-semibold hover:bg-muted"
              >
                {t.review.backHome}
              </Link>
            </section>
          ) : (
            <section className="mt-5">
              <h2 className="text-lg font-semibold sm:text-xl">{t.review.chooseLanguage}</h2>
              <div className="mt-3 grid gap-3">
                {available.map((item) => {
                  const color = getPairColorStyles(colorKeyFromString(item.learningKey));
                  const languageName = getPairLanguageName(
                    item.representativePair,
                    'source',
                    languages,
                    appLanguage,
                    t.languagePairs.language1,
                  );

                  return (
                    <Link
                      key={item.learningKey}
                      to={`/app/review?language=${encodeURIComponent(item.learningKey)}`}
                      className={cn(
                        'flex min-h-24 items-center justify-between gap-4 rounded-2xl border border-l-4 bg-card p-4 shadow-sm transition-all active:scale-[0.99] hover:bg-muted/40',
                        color.border,
                      )}
                    >
                      <div className="min-w-0">
                        <p className={cn('truncate text-xl font-bold', color.text)}>
                          {languageName}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {item.wordCount} {t.review.words} · {item.pairCount} {t.review.pairCount}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2 text-xs font-medium">
                          <span className="rounded-full border bg-background px-2.5 py-1">
                            {t.review.due}: {item.dueCount}
                          </span>
                          <span className="rounded-full border bg-background px-2.5 py-1">
                            {t.review.newItems}: {item.newCount}
                          </span>
                        </div>
                      </div>
                      <span className={cn('shrink-0 text-2xl font-bold', color.text)}>
                        {item.todayCount}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </main>
    );
  }

  if (!sessionItems || !selectedOverview) {
    return (
      <main className="flex flex-1 items-center justify-center bg-background px-4 py-8">
        <p>{t.common.loading}</p>
      </main>
    );
  }

  const languageName = getPairLanguageName(
    selectedOverview.representativePair,
    'source',
    languages,
    appLanguage,
    t.languagePairs.language1,
  );
  const languageColor = getPairColorStyles(colorKeyFromString(learningKey));
  const isComplete = currentIndex >= sessionItems.length;
  const reviewedCount = Math.min(currentIndex, sessionItems.length);
  const progressPercentage =
    sessionItems.length > 0 ? Math.round((reviewedCount / sessionItems.length) * 100) : 100;

  if (sessionItems.length === 0 || isComplete) {
    return (
      <main className={cn('flex flex-1 items-start py-5 sm:py-8', languageColor.pageBackground)}>
        <div className="mx-auto w-full max-w-2xl px-4 sm:px-6">
          <section
            className={cn(
              'rounded-2xl border border-l-4 bg-card p-6 text-center shadow-sm sm:p-8',
              languageColor.border,
            )}
          >
            <div
              className={cn(
                'mx-auto flex h-12 w-12 items-center justify-center rounded-full text-2xl font-bold',
                languageColor.badge,
              )}
            >
              ✓
            </div>
            <h1 className="mt-4 text-2xl font-bold sm:text-3xl">{t.review.sessionComplete}</h1>
            <p className={cn('mt-2 text-lg font-semibold', languageColor.text)}>{languageName}</p>
            <p className="mt-3 text-sm text-muted-foreground">
              {t.review.reviewed}: {reviewedCount}
            </p>

            {reviewedCount > 0 && (
              <div className="mt-5 grid grid-cols-4 gap-2 text-center">
                {ratings.map((rating) => (
                  <div key={rating} className="rounded-xl border bg-background p-2">
                    <p className="text-lg font-bold">{ratingCounts[rating]}</p>
                    <p className="mt-1 text-[11px] text-muted-foreground">{t.review[rating]}</p>
                  </div>
                ))}
              </div>
            )}

            {mistakes.length > 0 && (
              <Button
                className="mt-5 min-h-11 w-full"
                onClick={() => {
                  setSessionItems(mistakes);
                  setMistakes([]);
                  setCurrentIndex(0);
                  setIsRevealed(false);
                  setRatingCounts({ again: 0, hard: 0, good: 0, easy: 0 });
                  setReferenceNowMs(Date.now());
                }}
              >
                {getRewardsCopy(appLanguage).retry} · {mistakes.length}
              </Button>
            )}
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Link
                to="/app/review"
                className="inline-flex min-h-11 items-center justify-center rounded-lg border bg-background px-4 text-sm font-semibold hover:bg-muted"
              >
                {t.review.chooseLanguage}
              </Link>
              <Link
                to="/app"
                className="inline-flex min-h-11 items-center justify-center rounded-lg bg-brand px-4 text-sm font-semibold text-brand-foreground hover:bg-brand/90"
              >
                {t.review.backHome}
              </Link>
            </div>
          </section>
        </div>
      </main>
    );
  }

  const currentItem = sessionItems[currentIndex];
  const { occurrence } = currentItem;
  const pairColor = getPairColorStyles(
    getTopicColorKey(occurrence.topic, occurrence.pair.color_key),
  );
  const promptText =
    currentItem.skill === 'recognition'
      ? occurrence.wordEntry.source_text
      : occurrence.wordEntry.target_text;
  const answerText =
    currentItem.skill === 'recognition'
      ? occurrence.wordEntry.target_text
      : occurrence.wordEntry.source_text;
  const promptLanguage = getPairLanguageName(
    occurrence.pair,
    currentItem.skill === 'recognition' ? 'source' : 'target',
    languages,
    appLanguage,
    currentItem.skill === 'recognition' ? t.languagePairs.language1 : t.languagePairs.language2,
  );
  const answerLanguage = getPairLanguageName(
    occurrence.pair,
    currentItem.skill === 'recognition' ? 'target' : 'source',
    languages,
    appLanguage,
    currentItem.skill === 'recognition' ? t.languagePairs.language2 : t.languagePairs.language1,
  );
  const sourceLanguageCode = occurrence.pair.source_language_id
    ? (languages.find((language) => language.id === occurrence.pair.source_language_id)?.code ??
      null)
    : null;

  async function rateCurrent(rating: SrsRating) {
    if (saveLock.current || isSaving || !currentItem) {
      return;
    }

    saveLock.current = true;
    setIsSaving(true);
    setError(null);

    try {
      const updated = await recordSrsReview(
        currentItem.occurrence.wordEntry.id,
        currentItem.skill,
        rating,
      );
      if (rating === 'again')
        setMistakes((items) => [
          ...items.filter((item) => item.id !== currentItem.id),
          { ...currentItem, progress: updated, isNew: false },
        ]);

      // Keep the existing global learning statistics in sync without making
      // SRS depend on the legacy stats write succeeding.
      void recordStudyResult(
        currentItem.occurrence.wordEntry.id,
        rating === 'good' || rating === 'easy',
      ).catch((statsError) => {
        console.error('Failed to update legacy learning statistics:', statsError);
      });

      setRatingCounts((current) => ({ ...current, [rating]: current[rating] + 1 }));

      setCurrentIndex((current) => current + 1);
      setIsRevealed(false);

      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errors.saveProgress);
    } finally {
      saveLock.current = false;
      setIsSaving(false);
    }
  }

  function revealAnswer() {
    setIsRevealed(true);

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        ratingSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
      });
    });
  }

  return (
    <main className={cn('flex flex-1 flex-col py-4 sm:py-8', languageColor.pageBackground)}>
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <Link
            to="/app"
            className="inline-flex min-h-10 items-center rounded-lg border bg-card px-3 text-xs font-semibold shadow-sm sm:text-sm"
          >
            × {t.review.finishReview}
          </Link>
          <p className={cn('truncate text-sm font-semibold', languageColor.text)}>{languageName}</p>
        </div>

        <section className="mt-4 rounded-2xl border bg-card p-4 shadow-sm">
          <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
            <span>
              {t.review.reviewed}: {reviewedCount} / {sessionItems.length}
            </span>
            <span>{sessionItems.length - currentIndex}</span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
            <div
              className={cn(
                'h-full rounded-full transition-[width] duration-300',
                languageColor.dot,
              )}
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </section>

        {error && (
          <div className="mt-4 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span
            className={cn('rounded-full border px-3 py-1.5 text-xs font-semibold', pairColor.badge)}
          >
            {promptLanguage} → {answerLanguage}
          </span>
          {currentItem.isNew && (
            <span className="rounded-full border bg-background px-3 py-1.5 text-xs font-semibold text-muted-foreground">
              {t.review.newStatus}
            </span>
          )}
          <span className="ml-auto truncate text-xs text-muted-foreground">
            {occurrence.pair.name} · {occurrence.topic.name}
          </span>
        </div>

        <section
          ref={cardRef}
          className={cn(
            'mt-3 scroll-mt-4 flex min-h-[18rem] flex-1 flex-col justify-center rounded-2xl border border-l-4 bg-card p-5 text-center shadow-sm sm:min-h-[22rem] sm:p-8',
            pairColor.border,
          )}
        >
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {promptLanguage}
          </p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <p
              className={cn(
                'min-w-0 wrap-break-word text-3xl font-bold sm:text-4xl',
                currentItem.skill === 'recognition' ? pairColor.text : 'text-foreground',
              )}
            >
              {promptText}
            </p>
            {preferences.transcription && currentItem.skill === 'recognition' && (
              <PronunciationButton
                text={occurrence.wordEntry.source_text}
                languageCode={sourceLanguageCode}
                languageName={promptLanguage}
                preferredLocale={occurrence.wordEntry.pronunciation_locale}
                className="shrink-0"
              />
            )}
          </div>
          {preferences.transcription &&
            currentItem.skill === 'recognition' &&
            occurrence.wordEntry.transcription && (
              <p className="mt-2 text-sm font-medium text-muted-foreground">
                {occurrence.wordEntry.transcription}
                {sourceLanguageCode === 'en' && (
                  <PronunciationLocaleBadge
                    locale={occurrence.wordEntry.pronunciation_locale}
                    className="ml-2 align-middle"
                  />
                )}
              </p>
            )}

          {!isRevealed ? (
            <p className="mx-auto mt-5 max-w-md text-sm leading-6 text-muted-foreground">
              {currentItem.skill === 'recognition' ? t.review.recognitionHint : t.review.recallHint}
            </p>
          ) : (
            <div className="vocab-pop-in mt-6 border-t pt-5">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {answerLanguage}
              </p>
              <div className="mt-2 flex items-center justify-center gap-2">
                <p
                  className={cn(
                    'min-w-0 wrap-break-word text-2xl font-bold sm:text-3xl',
                    pairColor.text,
                  )}
                >
                  {answerText}
                </p>
                {preferences.transcription && currentItem.skill === 'recall' && (
                  <PronunciationButton
                    text={occurrence.wordEntry.source_text}
                    languageCode={sourceLanguageCode}
                    languageName={answerLanguage}
                    preferredLocale={occurrence.wordEntry.pronunciation_locale}
                    className="shrink-0"
                  />
                )}
              </div>
              {preferences.transcription &&
                currentItem.skill === 'recall' &&
                occurrence.wordEntry.transcription && (
                  <p className="mt-2 text-sm font-medium text-muted-foreground">
                    {occurrence.wordEntry.transcription}
                    {sourceLanguageCode === 'en' && (
                      <PronunciationLocaleBadge
                        locale={occurrence.wordEntry.pronunciation_locale}
                        className="ml-2 align-middle"
                      />
                    )}
                  </p>
                )}

              {preferences.meaning && occurrence.wordEntry.meaning && (
                <p className="mx-auto mt-4 max-w-lg wrap-break-word text-sm leading-6 text-foreground/80">
                  {occurrence.wordEntry.meaning}
                </p>
              )}
              {preferences.languageDetails && occurrence.wordEntry.language_details.length > 0 && (
                <div className="mx-auto mt-3 flex max-w-lg flex-wrap justify-center gap-2">
                  {occurrence.wordEntry.language_details.slice(0, 3).map((detail, index) => (
                    <span
                      key={`${detail.label}-${index}`}
                      className="rounded-full border bg-background/70 px-2.5 py-1 text-xs text-muted-foreground"
                    >
                      <span className="font-semibold text-foreground">{detail.label}:</span>{' '}
                      {detail.value}
                    </span>
                  ))}
                </div>
              )}
              {preferences.examples && occurrence.wordEntry.example_text && (
                <div className="mx-auto mt-4 max-w-lg rounded-xl border bg-background/70 p-3 text-left">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    {t.smartAdd.example}
                  </p>
                  <div className="mt-1 flex items-start gap-2">
                    <p className="min-w-0 flex-1 wrap-break-word text-sm leading-6">
                      <HighlightedLearningText
                        text={occurrence.wordEntry.example_text}
                        learningText={occurrence.wordEntry.source_text}
                        highlightClassName={pairColor.text}
                      />
                    </p>
                    <PronunciationButton
                      text={occurrence.wordEntry.example_text}
                      languageCode={sourceLanguageCode}
                      languageName={getPairLanguageName(
                        occurrence.pair,
                        'source',
                        languages,
                        appLanguage,
                        t.languagePairs.language1,
                      )}
                      preferredLocale={occurrence.wordEntry.pronunciation_locale}
                      className="shrink-0"
                    />
                  </div>
                  {occurrence.wordEntry.example_translation && (
                    <p className="mt-1 wrap-break-word text-xs leading-5 text-muted-foreground">
                      {occurrence.wordEntry.example_translation}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </section>

        {!isRevealed ? (
          <Button
            type="button"
            variant="brand"
            className="mt-4 min-h-14 w-full text-base"
            onClick={revealAnswer}
          >
            {t.review.showAnswer}
          </Button>
        ) : (
          <section ref={ratingSectionRef} className="vocab-pop-in mt-4 scroll-mb-4 pb-2">
            <p className="mb-3 text-center text-xs leading-5 text-muted-foreground">
              {t.review.ratingHelp}
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {ratings.map((rating) => {
                const preview = calculateSrsSchedule(
                  currentItem.progress,
                  rating,
                  currentItem.skill,
                  new Date(referenceNowMs),
                );

                return (
                  <Button
                    key={rating}
                    type="button"
                    variant="outline"
                    disabled={isSaving}
                    className={cn(
                      'h-auto min-h-14 flex-col gap-0.5 whitespace-normal border py-2.5',
                      ratingClass(rating),
                    )}
                    onClick={() => {
                      void rateCurrent(rating);
                    }}
                  >
                    <span className="font-bold">{t.review[rating]}</span>
                    <span className="text-[11px] font-normal opacity-80">
                      {formatRelativeDate(preview.dueAt, appLanguage, referenceNowMs)}
                    </span>
                  </Button>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
