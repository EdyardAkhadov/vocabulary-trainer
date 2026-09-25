import { ListeningPrompt } from '@/features/listening/ListeningPrompt';
import { DictationTest } from '@/features/dictation/DictationTest';
import { getDictationCopy } from '@/shared/i18n/dictation';
import { listeningWords } from '@/features/listening/model';
import { getListeningCopy } from '@/shared/i18n/listening';
import { getTestCollection } from '@/features/pair-tests/api';
import { getPairTestCopy } from '@/shared/i18n/pair-tests';
import { AnswerKeyboard } from '@/features/answer-keyboard/AnswerKeyboard';
import { getWrittenCopy } from '@/shared/i18n/written-tests';
import {
  buildQuestions,
  sampleTestWords,
  type TestMode,
  type TestQuestion,
} from '@/features/difficult-words/questions';
import { getDifficultIds } from '@/features/difficult-words/api';
import { getDifficultCopy } from '@/shared/i18n/difficult';
import { startRewardTest, answerRewardTest } from '@/entities/rewards/api';
import { getRewardsCopy } from '@/shared/i18n/rewards';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';

import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { Button } from '@/components/ui/button';
import { getLanguagePair, type LanguagePair } from '@/entities/language-pair/api';
import { getLanguages, type Language } from '@/entities/language/api';
import { recordSrsReview, type SrsSkill } from '@/entities/srs/api';
import { recordStudyResult } from '@/entities/study-progress/api';
import { getTopic, type Topic } from '@/entities/topic/api';
import { type WordEntry } from '@/entities/word-entry/api';
import { getLanguageName } from '@/shared/i18n/language-names';

type TestScope = 'unlearned' | 'all' | 'difficult';
type FeedbackMode = 'immediate' | 'end';

type TestAnswerRecord = {
  wordEntryId: string;
  question: string;
  selectedAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  topicName?: string;
};

