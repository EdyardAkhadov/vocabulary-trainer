import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Pause, Play, Headphones, Languages } from 'lucide-react';
import { Dialog } from '@base-ui/react/dialog';
import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { Button } from '@/components/ui/button';
import { AnswerKeyboard } from '@/features/answer-keyboard/AnswerKeyboard';
import { sampleTestWords } from '@/features/difficult-words/questions';
import { listeningVoice } from '@/features/listening/model';
import { startRewardTest, answerRewardTest } from '@/entities/rewards/api';
import { recordStudyResult } from '@/entities/study-progress/api';
import { recordSrsReview } from '@/entities/srs/api';
import type { WordEntry } from '@/entities/word-entry/api';
import { getDictationCopy } from '@/shared/i18n/dictation';
import { getDictationOptions } from '@/shared/i18n/dictation-options';
import { getRewardsCopy } from '@/shared/i18n/rewards';
import {
  isEnglishPronunciationLanguage,
  isSpeechSynthesisAvailable,
  resolveSpeechLocale,
} from '@/shared/speech/pronunciation';
import {
  DictationRunner,
  dictatedText,
  dictationServerMode,
  answerSide,
  eligibleDictation,
  type DictationMode,
  type DictationSide,
  type DictationSnapshot,
} from '@/shared/speech/dictation-runner';
import { playDictation, waitForDictationVoices } from './speech';

