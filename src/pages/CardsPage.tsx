import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { Check, X } from 'lucide-react';

import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { Button } from '@/components/ui/button';
import { getLanguagePair, type LanguagePair } from '@/entities/language-pair/api';
import { getPairColorStyles, getTopicColorKey } from '@/entities/language-pair/colors';
import { getLanguages, type Language } from '@/entities/language/api';
import { recordSrsReview, type SrsSkill } from '@/entities/srs/api';
import { getLearnedWordIds, recordStudyResult } from '@/entities/study-progress/api';
import { getTopic, type Topic } from '@/entities/topic/api';
import { getWordEntries, type WordEntry } from '@/entities/word-entry/api';
import { getLanguageName } from '@/shared/i18n/language-names';
import { cn } from '@/lib/utils';
import { useWordFieldPreferences } from '@/shared/preferences/word-field-preferences';
import { PronunciationButton } from '@/shared/speech/PronunciationButton';
import { PronunciationLocaleBadge } from '@/shared/speech/PronunciationVariantField';

type CardDirection = 'source-to-target' | 'target-to-source';

export function CardsPage() {
  const { pairId, topicId } = useParams();
  const { language, t } = useAppLanguage();
  const { preferences } = useWordFieldPreferences();

  const [topic, setTopic] = useState<Topic | null>(null);
  const [languagePair, setLanguagePair] = useState<LanguagePair | null>(null);
  const [languages, setLanguages] = useState<Language[] | null>(null);
  const [wordEntries, setWordEntries] = useState<WordEntry[] | null>(null);
  const [learnedWordIds, setLearnedWordIds] = useState<Set<string>>(new Set());
  const [sessionCards, setSessionCards] = useState<WordEntry[] | null>(null);
  const [sessionSeed, setSessionSeed] = useState<WordEntry[]>([]);
  const [direction, setDirection] = useState<CardDirection>('source-to-target');
  const [isFlipped, setIsFlipped] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!pairId || !topicId) {
      return;
    }

    const currentPairId = pairId;
    const currentTopicId = topicId;

    async function loadData() {
      try {
        const [topicData, pairData, languagesData, wordsData] = await Promise.all([
          getTopic(currentTopicId),
          getLanguagePair(currentPairId),
          getLanguages(),
          getWordEntries(currentTopicId),
        ]);

        const learnedIds = await getLearnedWordIds(wordsData.map((word) => word.id));
        const unlearnedWords = wordsData.filter((word) => !learnedIds.has(word.id));

        setTopic(topicData);
        setLanguagePair(pairData);
        setLanguages(languagesData);
        setWordEntries(wordsData);
        setLearnedWordIds(learnedIds);
        setSessionCards(unlearnedWords);
        setSessionSeed(unlearnedWords);
      } catch (err) {
        setError(err instanceof Error ? err.message : t.errors.loadCards);
      }
    }

    void loadData();
  }, [pairId, topicId, t.errors.loadCards]);

  const sourceLanguage = useMemo(() => {
    if (!languagePair || !languages) {
      return null;
    }

    return languages.find((item) => item.id === languagePair.source_language_id) ?? null;
  }, [languagePair, languages]);

  const targetLanguage = useMemo(() => {
    if (!languagePair || !languages) {
      return null;
    }

    return languages.find((item) => item.id === languagePair.target_language_id) ?? null;
  }, [languagePair, languages]);

  if (!pairId || !topicId) {
    return (
      <main className="min-h-[calc(100vh-3.5rem)] bg-background py-5 sm:min-h-[calc(100vh-4rem)] sm:py-8">
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
          <p className="text-destructive">{t.errors.loadCards}</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-[calc(100vh-3.5rem)] bg-background py-5 sm:min-h-[calc(100vh-4rem)] sm:py-8">
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
          <Link
            to={`/app/pair/${pairId}/topic/${topicId}`}
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            ← {t.test.backToTopic}
          </Link>

          <p className="mt-6 text-destructive">{error}</p>
        </div>
      </main>
    );
  }

  if (!topic || !languagePair || !languages || !wordEntries || !sessionCards) {
    return (
      <main className="min-h-[calc(100vh-3.5rem)] bg-background py-5 sm:min-h-[calc(100vh-4rem)] sm:py-8">
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
          <p>{t.common.loading}</p>
        </div>
      </main>
    );
  }

  const pairColor = getPairColorStyles(getTopicColorKey(topic, languagePair.color_key));

  if (wordEntries.length === 0) {
    return (
      <main className={cn('flex-1 py-5 sm:py-8', pairColor.pageBackground)}>
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
          <Link
            to={`/app/pair/${pairId}/topic/${topicId}`}
            className={cn('text-sm font-medium transition-colors hover:opacity-80', pairColor.text)}
          >
            ← {t.common.back}: {topic.name}
          </Link>

          <div
            className={cn(
              'mt-8 rounded-xl border border-l-4 border-dashed bg-card p-8 text-center',
              pairColor.border,
            )}
          >
            <h1 className="text-xl font-semibold">{t.cards.noCards}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{t.cards.noCardsDescription}</p>
          </div>
        </div>
      </main>
    );
  }

  const sourceLanguageName =
    languagePair.source_language_custom?.trim() ||
    (sourceLanguage
      ? getLanguageName(
          sourceLanguage.code,
          language,
          sourceLanguage.native_name || sourceLanguage.name,
        )
      : t.languagePairs.language1);

  const targetLanguageName =
    languagePair.target_language_custom?.trim() ||
    (targetLanguage
      ? getLanguageName(
          targetLanguage.code,
          language,
          targetLanguage.native_name || targetLanguage.name,
        )
      : t.languagePairs.language2);

  const permanentLearnedCount = wordEntries.filter((word) => learnedWordIds.has(word.id)).length;
  const sessionTotal = sessionSeed.length;
  const sessionRememberedCount = Math.max(0, sessionTotal - sessionCards.length);
  const sessionPercentage =
    sessionTotal > 0 ? Math.round((sessionRememberedCount / sessionTotal) * 100) : 0;

  function resetCardState() {
    setIsFlipped(false);
  }

  function saveCardReview(wordEntryId: string, remembered: boolean) {
    const skill: SrsSkill = direction === 'source-to-target' ? 'recognition' : 'recall';
    const rating = remembered ? 'good' : 'again';

    void Promise.all([
      recordSrsReview(wordEntryId, skill, rating),
      recordStudyResult(wordEntryId, remembered),
    ]).catch((saveError) => {
      setError(saveError instanceof Error ? saveError.message : t.errors.saveProgress);
    });
  }

  function markStillLearning() {
    const cards = sessionCards;

    if (!cards || cards.length === 0) {
      return;
    }

    saveCardReview(cards[0].id, false);

    if (cards.length === 1) {
      resetCardState();
      return;
    }

    setSessionCards([...cards.slice(1), cards[0]]);
    resetCardState();
  }

  function markRemembered() {
    const cards = sessionCards;

    if (!cards || cards.length === 0) {
      return;
    }

    saveCardReview(cards[0].id, true);
    setSessionCards(cards.slice(1));
    resetCardState();
  }

  function restartSession() {
    setSessionCards([...sessionSeed]);
    resetCardState();
  }

  function studyAllWords() {
    const words = wordEntries;

    if (!words || words.length === 0) {
      return;
    }

    setSessionSeed([...words]);
    setSessionCards([...words]);
    resetCardState();
  }

  function changeDirection(nextDirection: CardDirection) {
    setDirection(nextDirection);
    resetCardState();
  }

  function flipCard() {
    setIsFlipped((current) => !current);
  }

  if (sessionCards.length === 0 && sessionTotal === 0) {
    return (
      <main className={cn('flex-1 py-5 sm:py-8', pairColor.pageBackground)}>
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
          <Link
            to={`/app/pair/${pairId}/topic/${topicId}`}
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            ← {t.common.back}: {topic.name}
          </Link>

          <section
            className={cn(
              'vocab-pop-in mt-8 rounded-2xl border border-l-4 bg-card p-6 text-center shadow-sm sm:p-10',
              pairColor.border,
            )}
          >
            <p className="text-sm font-medium text-muted-foreground">
              {t.words.learned}: {permanentLearnedCount} / {wordEntries.length}
            </p>
            <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              {t.cards.allLearned}
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
              {t.cards.allLearnedDescription}
            </p>

            <div className="mx-auto mt-6 grid max-w-sm gap-3 sm:grid-cols-2">
              <Button type="button" onClick={studyAllWords} className="min-h-11">
                {t.cards.studyAllWords}
              </Button>
              <Link
                to={`/app/pair/${pairId}/topic/${topicId}`}
                className="inline-flex min-h-11 items-center justify-center rounded-lg border bg-background px-4 text-sm font-medium transition-all active:scale-[0.98] hover:bg-muted"
              >
                {t.test.backToTopic}
              </Link>
            </div>
          </section>
        </div>
      </main>
    );
  }

  if (sessionCards.length === 0) {
    return (
      <main className={cn('flex-1 py-5 sm:py-8', pairColor.pageBackground)}>
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
          <Link
            to={`/app/pair/${pairId}/topic/${topicId}`}
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            ← {t.common.back}: {topic.name}
          </Link>

          <section
            className={cn(
              'vocab-pop-in mt-8 rounded-2xl border border-l-4 bg-card p-6 text-center shadow-sm sm:p-10',
              pairColor.border,
            )}
          >
            <p className="text-sm font-medium text-muted-foreground">
              {t.cards.remembered}: {sessionTotal} / {sessionTotal}
            </p>
            <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              {t.cards.sessionComplete}
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
              {t.cards.sessionCompleteDescription}
            </p>

            <div className="mx-auto mt-6 grid max-w-sm gap-3 sm:grid-cols-2">
              <Button type="button" onClick={restartSession} className="min-h-11">
                {t.cards.restartSession}
              </Button>
              <Link
                to={`/app/pair/${pairId}/topic/${topicId}`}
                className="inline-flex min-h-11 items-center justify-center rounded-lg border bg-background px-4 text-sm font-medium transition-all active:scale-[0.98] hover:bg-muted"
              >
                {t.test.backToTopic}
              </Link>
            </div>
          </section>
        </div>
      </main>
    );
  }

  const currentWord = sessionCards[0];
  const frontText =
    direction === 'source-to-target' ? currentWord.source_text : currentWord.target_text;
  const backText =
    direction === 'source-to-target' ? currentWord.target_text : currentWord.source_text;
  const frontLanguage = direction === 'source-to-target' ? sourceLanguageName : targetLanguageName;
  const backLanguage = direction === 'source-to-target' ? targetLanguageName : sourceLanguageName;

  return (
    <main
      className={cn(
        'flex min-h-0 flex-1 overflow-hidden py-2 sm:block sm:overflow-visible sm:py-8',
        pairColor.pageBackground,
      )}
    >
      <div className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col px-3 sm:block sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <p className="hidden min-w-0 truncate text-sm font-medium text-muted-foreground sm:block">
            {topic.name}
          </p>

          <Link
            to={`/app/pair/${pairId}/topic/${topicId}`}
            className="inline-flex min-h-8 shrink-0 items-center justify-center rounded-lg border border-brand/25 bg-brand/10 px-2.5 text-xs font-medium text-brand transition-all active:scale-[0.98] hover:bg-brand/15 sm:min-h-10 sm:px-4 sm:text-sm"
          >
            <span className="mr-1.5 text-base leading-none" aria-hidden="true">
              ×
            </span>
            {t.cards.finishSession}
          </Link>
        </div>

        <section
          className={cn(
            'mt-2 shrink-0 rounded-xl border border-l-4 bg-card px-3 py-2.5 sm:mt-6 sm:rounded-2xl sm:p-5',
            pairColor.border,
          )}
        >
          <div className="grid grid-cols-2 gap-3 text-center text-xs text-muted-foreground">
            <p>
              {t.cards.remembered}:{' '}
              <span className="font-bold text-foreground">
                {sessionRememberedCount} / {sessionTotal}
              </span>
            </p>
            <p>
              {t.cards.remaining}:{' '}
              <span className="font-bold text-foreground">{sessionCards.length}</span>
            </p>
          </div>

          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted sm:mt-4 sm:h-2">
            <div
              className={cn('h-full rounded-full transition-[width] duration-300', pairColor.dot)}
              style={{ width: `${sessionPercentage}%` }}
            />
          </div>
        </section>

        <div className="mt-2 grid shrink-0 grid-cols-2 gap-2 sm:mt-6">
          <Button
            type="button"
            variant="choice"
            aria-pressed={direction === 'source-to-target'}
            className="min-h-9 whitespace-normal px-2 text-xs sm:min-h-11 sm:px-4 sm:text-sm"
            onClick={() => changeDirection('source-to-target')}
          >
            {sourceLanguageName} → {targetLanguageName}
          </Button>
          <Button
            type="button"
            variant="choice"
            aria-pressed={direction === 'target-to-source'}
            className="min-h-9 whitespace-normal px-2 text-xs sm:min-h-11 sm:px-4 sm:text-sm"
            onClick={() => changeDirection('target-to-source')}
          >
            {targetLanguageName} → {sourceLanguageName}
          </Button>
        </div>

        <button
          key={`${currentWord.id}-${direction}`}
          type="button"
          onClick={flipCard}
          className={cn(
            'vocab-card-enter mt-2 flex min-h-0 w-full flex-1 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border border-l-4 bg-card p-3 text-center shadow-sm transition-all active:scale-[0.99] sm:mt-6 sm:min-h-80 sm:p-8',
            pairColor.border,
          )}
        >
          {!isFlipped ? (
            <>
              <p className="text-sm text-muted-foreground">{frontLanguage}</p>
              <div className="mt-2 flex max-w-full items-center justify-center gap-2 sm:mt-4">
                <p
                  className={cn(
                    'min-w-0 wrap-break-word text-2xl font-semibold sm:text-4xl',
                    pairColor.text,
                  )}
                >
                  {frontText}
                </p>
                {preferences.transcription && direction === 'source-to-target' && (
                  <PronunciationButton
                    text={currentWord.source_text}
                    languageCode={sourceLanguage?.code ?? null}
                    languageName={sourceLanguageName}
                    preferredLocale={currentWord.pronunciation_locale}
                    className="shrink-0"
                  />
                )}
              </div>
              {preferences.transcription &&
                direction === 'source-to-target' &&
                currentWord.transcription && (
                  <p className="mt-2 text-sm font-medium text-muted-foreground">
                    {currentWord.transcription}
                    {sourceLanguage?.code === 'en' && (
                      <PronunciationLocaleBadge
                        locale={currentWord.pronunciation_locale}
                        className="ml-2 align-middle"
                      />
                    )}
                  </p>
                )}
              <p className="mt-3 text-xs text-muted-foreground sm:mt-8 sm:text-sm">
                {t.cards.reveal}
              </p>
            </>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">{backLanguage}</p>
              <div className="mt-2 flex max-w-full items-center justify-center gap-2 sm:mt-4">
                <p
                  className={cn(
                    'min-w-0 wrap-break-word text-2xl font-semibold sm:text-4xl',
                    pairColor.text,
                  )}
                >
                  {backText}
                </p>
                {preferences.transcription && direction === 'target-to-source' && (
                  <PronunciationButton
                    text={currentWord.source_text}
                    languageCode={sourceLanguage?.code ?? null}
                    languageName={sourceLanguageName}
                    preferredLocale={currentWord.pronunciation_locale}
                    className="shrink-0"
                  />
                )}
              </div>
              {preferences.transcription &&
                direction === 'target-to-source' &&
                currentWord.transcription && (
                  <p className="mt-2 text-sm font-medium text-muted-foreground">
                    {currentWord.transcription}
                    {sourceLanguage?.code === 'en' && (
                      <PronunciationLocaleBadge
                        locale={currentWord.pronunciation_locale}
                        className="ml-2 align-middle"
                      />
                    )}
                  </p>
                )}

              {((preferences.meaning && currentWord.meaning) ||
                (preferences.encounterSource && currentWord.encounter_source)) && (
                <div className="mt-3 w-full space-y-2 border-t pt-3 sm:mt-8 sm:space-y-5 sm:pt-6">
                  {preferences.meaning && currentWord.meaning && (
                    <div>
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">
                        {t.words.meaning}
                      </p>
                      <p className="mt-1 line-clamp-3 wrap-break-word text-sm sm:mt-2 sm:line-clamp-none sm:text-base">
                        {currentWord.meaning}
                      </p>
                    </div>
                  )}
                  {preferences.encounterSource && currentWord.encounter_source && (
                    <p className="line-clamp-2 wrap-break-word text-xs text-muted-foreground sm:line-clamp-none sm:text-sm">
                      {t.vocabulary.encounterSource}: {currentWord.encounter_source}
                    </p>
                  )}
                </div>
              )}
            </>
          )}
        </button>

        {isFlipped && (
          <div className="vocab-pop-in mt-2 grid shrink-0 grid-cols-2 gap-2 pb-[max(0.125rem,env(safe-area-inset-bottom))] sm:mt-4 sm:gap-3 sm:pb-0">
            <Button
              type="button"
              variant="danger"
              className="min-h-10 whitespace-normal px-2 text-xs sm:min-h-12 sm:px-4 sm:text-sm"
              onClick={markStillLearning}
            >
              <X aria-hidden="true" />
              {t.cards.stillLearning}
            </Button>
            <Button
              type="button"
              variant="success"
              className="min-h-10 whitespace-normal px-2 text-xs sm:min-h-12 sm:px-4 sm:text-sm"
              onClick={markRemembered}
            >
              <Check aria-hidden="true" />
              {t.cards.rememberedButton}
            </Button>
          </div>
        )}
      </div>
    </main>
  );
}