export function TestsPage() {
  const { pairId, topicId } = useParams();
  const [search] = useSearchParams();
  return <TestsContent key={`${pairId}:${topicId}:${search.get('scope') ?? ''}`} />;
}
function TestsContent() {
  const { pairId, topicId } = useParams();
  const { language, t } = useAppLanguage();

  const [search] = useSearchParams();
  const [listening, setListening] = useState(false);
  const [dictation, setDictation] = useState(false);
  const audioCopy = getListeningCopy(language);
  const pairCopy = getPairTestCopy(language);
  const backPath = topicId ? `/app/pair/${pairId}/topic/${topicId}` : `/app/pair/${pairId}`;
  const [topicNames, setTopicNames] = useState<Record<string, string>>({});
  const writtenCopy = getWrittenCopy(language);
  const [answerFormat, setAnswerFormat] = useState<'choice' | 'written'>('choice');
  const [typedAnswer, setTypedAnswer] = useState('');
  const answerInput = useRef<HTMLInputElement>(null);
  const difficultCopy = getDifficultCopy(language);
  const [difficultIds, setDifficultIds] = useState<Set<string>>(new Set());
  const [difficultUnavailable, setDifficultUnavailable] = useState(false);
  const rewardCopy = getRewardsCopy(language);
  const [rewardSession, setRewardSession] = useState<string | null>(null);
  const [earned, setEarned] = useState(0);
  const actionLock = useRef(false);
  const [topic, setTopic] = useState<Topic | null>(null);
  const [languagePair, setLanguagePair] = useState<LanguagePair | null>(null);
  const [languages, setLanguages] = useState<Language[] | null>(null);
  const [wordEntries, setWordEntries] = useState<WordEntry[] | null>(null);
  const [learnedWordIds, setLearnedWordIds] = useState<Set<string>>(new Set());
  const [scope, setScope] = useState<TestScope>(() =>
    search.get('scope') === 'difficult' ? 'difficult' : 'unlearned',
  );
  const [mode, setMode] = useState<TestMode>('source-to-target');
  const [feedbackMode, setFeedbackMode] = useState<FeedbackMode>('immediate');
  const [questions, setQuestions] = useState<TestQuestion[] | null>(null);
  const [answers, setAnswers] = useState<TestAnswerRecord[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [isSavingResult, setIsSavingResult] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!pairId) return;
    let live = true;
    async function loadData() {
      try {
        const [topicData, pairData, languagesData, collection] = await Promise.all([
          topicId ? getTopic(topicId) : Promise.resolve(null),
          getLanguagePair(pairId!),
          getLanguages(),
          getTestCollection(pairId!, topicId ?? null),
        ]);
        if (!live) return;
        setTopic(topicData);
        setLanguagePair(pairData);
        setLanguages(languagesData);
        setWordEntries(collection.words);
        setLearnedWordIds(collection.learned);
        setDifficultIds(collection.difficult);
        setTopicNames(collection.topics);
      } catch (err) {
        if (live) setError(err instanceof Error ? err.message : t.errors.loadTest);
      }
    }
    void loadData();
    return () => {
      live = false;
    };
  }, [pairId, topicId, t.errors.loadTest]);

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

  if (!pairId) {
    return (
      <main className="bg-background py-4 sm:py-8">
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
          <p className="text-destructive">{t.errors.loadTest}</p>
        </div>
      </main>
    );
  }

  if (error && !languagePair) {
    return (
      <main className="bg-background py-4 sm:py-8">
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
          <Link to={backPath} className="text-sm text-muted-foreground hover:text-foreground">
            ← {t.common.back}
          </Link>
          <p className="mt-6 text-destructive">{error}</p>
        </div>
      </main>
    );
  }

  if ((topicId && !topic) || !languagePair || !languages || !wordEntries) {
    return (
      <main className="bg-background py-4 sm:py-8">
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">{t.common.loading}</div>
      </main>
    );
  }

  const words = wordEntries;
  const unlearnedWords = words.filter((word) => !learnedWordIds.has(word.id));
  const learnedCount = words.length - unlearnedWords.length;
  const difficultWords = words.filter((word) => difficultIds.has(word.id));
  const selectedWords =
    scope === 'all' ? words : scope === 'difficult' ? difficultWords : unlearnedWords;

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

  async function startTest() {
    setError(null);

    if (scope === 'unlearned' && selectedWords.length === 0) {
      setError(t.test.noUnlearnedWords);
      return;
    }

    if (scope === 'difficult' && difficultUnavailable) {
      setError(t.errors.loadData);
      return;
    }
    if (scope === 'difficult' && !selectedWords.length) {
      setError(difficultCopy.empty);
      return;
    }
    const eligible = listening
      ? listeningWords(selectedWords, words)
      : mode.startsWith('meaning')
        ? selectedWords.filter((word) => word.meaning?.trim())
        : selectedWords;
    const generatedQuestions = buildQuestions(
      sampleTestWords(eligible),
      mode,
      listening || scope === 'difficult' ? words : eligible,
      answerFormat === 'written',
    );

    if (generatedQuestions.length === 0) {
      setError(
        listening
          ? audioCopy.needsWords
          : answerFormat === 'written'
            ? writtenCopy.noMeaning
            : mode.startsWith('meaning')
              ? t.test.meaningNeedsFour
              : t.test.needsFour,
      );
      return;
    }

    await beginQuestions(generatedQuestions);
  }

  async function beginQuestions(items: TestQuestion[]) {
    if (actionLock.current) return;
    actionLock.current = true;
    setIsSavingResult(true);
    setError(null);
    try {
      const session = await startRewardTest(
        items.map((item) => item.wordEntry.id),
        mode,
        answerFormat,
      );
      setRewardSession(session);
      setEarned(0);
      setQuestions(items);
      setAnswers([]);
      setCurrentIndex(0);
      setSelectedAnswer(null);
      setTypedAnswer('');
      setCorrectAnswers(0);
    } catch {
      setError(t.errors.saveProgress);
    } finally {
      actionLock.current = false;
      setIsSavingResult(false);
    }
  }

  async function selectAnswer(answer: string) {
    if (selectedAnswer !== null || !questions || !rewardSession || actionLock.current) return;
    const currentQuestion = questions[currentIndex];
    actionLock.current = true;
    setIsSavingResult(true);
    setError(null);
    try {
      const result = await answerRewardTest(rewardSession, currentQuestion.wordEntry.id, answer);
      void getDifficultIds(currentQuestion.wordEntry.topic_id)
        .then((ids) => {
          setDifficultIds((previous) => {
            const updated = new Set(previous);
            for (const word of words)
              if (word.topic_id === currentQuestion.wordEntry.topic_id) updated.delete(word.id);
            for (const id of ids) updated.add(id);
            return updated;
          });
          setDifficultUnavailable(false);
        })
        .catch(() => setDifficultUnavailable(true));
      answerInput.current?.blur();
      const isCorrect = result.correct;
      setSelectedAnswer(answer);
      setAnswers((current) => [
        ...current,
        {
          wordEntryId: currentQuestion.wordEntry.id,
          question: currentQuestion.question,
          topicName: !topicId ? topicNames[currentQuestion.wordEntry.topic_id] : undefined,
          selectedAnswer: answer,
          correctAnswer: currentQuestion.correctAnswer,
          isCorrect,
        },
      ]);
      if (isCorrect) setCorrectAnswers((current) => current + 1);
      setEarned((current) => current + result.earned);
      const srsSkill: SrsSkill | null =
        mode === 'source-to-target' ? 'recognition' : mode === 'target-to-source' ? 'recall' : null;
      const writes = await Promise.allSettled([
        recordStudyResult(currentQuestion.wordEntry.id, isCorrect),
        srsSkill
          ? recordSrsReview(currentQuestion.wordEntry.id, srsSkill, isCorrect ? 'good' : 'again')
          : Promise.resolve(),
      ]);
      if (writes.some((item) => item.status === 'rejected')) setError(t.errors.saveProgress);
    } catch {
      setError(t.errors.saveProgress);
    } finally {
      actionLock.current = false;
      setIsSavingResult(false);
    }
  }

  function nextQuestion() {
    setCurrentIndex((current) => Math.min(current + 1, answers.length));
    setSelectedAnswer(null);
    setTypedAnswer('');
  }

  function restartTest() {
    setRewardSession(null);
    setEarned(0);
    setQuestions(null);
    setAnswers([]);
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setTypedAnswer('');
    setCorrectAnswers(0);
    setError(null);
  }

  if (words.length === 0) {
    return (
      <main className="bg-background py-4 sm:py-8">
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
          <Link to={backPath} className="text-sm text-muted-foreground hover:text-foreground">
            ← {t.common.back}
          </Link>

          <div className="mt-6 rounded-xl border border-dashed p-6 text-center sm:p-8">
            <h1 className="text-xl font-semibold">{t.test.noWords}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{t.test.noWordsDescription}</p>
          </div>
        </div>
      </main>
    );
  }

  if (dictation) {
    return (
      <DictationTest
        words={selectedWords}
        source={{
          name: sourceLanguageName,
          code: sourceLanguage?.code,
          speechName: languagePair.source_language_custom || sourceLanguage?.name,
        }}
        target={{
          name: targetLanguageName,
          code: targetLanguage?.code,
          speechName: languagePair.target_language_custom || targetLanguage?.name,
        }}
        title={topic?.name ?? languagePair.name}
        onBack={() => setDictation(false)}
      />
    );
  }

  if (questions === null) {
    return (
      <main className="flex min-h-0 flex-1 overflow-y-auto bg-background py-2 sm:block sm:overflow-visible sm:py-8">
        <div className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col px-3 sm:block sm:px-6">
          <div className="flex shrink-0 items-center justify-between gap-3">
            <Link
              to={backPath}
              className="inline-flex min-h-10 items-center px-1 text-sm font-medium text-brand hover:text-brand/80"
            >
              ← {t.common.back}
            </Link>

            <p className="min-w-0 truncate text-xs font-medium text-muted-foreground sm:text-sm">
              {topic?.name ?? languagePair.name}
            </p>
          </div>

          <section className="mt-2 shrink-0 rounded-xl border bg-card px-3 py-2.5 sm:mt-6 sm:rounded-2xl sm:p-5">
            <div className="grid grid-cols-2 gap-3 text-center text-xs text-muted-foreground sm:flex sm:items-end sm:justify-between sm:text-sm">
              <p>
                {t.words.learnedProgress}:{' '}
                <span className="font-bold text-foreground">
                  {learnedCount} / {words.length}
                </span>
              </p>
              <p>
                {t.cards.remaining}:{' '}
                <span className="font-bold text-foreground">{unlearnedWords.length}</span>
              </p>
            </div>
          </section>

          {error && (
            <div className="mt-2 line-clamp-2 shrink-0 rounded-lg border border-destructive/50 bg-destructive/10 p-2 text-xs text-destructive sm:mt-4 sm:p-4 sm:text-sm">
              {error}
            </div>
          )}

          <section className="mt-2 shrink-0 rounded-xl border bg-card p-3 sm:mt-4 sm:p-6">
            <h2 className="text-sm font-semibold sm:text-xl">{t.test.wordScope}</h2>
            <p className="mt-1 hidden text-sm text-muted-foreground sm:block">
              {t.test.wordScopeDescription}
            </p>

            <div className="mt-2 grid grid-cols-2 gap-2 sm:mt-4 sm:gap-3">
              <Button
                type="button"
                variant="choice"
                disabled={isSavingResult}
                aria-pressed={scope === 'unlearned'}
                className="h-9 min-h-9 overflow-hidden whitespace-normal px-2 text-xs sm:h-auto sm:min-h-12 sm:px-4 sm:py-3 sm:text-sm"
                onClick={() => setScope('unlearned')}
              >
                {t.test.unlearnedOnly} ({unlearnedWords.length})
              </Button>

              <Button
                type="button"
                variant="choice"
                disabled={isSavingResult}
                aria-pressed={scope === 'all'}
                className="h-9 min-h-9 overflow-hidden whitespace-normal px-2 text-xs sm:h-auto sm:min-h-12 sm:px-4 sm:py-3 sm:text-sm"
                onClick={() => setScope('all')}
              >
                {t.test.allWords} ({words.length})
              </Button>
              <Button
                type="button"
                variant="choice"
                aria-pressed={scope === 'difficult'}
                disabled={difficultUnavailable || isSavingResult}
                className="col-span-2 min-h-10 whitespace-normal text-xs sm:text-sm"
                onClick={() => setScope('difficult')}
              >
                {difficultCopy.title} ({difficultWords.length})
              </Button>
            </div>
          </section>

          <section className="mt-2 shrink-0 rounded-xl border bg-card p-3 sm:mt-4 sm:p-6">
            <h2 className="text-sm font-semibold sm:text-xl">{t.test.feedbackTiming}</h2>
            <p className="mt-1 hidden text-sm text-muted-foreground sm:block">
              {t.test.feedbackTimingDescription}
            </p>

            <div className="mt-2 grid grid-cols-2 gap-2 sm:mt-4 sm:gap-3">
              <Button
                type="button"
                variant="choice"
                disabled={isSavingResult}
                aria-pressed={feedbackMode === 'immediate'}
                className="h-9 min-h-9 overflow-hidden whitespace-normal px-2 text-xs sm:h-auto sm:min-h-12 sm:px-4 sm:py-3 sm:text-sm"
                onClick={() => setFeedbackMode('immediate')}
              >
                {t.test.feedbackImmediate}
              </Button>

              <Button
                type="button"
                variant="choice"
                disabled={isSavingResult}
                aria-pressed={feedbackMode === 'end'}
                className="h-9 min-h-9 overflow-hidden whitespace-normal px-2 text-xs sm:h-auto sm:min-h-12 sm:px-4 sm:py-3 sm:text-sm"
                onClick={() => setFeedbackMode('end')}
              >
                {t.test.feedbackAtEnd}
              </Button>
            </div>
          </section>

          <section className="mt-2 min-h-0 rounded-xl border bg-card p-3 sm:mt-4 sm:p-6">
            <div
              className="mb-3 grid grid-cols-2 gap-2"
              role="group"
              aria-label={writtenCopy.written}
            >
              <Button
                type="button"
                variant="choice"
                disabled={isSavingResult}
                aria-pressed={!listening && answerFormat === 'choice'}
                className="min-h-10 whitespace-normal px-2 text-xs sm:text-sm"
                onClick={() => {
                  setListening(false);
                  setAnswerFormat('choice');
                }}
              >
                {writtenCopy.choice}
              </Button>
              <Button
                type="button"
                variant="choice"
                disabled={isSavingResult}
                aria-pressed={answerFormat === 'written'}
                className="min-h-10 whitespace-normal px-2 text-xs sm:text-sm"
                onClick={() => {
                  setListening(false);
                  setAnswerFormat('written');
                }}
              >
                {writtenCopy.written}
              </Button>
            </div>
            <Button
              type="button"
              variant="choice"
              aria-pressed={listening}
              disabled={isSavingResult}
              className="mb-3 min-h-12 w-full whitespace-normal"
              onClick={() => {
                setListening(true);
                setAnswerFormat('choice');
                setMode('source-to-target');
              }}
            >
              {audioCopy.title}
            </Button>
            <Button
              type="button"
              variant="choice"
              className="mb-3 min-h-12 w-full whitespace-normal"
              disabled={isSavingResult || !selectedWords.length}
              onClick={() => setDictation(true)}
            >
              {getDictationCopy(language).title} →
            </Button>
            {!listening && (
              <>
                <h2 className="text-sm font-semibold sm:text-xl">{t.test.mode}</h2>
                <p className="mt-1 hidden text-sm text-muted-foreground sm:block">
                  {t.test.modeDescription}
                </p>

                <div className="mt-2 grid grid-cols-2 gap-2 sm:mt-4 sm:gap-3">
                  <Button
                    type="button"
                    variant="choice"
                    disabled={isSavingResult}
                    aria-pressed={mode === 'source-to-target'}
                    className="h-9 min-h-9 overflow-hidden whitespace-normal px-2 text-xs sm:h-auto sm:min-h-14 sm:px-4 sm:py-3 sm:text-sm"
                    onClick={() => {
                      setListening(false);
                      setMode('source-to-target');
                    }}
                  >
                    {sourceLanguageName} → {targetLanguageName}
                  </Button>

                  <Button
                    type="button"
                    variant="choice"
                    disabled={isSavingResult}
                    aria-pressed={mode === 'target-to-source'}
                    className="h-9 min-h-9 overflow-hidden whitespace-normal px-2 text-xs sm:h-auto sm:min-h-14 sm:px-4 sm:py-3 sm:text-sm"
                    onClick={() => {
                      setListening(false);
                      setMode('target-to-source');
                    }}
                  >
                    {targetLanguageName} → {sourceLanguageName}
                  </Button>

                  <Button
                    type="button"
                    variant="choice"
                    disabled={isSavingResult}
                    aria-pressed={mode === 'meaning-to-source'}
                    className="h-9 min-h-9 overflow-hidden whitespace-normal px-2 text-xs sm:h-auto sm:min-h-14 sm:px-4 sm:py-3 sm:text-sm"
                    onClick={() => {
                      setListening(false);
                      setMode('meaning-to-source');
                    }}
                  >
                    {t.words.meaning} → {sourceLanguageName}
                  </Button>

                  <Button
                    type="button"
                    variant="choice"
                    disabled={isSavingResult}
                    aria-pressed={mode === 'meaning-to-target'}
                    className="h-9 min-h-9 overflow-hidden whitespace-normal px-2 text-xs sm:h-auto sm:min-h-14 sm:px-4 sm:py-3 sm:text-sm"
                    onClick={() => {
                      setListening(false);
                      setMode('meaning-to-target');
                    }}
                  >
                    {t.words.meaning} → {targetLanguageName}
                  </Button>
                </div>
              </>
            )}
            {selectedWords.length > 1000 && (
              <p className="mt-2 text-xs text-muted-foreground">{pairCopy.limit}</p>
            )}
            <Button
              type="button"
              variant="brand"
              className="mt-2 min-h-10 w-full sm:mt-5 sm:min-h-11"
              disabled={isSavingResult}
              onClick={() => {
                void startTest();
              }}
            >
              {t.test.start}
            </Button>
          </section>
        </div>
      </main>
    );
  }

  if (currentIndex >= questions.length) {
    const percentage = Math.round((correctAnswers / questions.length) * 100);

    return (
      <main className="bg-background py-4 sm:py-8">
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
          <div className="vocab-pop-in rounded-2xl border bg-card p-5 text-center sm:p-8">
            <p className="text-sm text-muted-foreground">{t.test.complete}</p>
            <h1 className="mt-3 text-4xl font-bold">{percentage}%</h1>
            <p className="mt-3 text-muted-foreground">
              {correctAnswers} {t.test.correctCount} / {questions.length}
            </p>

            {earned > 0 && (
              <p className="mt-3 font-semibold text-green-700">
                +{earned} {rewardCopy.points}
              </p>
            )}
            {error && (
              <p role="alert" className="mt-3 text-destructive">
                {error}
              </p>
            )}
            <div className="mt-8 grid gap-3 sm:flex sm:justify-center">
              {answers.some((answer) => !answer.isCorrect) && (
                <Button
                  type="button"
                  disabled={isSavingResult}
                  onClick={() => {
                    const wrong = new Set(
                      answers
                        .filter((answer) => !answer.isCorrect)
                        .map((answer) => answer.wordEntryId),
                    );
                    void beginQuestions(
                      questions.filter((question) => wrong.has(question.wordEntry.id)),
                    );
                  }}
                >
                  {difficultCopy.retry}
                </Button>
              )}
              <Link
                to="/app/practice#difficult-words"
                className="inline-flex min-h-11 items-center justify-center rounded-lg border px-3 text-brand"
              >
                {difficultCopy.title}
              </Link>
              <Link
                to="/app/rewards"
                className="inline-flex min-h-11 items-center justify-center rounded-lg border px-3 text-brand"
              >
                {rewardCopy.title}
              </Link>
              <Button type="button" disabled={isSavingResult} onClick={restartTest}>
                {t.test.tryAgain}
              </Button>

              <Link
                to={backPath}
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-input bg-background px-3 text-sm font-medium transition-colors hover:bg-muted"
              >
                {topicId ? t.test.backToTopic : pairCopy.back}
              </Link>
            </div>
          </div>

          {answers.length > 0 && (
            <section className="mt-4 rounded-2xl border bg-card p-4 sm:mt-6 sm:p-6">
              <h2 className="text-xl font-semibold">{t.test.reviewAnswers}</h2>

              <div className="mt-4 space-y-3">
                {[...answers]
                  .sort((a, b) => Number(a.isCorrect) - Number(b.isCorrect))
                  .map((answer, index) => (
                    <div
                      key={`${answer.wordEntryId}-${index}`}
                      className="rounded-xl border bg-background p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="wrap-break-word font-semibold">{answer.question}</p>
                          {answer.topicName && (
                            <p className="mt-1 text-xs text-muted-foreground">{answer.topicName}</p>
                          )}
                        </div>
                        <span
                          className={
                            answer.isCorrect
                              ? 'shrink-0 text-sm font-semibold text-green-700 dark:text-green-400'
                              : 'shrink-0 text-sm font-semibold text-destructive'
                          }
                        >
                          {answer.isCorrect ? t.test.correct : t.test.wrong}
                        </span>
                      </div>

                      <p className="mt-3 text-sm">
                        <span className="text-muted-foreground">{t.test.yourAnswer}: </span>
                        <strong>{answer.selectedAnswer}</strong>
                      </p>

                      {!answer.isCorrect && (
                        <p className="mt-1 text-sm">
                          <span className="text-muted-foreground">{t.test.correctAnswer}: </span>
                          <strong>{answer.correctAnswer}</strong>
                        </p>
                      )}
                    </div>
                  ))}
              </div>
            </section>
          )}
        </div>
      </main>
    );
  }

  const currentQuestion = questions[currentIndex];
  const isAnswered = selectedAnswer !== null;
  const selectedWasCorrect = answers[currentIndex]?.isCorrect ?? false;
  const progressPercentage = Math.round(((currentIndex + 1) / questions.length) * 100);

  return (
    <main className="flex min-h-0 flex-1 overflow-y-auto bg-brand/[0.025] py-2 sm:block sm:overflow-visible sm:bg-background sm:py-8">
      <div className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col px-3 sm:block sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <Link
            to={backPath}
            className="inline-flex min-h-10 items-center px-1 text-sm font-medium text-brand hover:text-brand/80"
          >
            ← {t.common.back}
          </Link>

          <p className="text-xs font-medium text-muted-foreground sm:text-sm">
            {t.test.question} {currentIndex + 1} / {questions.length}
          </p>
        </div>

        <div className="mt-2 h-1 overflow-hidden rounded-full bg-muted sm:mt-3 sm:h-1.5">
          <div
            className="h-full rounded-full bg-brand transition-[width] duration-300"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>

        <div className="mt-1 flex shrink-0 items-center justify-between gap-3 text-[11px] text-muted-foreground sm:mt-2 sm:text-xs">
          <span className="hidden truncate sm:block">{topic?.name ?? languagePair.name}</span>
          {feedbackMode === 'immediate' && (
            <span className="ml-auto">
              {correctAnswers} {t.test.correctCount}
            </span>
          )}
        </div>

        {error && (
          <div className="mt-2 line-clamp-2 shrink-0 rounded-lg border border-destructive/50 bg-destructive/10 p-2 text-xs text-destructive sm:mt-4 sm:p-4 sm:text-sm">
            {error}
          </div>
        )}

        <section
          key={currentQuestion.wordEntry.id}
          className="vocab-card-enter mt-3 flex shrink-0 flex-col rounded-3xl bg-gradient-to-b from-brand/5 to-transparent px-3 py-5 sm:mt-6 sm:block sm:p-8"
        >
          {!topicId && (
            <p className="mb-2 break-words text-center text-xs font-semibold text-brand">
              {topicNames[currentQuestion.wordEntry.topic_id]}
            </p>
          )}
          <p className="shrink-0 text-center text-xs text-muted-foreground sm:text-sm">
            {answerFormat === 'written' ? writtenCopy.prompt : t.test.chooseAnswer}
          </p>

          {listening ? (
            <ListeningPrompt
              key={currentQuestion.wordEntry.id}
              text={currentQuestion.wordEntry.source_text}
              languageCode={sourceLanguage?.code}
              languageName={languagePair.source_language_custom || sourceLanguage?.name}
              preferredLocale={currentQuestion.wordEntry.pronunciation_locale}
              reveal={isAnswered && feedbackMode === 'immediate'}
            />
          ) : (
            <p className="mt-1.5 line-clamp-4 shrink-0 wrap-break-word text-center text-2xl font-semibold leading-tight sm:mt-6 sm:line-clamp-none sm:text-4xl">
              {currentQuestion.question}
            </p>
          )}
          {!listening &&
            !topicId &&
            !mode.startsWith('meaning') &&
            currentQuestion.wordEntry.meaning &&
            words.some(
              (word) =>
                word.id !== currentQuestion.wordEntry.id &&
                (mode === 'source-to-target'
                  ? word.source_text === currentQuestion.question &&
                    word.target_text !== currentQuestion.correctAnswer
                  : word.target_text === currentQuestion.question &&
                    word.source_text !== currentQuestion.correctAnswer),
            ) && (
              <p className="mt-2 text-center text-sm text-muted-foreground">
                {currentQuestion.wordEntry.meaning}
              </p>
            )}
          {answerFormat === 'written' ? (
            <form
              className="mt-3 space-y-2"
              onSubmit={(event) => {
                event.preventDefault();
                if (typedAnswer.trim() && !isAnswered && !isSavingResult)
                  void selectAnswer(typedAnswer);
              }}
            >
              <AnswerKeyboard
                key={currentQuestion.wordEntry.id}
                inputRef={answerInput}
                value={typedAnswer}
                onChange={setTypedAnswer}
                disabled={isAnswered || isSavingResult}
                hidden={isAnswered}
                languageCode={
                  (mode === 'target-to-source' || mode === 'meaning-to-source'
                    ? sourceLanguage
                    : targetLanguage
                  )?.code
                }
              />
              {!isAnswered && (
                <Button
                  type="submit"
                  className="min-h-11 w-full"
                  disabled={isSavingResult || !typedAnswer.trim()}
                >
                  {writtenCopy.check}
                </Button>
              )}
              <p id="written-answer-hint" className="text-xs leading-4 text-muted-foreground">
                {writtenCopy.hint}
              </p>
            </form>
          ) : (
            <div className="mt-2.5 grid shrink-0 grid-cols-2 gap-2 sm:mt-8 sm:gap-3">
              {currentQuestion.options.map((option) => {
                const isCorrectOption = option === currentQuestion.correctAnswer;
                const isSelected = option === selectedAnswer;

                let optionClassName =
                  'h-12 min-h-12 overflow-hidden whitespace-normal px-2 py-1.5 text-sm sm:h-auto sm:min-h-16 sm:px-4 sm:py-3 sm:text-base';

                if (isAnswered && feedbackMode === 'immediate') {
                  if (isCorrectOption) {
                    optionClassName +=
                      ' border-green-600 bg-green-500/10 text-green-700 dark:text-green-400';
                  } else if (isSelected) {
                    optionClassName += ' border-destructive bg-destructive/10 text-destructive';
                  }
                } else if (isAnswered && feedbackMode === 'end' && isSelected) {
                  optionClassName += ' border-foreground bg-muted text-foreground';
                }

                return (
                  <Button
                    key={option}
                    type="button"
                    variant="outline"
                    className={optionClassName}
                    disabled={isAnswered || isSavingResult}
                    onClick={() => selectAnswer(option)}
                  >
                    <span className="line-clamp-2">{option}</span>
                  </Button>
                );
              })}
            </div>
          )}

          {isAnswered && feedbackMode === 'immediate' && (
            <div className="mt-3 min-h-0 border-t pt-3 sm:mt-8 sm:pt-6">
              <p
                className={
                  selectedWasCorrect
                    ? 'font-semibold text-green-700 dark:text-green-400'
                    : 'font-semibold text-destructive'
                }
              >
                {selectedWasCorrect ? t.test.correct : t.test.wrong}
              </p>

              {!selectedWasCorrect && (
                <p className="mt-1 line-clamp-2 text-xs sm:mt-2 sm:text-sm">
                  {t.test.correctAnswer}: <strong>{currentQuestion.correctAnswer}</strong>
                </p>
              )}

              {currentQuestion.wordEntry.meaning && !mode.startsWith('meaning') && (
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground sm:mt-3 sm:text-sm">
                  {t.words.meaning}: {currentQuestion.wordEntry.meaning}
                </p>
              )}

              <Button
                type="button"
                className="mt-2 min-h-10 w-full sm:mt-6 sm:min-h-11"
                disabled={isSavingResult}
                onClick={nextQuestion}
              >
                {currentIndex === questions.length - 1 ? t.test.seeResults : t.test.nextQuestion}
              </Button>
            </div>
          )}

          {isAnswered && feedbackMode === 'end' && (
            <Button
              type="button"
              className="mt-3 min-h-10 w-full sm:mt-5 sm:min-h-11"
              disabled={isSavingResult}
              onClick={nextQuestion}
            >
              {currentIndex === questions.length - 1 ? t.test.seeResults : t.test.nextQuestion}
            </Button>
          )}
        </section>
      </div>
    </main>
  );
}
