import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFocusEffect, usePreventRemove } from 'expo-router';
import {
  Alert,
  AppState,
  Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  answerSide,
  dictatedText,
  DictationRunner,
  dictationServerMode,
  eligibleDictation,
  type DictationMode,
  type DictationSide,
  type DictationSnapshot,
} from '../../../../src/shared/speech/dictation-runner';
import { getDictationCopy } from '../../../../src/shared/i18n/dictation';
import { getDictationOptions } from '../../../../src/shared/i18n/dictation-options';
import { getDifficultCopy } from '../../../../src/shared/i18n/difficult';
import { getRewardsCopy } from '../../../../src/shared/i18n/rewards';
import { translations, type AppLanguage } from '../../i18n/translations';
import { saveStudyResult, saveStudyReview } from '../../lib/study';
import { gradeChoice, startChoiceTest, type TestData } from '../choice-test/api';
import { shuffle, type TestWord } from '../choice-test/questions';
import { Action, Choice } from '../choice-test/TestControls';
import { TestKeyboardLayout } from '../choice-test/TestKeyboardLayout';
import { WrittenAnswer } from '../choice-test/WrittenAnswer';
import { createSpeechPlayer, dictationVoice, loadDictationVoices } from './speech';

type Scope = 'unlearned' | 'all' | 'difficult';
type Round = {
  id: string;
  words: TestWord[];
  mode: DictationMode;
  side: DictationSide;
  seconds: number;
  visual: boolean;
};
type Grade = Awaited<ReturnType<typeof gradeChoice>>;
type SavedAnswer = { grade: Grade; studySaved: boolean; reviewSaved: boolean };
type Result = Grade & { word: TestWord; answer: string };
const roundLimit = 100;

