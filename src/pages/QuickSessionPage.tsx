import { ListeningPrompt } from '@/features/listening/ListeningPrompt';
import { listeningWords } from '@/features/listening/model';
import { getListeningCopy } from '@/shared/i18n/listening';
import { getDifficultCopy } from '@/shared/i18n/difficult';
import { selectMistakes } from '@/features/quick-session/mistakes';
import { getPairTestCopy } from '@/shared/i18n/pair-tests';
import { useAuth } from '@/app/providers/AuthProvider';
import { useRecentTopics } from '@/features/home/useRecentTopics';
import { TopicRecommendation } from '@/features/home/TopicRecommendation';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { Button } from '@/components/ui/button';
import { AnswerKeyboard } from '@/features/answer-keyboard/AnswerKeyboard';
import { planFormats, type AnswerFormat } from '@/features/quick-session/formats';
import { getMobilePracticeCopy } from '@/shared/i18n/mobile-practice';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getLanguagePairs, type LanguagePair } from '@/entities/language-pair/api';
import { getLanguages, type Language } from '@/entities/language/api';
import { getPairLanguageName } from '@/entities/language-pair/display';
import { getTestCollection } from '@/features/pair-tests/api';
import { buildQuestions, type TestQuestion } from '@/features/difficult-words/questions';
import { selectSession } from '@/features/quick-session/model';
import { startRewardTest, answerRewardTest } from '@/entities/rewards/api';
import { recordStudyResult } from '@/entities/study-progress/api';
import { recordSrsReview } from '@/entities/srs/api';
import { getQuickCopy } from '@/shared/i18n/quick-session';
import { getWrittenCopy } from '@/shared/i18n/written-tests';
import { getRewardsCopy } from '@/shared/i18n/rewards';
type Answer = { question: TestQuestion; answer: string; correct: boolean };
export function QuickSessionPage() {
  const { user } = useAuth();
  const { items: recentTopics, loaded: recentLoaded } = useRecentTopics(user?.id);
  const recent = recentTopics[0];
  const { language, t } = useAppLanguage(),
    copy = getQuickCopy(language),
    writtenCopy = getWrittenCopy(language);
  const [pairs, setPairs] = useState<LanguagePair[] | null>(null),
    [languages, setLanguages] = useState<Language[]>([]),
    [chosen, setChosen] = useState(''),
    [size, setSize] = useState(10),
    [format, setFormat] = useState<AnswerFormat>('mixed');
  const [writtenIds, setWrittenIds] = useState(new Set<string>());
  const mobileCopy = getMobilePracticeCopy(language);
  const [questions, setQuestions] = useState<TestQuestion[] | null>(null),
    [topics, setTopics] = useState<Record<string, string>>({}),
    [session, setSession] = useState(''),
    [index, setIndex] = useState(0),
    [answers, setAnswers] = useState<Answer[]>([]),
    [typed, setTyped] = useState(''),
    [earned, setEarned] = useState(0),
    [resolved, setResolved] = useState<number | null>(null),
    [finished, setFinished] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(false),
    [progressFailed, setProgressFailed] = useState(false),
    [empty, setEmpty] = useState(false),
    [revision, setRevision] = useState(0);
  const initialHard = useRef(new Set<string>()),
    lock = useRef(false),
    input = useRef<HTMLInputElement>(null);
  const audioCopy = getListeningCopy(language);
  const [includeListening, setIncludeListening] = useState(false);
  const [listeningIds, setListeningIds] = useState(new Set<string>());
  const [audioSkipped, setAudioSkipped] = useState(false);
  const [chosenTopic, setChosenTopic] = useState<string | null>(null);
  const [sessionPair, setSessionPair] = useState('');
  const [sessionTopic, setSessionTopic] = useState<string | null>(null);
  const pair = questions
    ? sessionPair
    : chosen ||
      (pairs?.some((p) => p.id === recent?.pairId) ? recent?.pairId : '') ||
      pairs?.[0]?.id ||
      '';
  const activeTopic = questions
    ? sessionTopic
    : chosen
      ? chosenTopic
      : recent?.pairId === pair
        ? recent.topicId
        : null;
  useEffect(() => {
    let live = true;
    Promise.all([getLanguagePairs(), getLanguages()])
      .then(([p, l]) => {
        if (live) {
          setPairs(p);
          setLanguages(l);
          setError(false);
        }
      })
      .catch(() => {
        if (live) setError(true);
      });
    return () => {
      live = false;
    };
  }, [revision]);
  async function start(retryMistakes = false) {
    if (lock.current || !pair) return;
    lock.current = true;
    setBusy(true);
    setError(false);
    setEmpty(false);
    try {
      const data = await getTestCollection(pair, activeTopic),
        selected = retryMistakes
          ? selectMistakes(
              data.words,
              answers.map((a) => ({ id: a.question.wordEntry.id, correct: a.correct })),
            )
          : selectSession(data.words, data.priorities, data.difficult, size);
      if (!selected.length) {
        setEmpty(true);
        return;
      }
      // Small dictionaries still support a session by falling back to written answers.
      const retryFormat = retryMistakes ? 'written' : format;
      const plan = planFormats(
        selected.map((w) => w.id),
        retryFormat,
        new Set(data.words.map((w) => w.target_text)).size,
      );
      const actualFormat = plan.format;
      const generated = buildQuestions(
        selected,
        'source-to-target',
        data.words,
        actualFormat === 'written',
      );
      const order = new Map(selected.map((word, index) => [word.id, index]));
      generated.sort((a, b) => order.get(a.wordEntry.id)! - order.get(b.wordEntry.id)!);
      if (!generated.length) {
        setEmpty(true);
        return;
      }
      const id = await startRewardTest(
        generated.map((q) => q.wordEntry.id),
        'source-to-target',
        actualFormat,
        plan.written,
      );
      initialHard.current = new Set(
        selected.filter((w) => data.difficult.has(w.id)).map((w) => w.id),
      );
      const audible =
        includeListening && !retryMistakes
          ? listeningWords(
              generated.map((q) => q.wordEntry),
              data.words,
            )
              .filter((w) => !plan.written.includes(w.id))
              .map((w) => w.id)
          : [];
      setListeningIds(new Set(audible));
      setAudioSkipped(includeListening && !retryMistakes && audible.length === 0);
      setWrittenIds(new Set(plan.written));
      setSession(id);
      setSessionPair(pair);
      setSessionTopic(activeTopic);
      setQuestions(generated);
      setTopics(data.topics);
      setIndex(0);
      setAnswers([]);
      setTyped('');
      setEarned(0);
      setResolved(null);
      setFinished(false);
      setProgressFailed(false);
    } catch {
      setError(true);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  async function answer(value: string) {
    if (lock.current || !questions || answers[index] || !value.trim()) return;
    lock.current = true;
    setBusy(true);
    setError(false);
    try {
      const question = questions[index],
        result = await answerRewardTest(session, question.wordEntry.id, value);
      input.current?.blur();
      setAnswers((old) => [...old, { question, answer: value, correct: result.correct }]);
      setEarned((old) => old + result.earned);
      const saved = await Promise.allSettled([
        recordStudyResult(question.wordEntry.id, result.correct),
        recordSrsReview(question.wordEntry.id, 'recognition', result.correct ? 'good' : 'again'),
      ]);
      if (saved.some((r) => r.status === 'rejected')) setProgressFailed(true);
    } catch {
      setError(true);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  async function next() {
    if (lock.current || !questions) return;
    if (index < questions.length - 1) {
      setIndex((n) => n + 1);
      setTyped('');
      return;
    }
    lock.current = true;
    setBusy(true);
    setError(false);
    try {
      const data = await getTestCollection(pair, activeTopic);
      setResolved([...initialHard.current].filter((id) => !data.difficult.has(id)).length);
    } catch {
      setError(true);
    } finally {
      setFinished(true);
      lock.current = false;
      setBusy(false);
    }
  }
  const question = questions?.[index],
    current = answers[index];
  return (
    <main
      dir={language === 'ar' ? 'rtl' : undefined}
      className="min-h-0 flex-1 overflow-y-auto bg-background"
    >
      <div className="mx-auto w-full max-w-2xl space-y-3 px-3 py-2 sm:px-4 sm:py-8">
        <header className="flex items-center justify-between gap-3">
          <Link to="/app" className="inline-flex min-h-10 items-center text-sm text-brand">
            ← {t.common.back}
          </Link>
          <h1 className="text-base font-bold sm:text-xl">{copy.title}</h1>
        </header>
        {(error || progressFailed) && (
          <div role="alert" className="rounded-xl border border-destructive/30 p-3 text-sm">
            {progressFailed ? t.errors.saveProgress : t.errors.loadData}
            {!questions && (
              <Button variant="ghost" onClick={() => setRevision((n) => n + 1)}>
                {t.test.tryAgain}
              </Button>
            )}
          </div>
        )}
        {!questions && recent && (
          <TopicRecommendation
            topic={recent}
            selected={activeTopic === recent.topicId}
            onChoose={() => {
              if (!busy) {
                setChosen(recent.pairId);
                setChosenTopic(recent.topicId);
                setEmpty(false);
              }
            }}
          />
        )}
        {!questions ? (
          <section className="space-y-4 rounded-3xl border border-brand/15 bg-card p-4">
            <p className="text-sm text-muted-foreground">{copy.hint}</p>
            {!pairs && !error && <p>{t.common.loading}</p>}
            {pairs && pairs.length === 0 && (
              <Link to="/app/library" className="text-brand">
                {t.languagePairs.pageTitle} →
              </Link>
            )}
            {pairs && pairs.length > 0 && (
              <>
                <Select
                  value={pair}
                  disabled={busy}
                  items={pairs.map((p) => ({
                    value: p.id,
                    label: `${getPairLanguageName(p, 'source', languages, language, t.common.unknown)} → ${getPairLanguageName(p, 'target', languages, language, t.common.unknown)} · ${p.name}`,
                  }))}
                  onValueChange={(value) => {
                    if (value) {
                      setChosen(value);
                      setChosenTopic(null);
                      setEmpty(false);
                    }
                  }}
                >
                  <SelectTrigger aria-label={t.languagePairs.pageTitle} className="min-h-12 w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {pairs.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {getPairLanguageName(p, 'source', languages, language, t.common.unknown)} →{' '}
                        {getPairLanguageName(p, 'target', languages, language, t.common.unknown)} ·{' '}
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {activeTopic && (
                  <button
                    type="button"
                    disabled={busy}
                    className="min-h-11 text-sm font-medium text-brand"
                    onClick={() => {
                      setChosen(pair);
                      setChosenTopic(null);
                      setEmpty(false);
                    }}
                  >
                    {getPairTestCopy(language).title} →
                  </button>
                )}
                <fieldset>
                  <legend className="mb-2 text-sm font-semibold">{copy.size}</legend>
                  <div className="grid grid-cols-3 gap-2">
                    {[5, 10, 20].map((n) => (
                      <Button
                        key={n}
                        variant="choice"
                        disabled={busy}
                        aria-pressed={size === n}
                        onClick={() => setSize(n)}
                      >
                        {n}
                      </Button>
                    ))}
                  </div>
                </fieldset>
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    variant="choice"
                    disabled={busy}
                    aria-pressed={format === 'mixed'}
                    onClick={() => setFormat('mixed')}
                    className="h-auto min-h-11 whitespace-normal"
                  >
                    {mobileCopy.mixed}
                  </Button>
                  <Button
                    variant="choice"
                    disabled={busy}
                    aria-pressed={format === 'choice'}
                    onClick={() => setFormat('choice')}
                    className="whitespace-normal"
                  >
                    {writtenCopy.choice}
                  </Button>
                  <Button
                    variant="choice"
                    disabled={busy}
                    aria-pressed={format === 'written'}
                    onClick={() => {
                      setFormat('written');
                      setIncludeListening(false);
                    }}
                    className="whitespace-normal"
                  >
                    {writtenCopy.written}
                  </Button>
                </div>
                {format !== 'written' && (
                  <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl bg-brand/5 p-3 text-sm">
                    <input
                      type="checkbox"
                      checked={includeListening}
                      disabled={busy}
                      onChange={(e) => setIncludeListening(e.target.checked)}
                      className="size-5 accent-blue-600"
                    />
                    {audioCopy.include}
                  </label>
                )}
                {empty && (
                  <p role="status" className="text-sm">
                    {copy.empty}
                  </p>
                )}
                <Button
                  className="min-h-12 w-full"
                  disabled={busy || !recentLoaded}
                  onClick={() => void start()}
                >
                  {busy ? t.common.loading : t.test.start}
                </Button>
              </>
            )}
          </section>
        ) : finished ? (
          <section className="space-y-4 rounded-3xl border border-brand/15 bg-card p-5">
            <h2 className="text-xl font-bold">{t.test.complete}</h2>
            <p className="text-3xl font-bold">
              {answers.filter((a) => a.correct).length} / {answers.length}
            </p>
            <p>{t.test.correctCount}</p>
            <p>
              {t.progress.wordsStudied}: {answers.length}
            </p>
            <p>
              {copy.resolved}: {resolved ?? '—'}
            </p>
            {earned > 0 && (
              <p className="font-semibold text-emerald-700">
                +{earned} {getRewardsCopy(language).points}
              </p>
            )}
            {answers.some((a) => !a.correct) && (
              <div>
                <h3 className="mb-2 font-semibold">{copy.later}</h3>
                <ul className="space-y-2">
                  {answers
                    .filter((a) => !a.correct)
                    .map((a) => (
                      <li
                        key={a.question.wordEntry.id}
                        className="rounded-xl bg-brand/5 p-3 text-sm"
                      >
                        <Link
                          to={`/app/word/${a.question.wordEntry.id}`}
                          className="font-semibold text-brand"
                        >
                          {a.question.wordEntry.source_text}
                        </Link>
                        <p>
                          {t.test.yourAnswer}: {a.answer}
                        </p>
                        <p>
                          {t.test.correctAnswer}: {a.question.correctAnswer}
                        </p>
                      </li>
                    ))}
                </ul>
              </div>
            )}
            {answers.some((a) => !a.correct) && (
              <Button className="min-h-12 w-full" disabled={busy} onClick={() => void start(true)}>
                {busy ? t.common.loading : getDifficultCopy(language).retry}
              </Button>
            )}
            {empty && (
              <p role="status" className="text-sm">
                {getDifficultCopy(language).empty}
              </p>
            )}
            <Link to="/app/practice" className="inline-flex min-h-11 items-center text-brand">
              {t.study.takeTest} →
            </Link>
            <Button
              className="w-full"
              variant="outline"
              onClick={() => {
                if (busy) return;
                setQuestions(null);
                setEmpty(false);
                setFinished(false);
                setError(false);
                setProgressFailed(false);
              }}
            >
              {t.test.tryAgain}
            </Button>
          </section>
        ) : (
          question && (
            <section className="space-y-4 rounded-3xl bg-gradient-to-b from-brand/5 to-transparent p-4 sm:p-6">
              <p className="text-xs text-muted-foreground">
                {t.test.question} {index + 1}/{questions.length} ·{' '}
                {topics[question.wordEntry.topic_id]}
              </p>
              {audioSkipped && (
                <p className="text-xs text-muted-foreground">{audioCopy.needsWords}</p>
              )}
              {listeningIds.has(question.wordEntry.id) ? (
                <ListeningPrompt
                  key={question.wordEntry.id}
                  text={question.wordEntry.source_text}
                  languageCode={
                    languages.find(
                      (l) => l.id === pairs?.find((p) => p.id === pair)?.source_language_id,
                    )?.code
                  }
                  languageName={
                    pairs?.find((p) => p.id === pair)?.source_language_custom ||
                    languages.find(
                      (l) => l.id === pairs?.find((p) => p.id === pair)?.source_language_id,
                    )?.name
                  }
                  preferredLocale={question.wordEntry.pronunciation_locale}
                  reveal={!!current}
                />
              ) : (
                <h2 className="break-words text-center text-2xl font-bold">{question.question}</h2>
              )}
              {!listeningIds.has(question.wordEntry.id) &&
                question.wordEntry.meaning &&
                questions.some(
                  (q) =>
                    q.wordEntry.id !== question.wordEntry.id &&
                    q.question === question.question &&
                    q.correctAnswer !== question.correctAnswer,
                ) && (
                  <p className="text-center text-xs text-muted-foreground">
                    {question.wordEntry.meaning}
                  </p>
                )}
              {writtenIds.has(question.wordEntry.id) ? (
                <form
                  className="space-y-2"
                  onSubmit={(event) => {
                    event.preventDefault();
                    void answer(typed);
                  }}
                >
                  <AnswerKeyboard
                    key={question.wordEntry.id}
                    inputRef={input}
                    value={typed}
                    onChange={setTyped}
                    disabled={busy || !!current}
                    hidden={!!current}
                    languageCode={
                      languages.find(
                        (l) => l.id === pairs?.find((p) => p.id === pair)?.target_language_id,
                      )?.code
                    }
                  />
                  <Button className="min-h-11 w-full" disabled={busy || !!current || !typed.trim()}>
                    {writtenCopy.check}
                  </Button>
                  <p className="text-xs text-muted-foreground">{writtenCopy.hint}</p>
                </form>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {question.options.map((option) => (
                    <Button
                      key={option}
                      variant="outline"
                      disabled={busy || !!current}
                      onClick={() => void answer(option)}
                      className={`min-h-14 h-auto whitespace-normal break-words px-2 py-3 ${current && option === question.correctAnswer ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700' : current && !current.correct && option === current.answer ? 'border-destructive bg-destructive/10 text-destructive' : ''}`}
                    >
                      {option}
                    </Button>
                  ))}
                </div>
              )}
              {current && (
                <div className="border-t pt-3">
                  <p
                    className={`font-semibold ${current.correct ? 'text-emerald-700' : 'text-destructive'}`}
                  >
                    {current.correct ? t.test.correct : t.test.wrong}
                  </p>
                  {!current.correct && (
                    <p className="mt-1 break-words text-sm">
                      {t.test.correctAnswer}: {question.correctAnswer}
                    </p>
                  )}
                  <Button
                    disabled={busy}
                    className="mt-3 min-h-11 w-full"
                    onClick={() => void next()}
                  >
                    {index === questions.length - 1 ? t.test.seeResults : t.test.nextQuestion}
                  </Button>
                </div>
              )}
            </section>
          )
        )}
      </div>
    </main>
  );
}