type LanguageInfo = { name: string; code?: string; speechName?: string | null };
type Props = {
  words: WordEntry[];
  source: LanguageInfo;
  target: LanguageInfo;
  title: string;
  onBack: () => void;
};
type Round = {
  id: string;
  words: WordEntry[];
  side: DictationSide;
  seconds: number;
  mode: DictationMode;
  visual: boolean;
};
type Verdict = { correct: boolean; earned: number };
export function DictationTest({ words, source, target, title, onBack }: Props) {
  const { language, t } = useAppLanguage();
  const copy = getDictationCopy(language),
    rewardCopy = getRewardsCopy(language);
  const options = getDictationOptions(language);
  const [mode, setMode] = useState<DictationMode>('transcribe');
  const [missingAudio, setMissingAudio] = useState(false);
  const [showAlternative, setShowAlternative] = useState(false);
  const [side, setSide] = useState<DictationSide>('source');
  const [seconds, setSeconds] = useState('15');
  const [round, setRound] = useState<Round | null>(null);
  const [view, setView] = useState<DictationSnapshot | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [checked, setChecked] = useState(0);
  const [results, setResults] = useState<(Verdict & { answer: string })[] | null>(null);
  const [progressFailed, setProgressFailed] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const runner = useRef<DictationRunner | null>(null);
  const answers = useRef<string[]>([]);
  const verdicts = useRef(new Map<string, Verdict>());
  const lock = useRef(false);
  const alive = useRef(true);
  // Transcription is exclusively practice of the language being learned.
  const selectedSide = mode === 'transcribe' ? 'source' : side;
  const promptSide = round?.side ?? selectedSide;
  const replySide = answerSide(promptSide, round?.mode ?? mode);
  const info = replySide === 'source' ? source : target;
  const promptInfo = promptSide === 'source' ? source : target;
  const eligible = eligibleDictation(words, selectedSide, mode);
  const validSeconds =
    Number.isInteger(Number(seconds)) && Number(seconds) >= 5 && Number(seconds) <= 120;

  useEffect(() => {
    alive.current = true;
    if (isSpeechSynthesisAvailable()) window.speechSynthesis.getVoices();
    const pause = () => {
      if (document.hidden) runner.current?.pause();
    };
    document.addEventListener('visibilitychange', pause);
    return () => {
      alive.current = false;
      runner.current?.dispose();
      document.removeEventListener('visibilitychange', pause);
    };
  }, []);
  useEffect(() => {
    if (!round || results) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [round, results]);

  function voiceFor(word: WordEntry, which: DictationSide) {
    if (!isSpeechSynthesisAvailable()) return null;
    const lang = which === 'source' ? source : target;
    const variant =
      which === 'source' && isEnglishPronunciationLanguage(lang.code, lang.speechName)
        ? word.pronunciation_locale
        : null;
    const locale = resolveSpeechLocale(lang.code?.split('-')[0], lang.speechName, variant);
    return listeningVoice(
      window.speechSynthesis.getVoices(),
      locale,
      variant === 'en-US' || variant === 'en-GB',
    );
  }
  async function prepare(visual = false) {
    const nextMode = visual ? 'translate' : mode;
    const nextSide = visual ? promptSide : selectedSide;
    const candidates = eligibleDictation(words, nextSide, nextMode);
    if (lock.current || !validSeconds) return;
    if (!candidates.length) {
      setError(options.noWords);
      return;
    }
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      const selected = sampleTestWords(candidates, 100);
      if (!visual) {
        await waitForDictationVoices();
        if (!alive.current) return;
        if (selected.some((w) => !voiceFor(w, nextSide))) {
          setMissingAudio(true);
          setShowAlternative(true);
          return;
        }
      }
      const id = await startRewardTest(
        selected.map((w) => w.id),
        dictationServerMode(answerSide(nextSide, nextMode)),
        'written',
      );
      if (!alive.current) return;
      runner.current?.dispose();
      runner.current = null;
      setMissingAudio(false);
      setShowAlternative(false);
      answers.current = [];
      verdicts.current.clear();
      setChecked(0);
      setResults(null);
      setProgressFailed(false);
      setView(null);
      setRound({
        id,
        words: selected,
        side: nextSide,
        seconds: Number(seconds),
        mode: nextMode,
        visual,
      });
    } catch {
      if (alive.current) setError(t.errors.saveProgress);
    } finally {
      lock.current = false;
      if (alive.current) setBusy(false);
    }
  }
  async function check(active: Round) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      for (let index = 0; index < active.words.length; index++) {
        if (!alive.current) return;
        const word = active.words[index];
        if (!verdicts.current.has(word.id)) {
          const result = await answerRewardTest(active.id, word.id, answers.current[index]);
          verdicts.current.set(word.id, result);
          // Never repeat these progress writes when retrying a partially checked round.
          const writes = await Promise.allSettled([
            recordStudyResult(word.id, result.correct),
            recordSrsReview(
              word.id,
              answerSide(active.side, active.mode) === 'source' ? 'recall' : 'recognition',
              result.correct ? 'good' : 'again',
            ),
          ]);
          if (alive.current && writes.some((w) => w.status === 'rejected')) setProgressFailed(true);
        }
        if (alive.current) setChecked(index + 1);
      }
      if (alive.current)
        setResults(
          active.words.map((w, index) => ({
            ...verdicts.current.get(w.id)!,
            answer: answers.current[index],
          })),
        );
    } catch {
      if (alive.current) setError(t.errors.saveProgress);
    } finally {
      lock.current = false;
      if (alive.current) setBusy(false);
    }
  }
  function begin() {
    if (!round || lock.current) return;
    if (!runner.current) {
      const active = round;
      runner.current = new DictationRunner(
        active.words.length,
        active.seconds,
        (index, done, failed) => {
          if (active.visual) {
            let cancelled = false;
            queueMicrotask(() => {
              if (!cancelled) done();
            });
            return () => {
              cancelled = true;
            };
          }
          return playDictation(
            dictatedText(active.words[index], active.side),
            voiceFor(active.words[index], active.side),
            done,
            failed,
          );
        },
        (snapshot) => {
          setView(snapshot);
          if (snapshot.audioError) setShowAlternative(true);
        },
        (values) => {
          answers.current = values;
          void check(active);
        },
      );
    }
    runner.current.start();
  }
  function back() {
    if (round && !results) {
      runner.current?.pause();
      if (!window.confirm(copy.leave)) return;
    }
    onBack();
  }
  function reset() {
    runner.current?.dispose();
    runner.current = null;
    setRound(null);
    setView(null);
    setResults(null);
    setError('');
    setMissingAudio(false);
    setShowAlternative(false);
  }
  const active = !!round && !results && view?.phase !== 'finished';
  function resultRow(index: number) {
    if (!round || !results) return null;
    return (
      <li key={round.words[index].id} className="space-y-1 rounded-xl bg-muted/40 p-3 text-sm">
        <p className="font-semibold break-words" dir="auto">
          {index + 1}. {dictatedText(round.words[index], round.side)}{' '}
          {results[index].correct ? '✓' : '✕'}
        </p>
        <p
          className={
            results[index].correct
              ? 'text-emerald-700 dark:text-emerald-300'
              : 'text-red-700 dark:text-red-300'
          }
        >
          {t.test.yourAnswer}:{' '}
          <span dir="auto" className="break-words">
            {results[index].answer.trim() || copy.skipped}
          </span>
        </p>
        {!results[index].correct && (
          <p>
            {t.test.correctAnswer}:{' '}
            <strong dir="auto" className="break-words">
              {dictatedText(round.words[index], answerSide(round.side, round.mode))}
            </strong>
          </p>
        )}
      </li>
    );
  }
  return (
    <main className="flex-1 min-h-0 overflow-y-auto bg-background px-3 py-2 sm:px-6 sm:py-6">
      <div className="mx-auto max-w-2xl space-y-3">
        <div className="flex items-center justify-between gap-3">
          <button type="button" onClick={back} className="min-h-10 text-sm font-medium text-brand">
            ← {t.common.back}
          </button>
          <p className="truncate text-xs text-muted-foreground">
            {active ? `${copy.title} · ${title}` : title}
          </p>
        </div>
        <h1 className={active ? 'sr-only' : 'text-xl font-bold'}>
          {results ? copy.results : copy.title}
        </h1>
        {error && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200"
          >
            {error}
          </p>
        )}
        {!round && (
          <div className="space-y-4 rounded-2xl bg-card p-1 sm:p-4">
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">{options.mode}</legend>
              <div className="grid grid-cols-2 gap-2">
                {(['transcribe', 'translate'] as const).map((value) => (
                  <Button
                    key={value}
                    variant="segment"
                    className="min-h-20 h-auto flex-col gap-2 rounded-xl px-3 py-3 whitespace-normal"
                    aria-pressed={mode === value}
                    disabled={busy}
                    onClick={() => {
                      setMode(value);
                      if (value === 'transcribe') setSide('source');
                      setMissingAudio(false);
                      setError('');
                    }}
                  >
                    {value === 'transcribe' ? (
                      <Headphones aria-hidden="true" className="size-5" />
                    ) : (
                      <Languages aria-hidden="true" className="size-5" />
                    )}
                    {options[value]}
                  </Button>
                ))}
              </div>
            </fieldset>
            {mode === 'translate' && (
              <fieldset className="space-y-2">
                <legend className="text-sm font-medium">{copy.language}</legend>
                <div className="grid grid-cols-2 gap-2">
                  {(['source', 'target'] as const).map((which) => (
                    <Button
                      key={which}
                      variant="segment"
                      disabled={busy}
                      aria-pressed={side === which}
                      onClick={() => {
                        setSide(which);
                        setMissingAudio(false);
                        setError('');
                      }}
                      className="min-h-12 h-auto whitespace-normal"
                    >
                      {which === 'source' ? source.name : target.name}
                    </Button>
                  ))}
                </div>
              </fieldset>
            )}
            <p className="text-sm font-medium text-brand">
              {options.listen}: {promptInfo.name} → {options.answer}: {info.name}
            </p>
            <label className="flex items-center justify-between gap-4 text-sm font-medium">
              {copy.seconds}
              <input
                type="number"
                inputMode="numeric"
                min={5}
                max={120}
                step={1}
                value={seconds}
                disabled={busy}
                onChange={(e) => setSeconds(e.target.value)}
                className="h-11 w-24 shrink-0 rounded-xl border-0 bg-muted/60 px-3 text-center text-base focus-visible:outline-2 focus-visible:outline-brand"
              />
            </label>
            <p className="rounded-xl bg-brand/5 px-3 py-2 text-xs leading-relaxed text-brand">
              {copy.rules}
            </p>
            <p className="text-sm text-muted-foreground">
              {mode === 'translate' ? options.translateFlow : copy.flow}
            </p>
            {!eligible.length && (
              <p role="status" className="text-sm text-muted-foreground">
                {options.noWords}
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              {t.words.title}: {Math.min(eligible.length, 100)} / {eligible.length}
            </p>
            <Button
              className="min-h-12 w-full"
              disabled={busy || !validSeconds || !eligible.length}
              onClick={() => void prepare()}
            >
              {busy ? t.common.loading : t.test.start}
            </Button>
          </div>
        )}
        {(missingAudio || (view?.audioError && !round?.visual)) && !results && !showAlternative && (
          <div className="rounded-2xl bg-brand/10 p-3 text-sm">
            <Button
              variant="ghost"
              disabled={busy}
              className="min-h-12 h-auto w-full whitespace-normal text-brand"
              onClick={() => setShowAlternative(true)}
            >
              <VolumeX aria-hidden="true" />
              {round ? options.restartFallback : options.fallback}
            </Button>
          </div>
        )}
        <Dialog.Root open={showAlternative} onOpenChange={setShowAlternative}>
          {showAlternative && (
            <Dialog.Portal>
              <Dialog.Backdrop className="fixed inset-0 z-[100] bg-slate-950/45 backdrop-blur-sm" />
              <Dialog.Popup className="fixed inset-x-0 bottom-0 z-[101] max-h-[90dvh] overflow-y-auto rounded-t-3xl bg-background p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl outline-none sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:w-[min(28rem,calc(100vw-2rem))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl sm:p-6">
                <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                  <VolumeX aria-hidden="true" />
                </div>
                <Dialog.Title className="text-lg font-bold">{options.noVoice}</Dialog.Title>
                <Dialog.Description className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {options.fallbackHint}
                </Dialog.Description>
                <p className="my-4 rounded-xl bg-brand/5 p-3 text-sm font-medium text-brand">
                  {options.show}: {promptInfo.name} → {options.answer}:{' '}
                  {promptSide === 'source' ? target.name : source.name}
                </p>
                {error && (
                  <p role="alert" className="mb-3 text-sm text-destructive">
                    {error}
                  </p>
                )}
                <Button
                  disabled={busy}
                  className="min-h-12 h-auto w-full whitespace-normal py-3"
                  onClick={() => void prepare(true)}
                >
                  {busy ? t.common.loading : round ? options.restartFallback : options.fallback}
                </Button>
                <Button
                  variant="ghost"
                  className="mt-2 min-h-11 w-full"
                  onClick={() => setShowAlternative(false)}
                >
                  {t.common.cancel}
                </Button>
              </Dialog.Popup>
            </Dialog.Portal>
          )}
        </Dialog.Root>
        {active && (
          <>
            <div className="flex items-center justify-between text-sm">
              <span>
                {(view?.index ?? 0) + 1} / {round.words.length}
              </span>
              <span className="font-semibold tabular-nums">
                {view?.secondsLeft ?? round.seconds} s
              </span>
            </div>
            <progress
              aria-label={copy.seconds}
              className="h-2 w-full accent-blue-600"
              max={round.seconds}
              value={view?.secondsLeft ?? round.seconds}
            />
            <p className="text-xs text-brand">
              {round.visual ? options.show : options.listen}: {promptInfo.name} → {options.answer}:{' '}
              {info.name}
            </p>
            {!view || view.phase === 'ready' ? (
              <div className="space-y-3 py-4 text-center">
                <p className="text-sm">
                  {round.visual
                    ? options.visualFlow
                    : round.mode === 'translate'
                      ? options.translateFlow
                      : copy.ready}
                </p>
                <Button onClick={begin} disabled={busy} className="min-h-12 gap-2">
                  {round.visual ? <Play aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
                  {round.visual ? options.visualReady : copy.play}
                </Button>
              </div>
            ) : (
              <>
                {round.visual && (
                  <p className="break-words text-center text-2xl font-bold" dir="auto">
                    {dictatedText(round.words[view.index], round.side)}
                  </p>
                )}
                <div className="flex min-h-12 flex-wrap items-center justify-center gap-2">
                  {view.phase === 'paused' ? (
                    <Button onClick={begin} disabled={busy} className="min-h-11 gap-2">
                      <Play aria-hidden="true" />
                      {copy.resume}
                    </Button>
                  ) : (
                    <>
                      {!round.visual && (
                        <Button
                          variant="outline"
                          disabled={view.phase !== 'writing'}
                          onClick={() => runner.current?.replay()}
                          className="min-h-11 gap-2"
                        >
                          <Volume2 aria-hidden="true" />
                          {copy.repeat}
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        onClick={() => runner.current?.pause()}
                        className="min-h-11 gap-2"
                      >
                        <Pause aria-hidden="true" />
                        {copy.pause}
                      </Button>
                    </>
                  )}
                </div>
                <p
                  role="status"
                  className={view.phase === 'writing' ? 'sr-only' : 'text-center text-sm'}
                >
                  {view.audioError
                    ? options.noVoice
                    : view.phase === 'speaking'
                      ? round.visual
                        ? '\u00a0'
                        : copy.speaking
                      : view.phase === 'paused'
                        ? copy.paused
                        : '\u00a0'}
                </p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    runner.current?.next();
                  }}
                  className="space-y-3"
                >
                  <AnswerKeyboard
                    inputRef={input}
                    value={view.draft}
                    onChange={(value) => runner.current?.setAnswer(value)}
                    languageCode={info.code}
                    disabled={view.phase === 'paused'}
                    hidden={view.phase === 'paused'}
                  />
                  <Button
                    type="submit"
                    variant="outline"
                    className="min-h-11 w-full"
                    disabled={view.phase !== 'writing'}
                  >
                    {t.test.nextQuestion}
                  </Button>
                </form>
              </>
            )}
          </>
        )}
        {round && view?.phase === 'finished' && !results && (
          <div className="space-y-3" role="status">
            <p>
              {copy.checking} {checked} / {round.words.length}
            </p>
            {!busy && error && <Button onClick={() => void check(round)}>{copy.retry}</Button>}
          </div>
        )}
        {round && results && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-brand/5 p-4 text-center">
              <p className="text-3xl font-bold">
                {Math.round((results.filter((r) => r.correct).length / results.length) * 100)}%
              </p>
              <p>
                {results.filter((r) => r.correct).length} {t.test.correctCount} / {results.length}
              </p>
              <p className="text-sm">
                +{results.reduce((sum, r) => sum + r.earned, 0)} {rewardCopy.points}
              </p>
            </div>
            {progressFailed && (
              <p role="alert" className="text-sm text-destructive">
                {t.errors.saveProgress}
              </p>
            )}
            <h2 className="font-semibold">
              {copy.errors}: {results.filter((r) => !r.correct).length}
            </h2>
            <ol className="space-y-2">
              {results.map((r, index) => (!r.correct ? resultRow(index) : null))}
            </ol>
            <details>
              <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium text-brand">
                {copy.allAnswers}
              </summary>
              <ol className="space-y-2">{results.map((_, index) => resultRow(index))}</ol>
            </details>
            <Button className="min-h-12 w-full" onClick={reset}>
              {t.test.start}
            </Button>
          </div>
        )}
      </div>
    </main>
  );
}