export default function DictationScreen({
  data,
  language,
  initialScope,
  onBack,
}: {
  data: TestData;
  language: AppLanguage;
  initialScope: Scope;
  onBack: () => void;
}) {
  const t = translations[language];
  const copy = getDictationCopy(language);
  const options = getDictationOptions(language);
  const [mode, setMode] = useState<DictationMode>('transcribe');
  const [side, setSide] = useState<DictationSide>('source');
  const [scope, setScope] = useState(initialScope);
  const [seconds, setSeconds] = useState('15');
  const [round, setRound] = useState<Round | null>(null);
  const [view, setView] = useState<DictationSnapshot | null>(null);
  const [results, setResults] = useState<Result[] | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [checked, setChecked] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [missingAudio, setMissingAudio] = useState(false);
  const [deviceKeyboard, setDeviceKeyboard] = useState(true);
  const runner = useRef<DictationRunner | null>(null);
  const voices = useRef<ReturnType<typeof loadDictationVoices> | null>(null);
  const [speech] = useState(createSpeechPlayer);
  const submission = useRef<{ answers: string[]; answeredAt: Date } | null>(null);
  const saved = useRef(new Map<string, SavedAnswer>());
  const locked = useRef(false);
  const alive = useRef(true);

  const source = {
    name: data.source ?? t.languagePairs.language1,
    code: data.sourceCode,
    speechName: data.sourceSpeechName,
  };
  const target = {
    name: data.target ?? t.languagePairs.language2,
    code: data.targetCode,
    speechName: data.targetSpeechName,
  };
  const selectedSide = mode === 'transcribe' ? 'source' : side;
  const promptSide = round?.side ?? selectedSide;
  const replySide = answerSide(promptSide, round?.mode ?? mode);
  const promptLanguage = promptSide === 'source' ? source : target;
  const answerLanguage = replySide === 'source' ? source : target;
  const otherLanguage = promptSide === 'source' ? target : source;
  const unlearned = useMemo(() => data.words.filter((word) => !data.learned.has(word.id)), [data]);
  const difficult = useMemo(() => data.words.filter((word) => data.difficult.has(word.id)), [data]);
  const words = scope === 'all' ? data.words : scope === 'difficult' ? difficult : unlearned;
  const eligible = useMemo(
    () => eligibleDictation(words, selectedSide, mode, data.words),
    [words, selectedSide, mode, data.words],
  );
  const duration = Number(seconds);
  const validSeconds = Number.isInteger(duration) && duration >= 5 && duration <= 120;
  const finished = view?.phase === 'finished';

  useFocusEffect(useCallback(() => () => { runner.current?.pause(); }, []));

  useEffect(() => {
    alive.current = true;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') runner.current?.pause();
    });
    return () => {
      alive.current = false;
      runner.current?.dispose();
      runner.current = null;
      subscription.remove();
    };
  }, []);

  function confirmLeave(leave: () => void) {
    runner.current?.pause();
    Alert.alert(copy.title, copy.leave, [
      { text: t.common.cancel, style: 'cancel' },
      { text: t.common.back, style: 'destructive', onPress: leave },
    ]);
  }

  usePreventRemove(!!round && !results, ({ repeat }) => confirmLeave(repeat));

  function voiceFor(
    available: Awaited<ReturnType<typeof loadDictationVoices>>,
    word: TestWord,
    which: DictationSide,
  ) {
    const info = which === 'source' ? source : target;
    return dictationVoice(
      available,
      info.code,
      info.speechName,
      which === 'source' ? word.pronunciation_locale : null,
    );
  }

  function reset() {
    runner.current?.dispose();
    runner.current = null;
    submission.current = null;
    saved.current.clear();
    setView(null);
    setResults(null);
    setChecked(0);
    setShowAll(false);
    setError('');
    setMissingAudio(false);
  }

  async function prepare(visual = false) {
    if (locked.current || !validSeconds) return;
    const nextMode = visual ? 'translate' : round?.mode ?? mode;
    const nextSide = round?.side ?? selectedSide;
    const pool = results
      ? results.filter((result) => !result.correct).map((result) => result.word)
      : round?.words ?? words;
    const candidates = eligibleDictation(pool, nextSide, nextMode, data.words);
    if (!candidates.length) {
      setError(options.noWords);
      return;
    }
    locked.current = true;
    setBusy(true);
    setError('');
    Keyboard.dismiss();
    try {
      const selected = shuffle(candidates).slice(0, roundLimit);
      if (!visual) {
        voices.current = loadDictationVoices();
        const available = await voices.current;
        if (!alive.current) return;
        if (selected.some((word) => !voiceFor(available, word, nextSide))) {
          setMissingAudio(true);
          return;
        }
      }
      const id = await startChoiceTest(
        selected.map((word) => word.id),
        dictationServerMode(answerSide(nextSide, nextMode)),
        'written',
      );
      if (!alive.current) return;
      reset();
      setDeviceKeyboard(true);
      setRound({ id, words: selected, side: nextSide, seconds: round?.seconds ?? duration, mode: nextMode, visual });
    } catch {
      if (alive.current) setError(t.errors.saveProgress);
    } finally {
      locked.current = false;
      if (alive.current) setBusy(false);
    }
  }

  async function check(active: Round) {
    const attempt = submission.current;
    if (!attempt || locked.current) return;
    locked.current = true;
    setBusy(true);
    setError('');
    try {
      const graded: Result[] = [];
      const skill = answerSide(active.side, active.mode) === 'source' ? 'recall' : 'recognition';
      for (const [index, word] of active.words.entries()) {
        if (!alive.current) return;
        const answer = attempt.answers[index];
        let entry = saved.current.get(word.id);
        if (!entry) {
          const grade = await gradeChoice(active.id, word.id, answer);
          entry = { grade, studySaved: false, reviewSaved: false };
          saved.current.set(word.id, entry);
        }
        if (!alive.current) return;
        if (!entry.studySaved || !entry.reviewSaved) {
          const { correct } = entry.grade;
          const [study, review] = await Promise.allSettled([
            entry.studySaved
              ? Promise.resolve()
              : saveStudyResult(data.userId, word.id, correct, attempt.answeredAt),
            entry.reviewSaved
              ? Promise.resolve()
              : saveStudyReview(data.userId, word.id, skill, correct, attempt.answeredAt),
          ]);
          entry.studySaved = study.status === 'fulfilled';
          entry.reviewSaved = review.status === 'fulfilled';
          if (study.status === 'rejected') throw study.reason;
          if (review.status === 'rejected') throw review.reason;
        }
        graded.push({ ...entry.grade, word, answer });
        if (alive.current) setChecked(graded.length);
      }
      if (alive.current) setResults(graded);
    } catch {
      if (alive.current) setError(t.errors.saveProgress);
    } finally {
      locked.current = false;
      if (alive.current) setBusy(false);
    }
  }

  function begin() {
    if (!round || locked.current) return;
    if (view?.audioError) voices.current = loadDictationVoices();
    if (!runner.current) {
      const active = round;
      runner.current = new DictationRunner(
        active.words.length,
        active.seconds,
        (index, done, failed) => {
          const word = active.words[index];
          if (active.visual) {
            let cancelled = false;
            queueMicrotask(() => {
              if (!cancelled) done();
            });
            return () => {
              cancelled = true;
            };
          }
          const available = (voices.current ??= loadDictationVoices());
          return speech(
            dictatedText(word, active.side),
            available.then((items) => voiceFor(items, word, active.side)),
            done,
            failed,
          );
        },
        (snapshot) => {
          if (snapshot.phase === 'paused' || snapshot.phase === 'finished') Keyboard.dismiss();
          setView((previous) =>
            previous &&
            previous.index === snapshot.index &&
            previous.draft === snapshot.draft &&
            previous.phase === snapshot.phase &&
            previous.secondsLeft === snapshot.secondsLeft &&
            previous.audioError === snapshot.audioError
              ? previous
              : snapshot,
          );
        },
        (answers) => {
          submission.current = { answers, answeredAt: new Date() };
          void check(active);
        },
      );
    }
    runner.current.start();
  }

  const remaining = view?.secondsLeft ?? round?.seconds ?? duration;
  const correctCount = results?.filter((result) => result.correct).length ?? 0;
  const earned = results?.reduce((total, result) => total + result.earned, 0) ?? 0;
  const showFallback = missingAudio || view?.audioError;
  const clearSetupMessage = () => {
    setMissingAudio(false);
    setError('');
  };

  return (
    <TestKeyboardLayout>
      <ScrollView
        key={results ? 'results' : round ? 'round' : 'setup'}
        style={styles.body}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <Action
            label={t.common.back}
            onPress={() => (round && !results ? confirmLeave(onBack) : onBack())}
          />
          <View style={styles.headerText}>
            <Text accessibilityRole="header" style={styles.title}>
              {results ? copy.results : copy.title}
            </Text>
            <Text style={styles.muted}>{data.title}</Text>
          </View>
        </View>
        {!!error && (
          <Text accessibilityRole="alert" style={styles.error}>
            {error}
          </Text>
        )}
        {!round && (
          <>
            <View accessibilityRole="radiogroup" style={styles.panel}>
              <Text accessibilityRole="header" style={styles.heading}>
                {options.mode}
              </Text>
              {(['transcribe', 'translate'] as const).map((value) => (
                <Choice
                  key={value}
                  label={options[value]}
                  selected={mode === value}
                  disabled={busy}
                  onPress={() => {
                    setMode(value);
                    if (value === 'transcribe') setSide('source');
                    clearSetupMessage();
                  }}
                />
              ))}
              {mode === 'translate' && (
                <>
                  <Text accessibilityRole="header" style={styles.heading}>
                    {copy.language}
                  </Text>
                  {(['source', 'target'] as const).map((value) => (
                    <Choice
                      key={value}
                      label={value === 'source' ? source.name : target.name}
                      selected={side === value}
                      disabled={busy}
                      onPress={() => {
                        setSide(value);
                        clearSetupMessage();
                      }}
                    />
                  ))}
                </>
              )}
              <Text style={styles.muted}>
                {options.listen} {promptLanguage.name} · {options.answer} {answerLanguage.name}
              </Text>
            </View>
            <View accessibilityRole="radiogroup" style={styles.panel}>
              <Text accessibilityRole="header" style={styles.heading}>
                {t.test.wordScope}
              </Text>
              {(
                [
                  ['unlearned', t.test.unlearnedOnly, unlearned.length],
                  ['all', t.test.allWords, data.words.length],
                  ['difficult', getDifficultCopy(language).title, difficult.length],
                ] as const
              ).map(([value, label, count]) => (
                <Choice
                  key={value}
                  label={`${label} (${count})`}
                  selected={scope === value}
                  disabled={busy}
                  onPress={() => {
                    setScope(value);
                    clearSetupMessage();
                  }}
                />
              ))}
            </View>
            <View style={styles.panel}>
              <View style={styles.row}>
                <Text style={[styles.heading, styles.flex]}>{copy.seconds}</Text>
                <TextInput
                  accessibilityLabel={copy.seconds}
                  keyboardType="number-pad"
                  maxLength={3}
                  editable={!busy}
                  value={seconds}
                  onChangeText={(value) => setSeconds(value.replace(/\D/g, ''))}
                  style={styles.seconds}
                />
              </View>
              <Text style={styles.muted}>{copy.rules}</Text>
              <Text style={styles.muted}>
                {mode === 'translate' ? options.translateFlow : copy.flow}
              </Text>
              <Text style={styles.muted}>
                {eligible.length
                  ? `${t.words.title} · ${Math.min(eligible.length, roundLimit)} / ${eligible.length}`
                  : options.noWords}
              </Text>
              <Action
                label={busy ? t.common.loading : t.test.start}
                primary
                disabled={busy || !validSeconds || !eligible.length}
                onPress={() => void prepare()}
              />
            </View>
          </>
        )}
        {showFallback && (
          <View style={styles.panel}>
            <Text accessibilityRole="alert" style={styles.error}>
              {options.noVoice}
            </Text>
            <Text style={styles.muted}>{options.fallbackHint}</Text>
            <Text style={styles.muted}>
              {options.show} {promptLanguage.name} · {options.answer} {otherLanguage.name}
            </Text>
            <Action
              label={round ? options.restartFallback : options.fallback}
              disabled={busy || !validSeconds}
              onPress={() => void prepare(true)}
            />
          </View>
        )}
        {round && !finished && (
          <View style={styles.panel}>
            <View style={styles.row}>
              <Text style={styles.heading}>
                {(view?.index ?? 0) + 1} / {round.words.length}
              </Text>
              <Text style={styles.timer}>{remaining} s</Text>
            </View>
            <View
              accessibilityRole="progressbar"
              accessibilityLabel={copy.seconds}
              accessibilityValue={{ min: 0, max: round.seconds, now: remaining }}
              style={styles.track}
            >
              <View style={[styles.fill, { width: `${(100 * remaining) / round.seconds}%` }]} />
            </View>
            <Text style={styles.muted}>
              {round.visual ? options.show : options.listen} {promptLanguage.name} ·{' '}
              {options.answer} {answerLanguage.name}
            </Text>
            {!view || view.phase === 'ready' ? (
              <>
                <Text style={styles.muted}>
                  {round.visual
                    ? options.visualFlow
                    : round.mode === 'translate'
                      ? options.translateFlow
                      : copy.ready}
                </Text>
                <Action
                  label={round.visual ? options.visualReady : copy.play}
                  primary
                  onPress={begin}
                />
              </>
            ) : (
              <>
                {round.visual && (
                  <Text style={styles.title}>
                    {dictatedText(round.words[view.index], round.side)}
                  </Text>
                )}
                {view.phase === 'paused' ? (
                  <>
                    <Text style={styles.muted}>
                      {view.audioError ? copy.unavailable : copy.paused}
                    </Text>
                    <Action label={copy.resume} primary disabled={busy} onPress={begin} />
                  </>
                ) : (
                  <>
                    {!round.visual && (
                      <Text accessibilityLiveRegion="polite" style={styles.status}>
                        {view.phase === 'speaking' ? copy.speaking : ''}
                      </Text>
                    )}
                    <View style={styles.toolbar}>
                      {!round.visual && (
                        <View style={styles.flex}>
                          <Action
                            label={copy.repeat}
                            disabled={view.phase !== 'writing'}
                            onPress={() => runner.current?.replay()}
                          />
                        </View>
                      )}
                      <View style={styles.flex}>
                        <Action label={copy.pause} onPress={() => runner.current?.pause()} />
                      </View>
                    </View>
                  </>
                )}
              </>
            )}
          </View>
        )}
        {round && finished && !results && (
          <View style={styles.panel}>
            <Text accessibilityLiveRegion="polite" style={styles.heading}>
              {copy.checking} {checked} / {round.words.length}
            </Text>
            {!busy && !!error && (
              <Action label={copy.retry} primary onPress={() => void check(round)} />
            )}
          </View>
        )}
        {round && results && (
          <>
            <View style={styles.panel}>
              <Text style={styles.title}>{Math.round((100 * correctCount) / results.length)}%</Text>
              <Text style={styles.heading}>
                {t.test.correctCount} · {correctCount} / {results.length}
              </Text>
              {earned > 0 && (
                <Text style={styles.correct}>
                  +{earned} {getRewardsCopy(language).points}
                </Text>
              )}
            </View>
            <Text accessibilityRole="header" style={styles.heading}>
              {copy.errors} · {results.length - correctCount}
            </Text>
            {correctCount < results.length && (
              <Action
                label={getDifficultCopy(language).retry}
                primary
                disabled={busy}
                onPress={() => void prepare(round.visual)}
              />
            )}
            {results.some((result) => result.correct) && (
              <Action
                label={showAll ? copy.errors : copy.allAnswers}
                onPress={() => setShowAll(!showAll)}
              />
            )}
            {results
              .filter((result) => showAll || !result.correct)
              .map((result) => (
                <View key={result.word.id} style={styles.panel}>
                  <Text style={styles.heading}>{dictatedText(result.word, round.side)}</Text>
                  <Text style={result.correct ? styles.correct : styles.error}>
                    {t.test.yourAnswer} · {result.answer.trim() || copy.skipped}
                  </Text>
                  {!result.correct && (
                    <Text style={styles.muted}>
                      {t.test.correctAnswer} · {dictatedText(result.word, replySide)}
                    </Text>
                  )}
                </View>
              ))}
            <Action
              label={t.test.tryAgain}
              primary={correctCount === results.length}
              disabled={busy}
              onPress={() => {
                reset();
                setRound(null);
              }}
            />
          </>
        )}
      </ScrollView>
      {round && view && (view.phase === 'speaking' || view.phase === 'writing') && (
        <WrittenAnswer
          language={language}
          code={answerLanguage.code}
          device={deviceKeyboard}
          setDevice={setDeviceKeyboard}
          submit={() => {
            if (runner.current?.snapshot().index === view.index) runner.current.next();
          }}
          dictation={{
            value: view.draft,
            onChange: (value) => {
              if (runner.current?.snapshot().index === view.index) runner.current.setAnswer(value);
            },
            canAdvance: view.phase === 'writing',
            label: view.index + 1 === round.words.length ? t.test.seeResults : t.test.nextQuestion,
          }}
        />
      )}
    </TestKeyboardLayout>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1 },
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 20,
    gap: 12,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerText: { flex: 1, gap: 4 },
  title: { color: '#152b46', fontSize: 24, fontWeight: '800' },
  panel: { backgroundColor: '#fff', borderRadius: 16, padding: 16, gap: 8 },
  heading: { color: '#152b46', fontSize: 17, fontWeight: '700' },
  muted: { color: '#52657b', fontSize: 14 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  flex: { flex: 1 },
  seconds: {
    minWidth: 60,
    minHeight: 44,
    backgroundColor: '#edf3fa',
    color: '#152b46',
    borderRadius: 10,
    textAlign: 'center',
    fontSize: 17,
  },
  timer: { color: '#076cf6', fontSize: 17, fontWeight: '700', fontVariant: ['tabular-nums'] },
  track: { height: 6, backgroundColor: '#e8f3ff', borderRadius: 3, overflow: 'hidden' },
  fill: { height: 6, backgroundColor: '#076cf6' },
  toolbar: { flexDirection: 'row', gap: 8 },
  status: { minHeight: 20, color: '#52657b', fontSize: 14 },
  error: { color: '#b42336', fontSize: 15 },
  correct: { color: '#087a52', fontSize: 15 },
});
