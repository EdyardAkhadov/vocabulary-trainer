import { useCallback, useEffect, useRef, useState } from 'react';
import { router } from 'expo-router';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useAppLanguage } from '../../i18n/language-context';
import { translations, type AppLanguage } from '../../i18n/translations';
import { saveStudyResult, saveStudyReview } from '../../lib/study';
import { supabase } from '../../lib/supabase';
import { gradeChoice, loadChoiceTest, loadTestWords, startChoiceTest, type TestData } from './api';
import { getPairTestCopy } from '../../../../src/shared/i18n/pair-tests';
import { getRewardsCopy } from '../../../../src/shared/i18n/rewards';
import { getListeningCopy } from '../../../../src/shared/i18n/listening';
import { listeningWords } from '../../../../src/shared/speech/listening-words';
import { isEnglishPronunciationLanguage, normalizeEnglishPronunciationLocale, resolveSpeechLocale } from '../../../../src/shared/speech/pronunciation';
import { usePronunciation } from '../usePronunciation';
import { speechCopy } from '../../i18n/speech';
import { getDifficultCopy } from '../../../../src/shared/i18n/difficult';
import { answersInTarget, buildChoiceQuestions, buildWrittenQuestions, previewAnswer, type ChoiceQuestion, type TestDirection } from './questions';
import { WrittenAnswer } from './WrittenAnswer';
import { getWrittenCopy } from '../../../../src/shared/i18n/written-tests';
import { getDictationCopy } from '../../../../src/shared/i18n/dictation';
import DictationScreen from '../dictation/DictationScreen';
import { Action, Choice } from './TestControls';
import { TestKeyboardLayout } from './TestKeyboardLayout';
import { getQuickCopy } from '../../../../src/shared/i18n/quick-session';
import { planQuickPractice, type QuickPracticeOptions as QuickOptions } from '../quick-practice/plan';
import { QuickPracticeOptions } from '../quick-practice/QuickPracticeOptions';

type TestSession = {
  id: string;
  questions: ChoiceQuestion[];
  direction: TestDirection;
  feedbackNow: boolean;
  listeningIds: Set<string>;
  audioSkipped: boolean;
  difficultIds: string[];
};
type Answer = { question: ChoiceQuestion; choice: string; correct: boolean; earned: number };
type Attempt = {
  choice: string;
  answeredAt: Date;
  grade: Awaited<ReturnType<typeof gradeChoice>> | null;
  studySaved: boolean;
  reviewSaved: boolean;
};

const blue = '#076cf6';
const ink = '#152b46';
const muted = '#52657b';

function AudioPrompt({ language, code, name, accent, text, reveal }: {
  language: AppLanguage;
  code?: string;
  name?: string;
  accent?: string | null;
  text: string;
  reveal: boolean;
}) {
  const [shown, setShown] = useState(false);
  const variant = isEnglishPronunciationLanguage(code, name) ? normalizeEnglishPronunciationLocale(accent) : null;
  const speech = usePronunciation(language, resolveSpeechLocale(code, name, variant), !!variant);
  const copy = getListeningCopy(language);
  const stop = speechCopy[language].stop;
  return <>
    <View style={styles.audioControls}>
      <View style={styles.audioButton}>
        <Action label={speech.active === 'normal' ? stop : copy.play} onPress={() => void speech.toggle('normal', text)} primary />
      </View>
      <View style={styles.audioButton}>
        <Action label={speech.active === 'slow' ? stop : copy.slow} onPress={() => void speech.toggle('slow', text, 0.65)} />
      </View>
    </View>
    <View style={styles.revealSlot}>
      {shown || reveal ? <Text style={styles.prompt}>{text}</Text> : (
        <Pressable accessibilityRole="button" onPress={() => setShown(true)} style={styles.revealButton}>
          <Text style={styles.revealLabel}>{copy.show}</Text>
        </Pressable>
      )}
    </View>
  </>;
}

export default function ChoiceTestScreen({ pairId, topicId, quick = false }: { pairId: string; topicId: string | null; quick?: boolean }) {
  const language = useAppLanguage();
  const [data, setData] = useState<TestData | null>(null);
  const [reload, setReload] = useState(0);
  const [error, setError] = useState<'' | 'load' | 'short' | 'learned' | 'difficult' | 'save' | 'quick-empty'>('');
  const [scope, setScope] = useState<'unlearned' | 'all' | 'difficult'>('unlearned');
  const [direction, setDirection] = useState<TestDirection>('source-to-target');
  const [feedbackNow, setFeedbackNow] = useState(true);
  const [format, setFormat] = useState<'choice' | 'written'>('choice');
  const [listening, setListening] = useState(false);
  const [dictation, setDictation] = useState(false);
  const [session, setSession] = useState<TestSession | null>(null);
  const [quickOptions, setQuickOptions] = useState<QuickOptions>({ size: 10, format: 'mixed', listening: false });
  const [resolved, setResolved] = useState<number | null>(null);
  const [deviceKeyboard, setDeviceKeyboard] = useState(true);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [saving, setSaving] = useState(false);
  const inFlight = useRef(false);
  const t = translations[language];
  const written = getWrittenCopy(language);
  const audio = getListeningCopy(language);
  const pairCopy = getPairTestCopy(language);
  const difficultCopy = getDifficultCopy(language);
  const quickCopy = getQuickCopy(language);
  const question = session?.questions[answers.length];
  const questionFormat = question?.options.length ? 'choice' : 'written';

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();
        if (!active) return;
        if (!user) {
          router.replace('/');
          return;
        }
        if (authError) throw authError;
        const collection = await loadChoiceTest(pairId, topicId, user.id);
        if (active) setData({ ...collection, userId: user.id });
      } catch {
        if (active) setError('load');
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [pairId, topicId, reload]);

  const start = useCallback(async (retryQuestions?: ChoiceQuestion[]) => {
    if (!data || inFlight.current) return;
    inFlight.current = true;
    setSaving(true);
    setError('');
    try {
      let plan: ReturnType<typeof planQuickPractice>;
      if (quick) {
        const fresh = retryQuestions ? await loadTestWords(pairId, topicId) : data;
        plan = planQuickPractice(fresh, quickOptions,
          retryQuestions?.map((item) => ({ id: item.wordId, correct: false })));
        if (!plan.questions.length) {
          setError(retryQuestions ? 'difficult' : 'quick-empty');
          return;
        }
      } else {
        const words = scope === 'all' ? data.words : data.words.filter(word =>
          scope === 'difficult' ? data.difficult.has(word.id) : !data.learned.has(word.id));
        const eligible = listening ? listeningWords(words, data.words)
          : direction.startsWith('meaning-') ? words.filter(word => word.meaning?.trim()) : words;
        const questions = retryQuestions ?? (format === 'written' ? buildWrittenQuestions(eligible, direction)
          : buildChoiceQuestions(eligible, data.words, direction, listening || scope === 'difficult' ? data.words : eligible));
        if (!questions.length) {
          setError(words.length ? 'short' : scope === 'difficult' ? 'difficult' : 'learned');
          return;
        }
        plan = { questions, format, writtenIds: [], difficultIds: [], audioSkipped: false,
          listeningIds: new Set(listening ? questions.map(({ wordId }) => wordId) : []) };
      }
      const { questions, listeningIds, difficultIds, audioSkipped } = plan;
      const id = await startChoiceTest(questions.map((item) => item.wordId), direction, plan.format, plan.writtenIds);
      setSession({ id, questions, direction, feedbackNow, listeningIds, difficultIds, audioSkipped });
      setAnswers([]);
      setAttempt(null);
      setResolved(null);
      setDeviceKeyboard(true);
    } catch {
      setError('save');
    } finally {
      inFlight.current = false;
      setSaving(false);
    }
  }, [data, direction, feedbackNow, scope, format, listening, quick, pairId, topicId, quickOptions]);

  useEffect(() => {
    if (!quick || !session || question || !session.difficultIds.length) return;
    let active = true;
    void loadTestWords(pairId, topicId).then(({ words, difficult }) => {
      const available = new Set(words.map((word) => word.id));
      if (active) setResolved(session.difficultIds.filter((id) => available.has(id) && !difficult.has(id)).length);
    }).catch(() => {});
    return () => { active = false; };
  }, [quick, session, question, pairId, topicId]);

  const saveAnswer = useCallback(
    async (answer: Attempt) => {
      if (!data || !session || !question || inFlight.current) return;
      inFlight.current = true;
      setSaving(true);
      setError('');
      setAttempt(answer);
      try {
        const grade = answer.grade ?? (await gradeChoice(session.id, question.wordId, answer.choice));
        const { correct } = grade;
        setAttempt({ ...answer, grade });

        const skill = session.direction === 'source-to-target' ? 'recognition' : session.direction === 'target-to-source' ? 'recall' : null;
        const [study, review] = await Promise.allSettled([
          answer.studySaved
            ? Promise.resolve()
            : saveStudyResult(data.userId, question.wordId, correct, answer.answeredAt),
          answer.reviewSaved || !skill
            ? Promise.resolve()
            : saveStudyReview(data.userId, question.wordId, skill, correct, answer.answeredAt),
        ]);
        const studySaved = study.status === 'fulfilled';
        const reviewSaved = review.status === 'fulfilled';
        setAttempt({ ...answer, grade, studySaved, reviewSaved });
        if (!studySaved || !reviewSaved) setError('save');
      } catch {
        setError('save');
      } finally {
        inFlight.current = false;
        setSaving(false);
      }
    },
    [data, session, question],
  );

  const select = useCallback(
    (choice: string) => {
      if (!attempt) {
        void saveAnswer({
          choice,
          answeredAt: new Date(),
          grade: null,
          studySaved: false,
          reviewSaved: false,
        });
      }
    },
    [attempt, saveAnswer],
  );

  function advance() {
    if (
      !question ||
      !attempt ||
      !attempt.grade ||
      !attempt.studySaved ||
      !attempt.reviewSaved
    )
      return;
    const answer = { question, choice: attempt.choice, ...attempt.grade };
    const index = answers.length;
    setAnswers((previous) => (previous.length === index ? [...previous, answer] : previous));
    setAttempt(null);
  }

  function restart() {
    setData(null);
    setReload(value => value + 1);
    setSession(null);
    setAnswers([]);
    setAttempt(null);
    setError('');
  }

  const message =
    error === 'load'
      ? t.errors.loadTest
      : error === 'save'
        ? t.errors.saveProgress
        : error === 'short'
          ? listening ? audio.needsWords : (direction.startsWith('meaning-') ? (format === 'written' ? written.noMeaning : t.test.meaningNeedsFour) : t.test.needsFour)
          : error === 'learned'
            ? t.test.noUnlearnedWords
            : error === 'difficult' ? difficultCopy.empty : error === 'quick-empty' ? quickCopy.empty : '';
  const source = data?.source ?? t.languagePairs.language1;
  const target = data?.target ?? t.languagePairs.language2;
  const unlearnedCount = data ? data.words.length - data.learned.size : 0;
  const correctCount = answers.filter((answer) => answer.correct).length;
  const earned = answers.reduce((sum, answer) => sum + answer.earned, 0);
  const answered = attempt?.studySaved && attempt?.reviewSaved;
  const feedback = session?.feedbackNow && attempt && question
    ? attempt.grade?.correct ?? previewAnswer(attempt.choice, question.correctAnswer, questionFormat)
    : null;
  const canRetry = error === 'save' && attempt && !saving;
  const currentTopic = question ? data?.topicByWord.get(question.wordId) ?? data?.title : data?.title;
  const currentNumber = answers.length + 1;


  if (data && dictation) {
    return <DictationScreen data={data} language={language} initialScope={scope} onBack={() => setDictation(false)} />;
  }

  return (
    <TestKeyboardLayout>
      <View style={[styles.header, question && styles.questionHeader]}>
        <View style={styles.headerRow}>
          {question && session ? (
            <>
              <Text accessibilityRole="header" numberOfLines={1} style={styles.questionTitle}>{currentTopic}</Text>
              <Text style={styles.questionCount} accessibilityLabel={`${t.test.question} ${currentNumber} / ${session.questions.length}`}>
                {currentNumber} / {session.questions.length}
              </Text>
            </>
          ) : (
            <View style={styles.headerTitle}>
              <Text accessibilityRole="header" style={styles.title}>
                {quick ? quickCopy.title : topicId ? t.test.title : pairCopy.title}
              </Text>
              {data && <Text style={styles.muted}>{data.title}</Text>}
            </View>
          )}
        </View>
        {question && session && <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${currentNumber / session.questions.length * 100}%` }]} />
        </View>}
      </View>
      {session && !question ? (
        <FlatList
          data={quick ? answers.filter(({ correct }) => !correct) : [...answers].sort((a, b) => Number(a.correct) - Number(b.correct))}
          keyExtractor={(item) => item.question.wordId}
          contentContainerStyle={styles.content}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListHeaderComponent={
            <View style={styles.resultsHeader}>
              <View style={styles.panel}>
                <Text style={styles.heading}>{t.test.complete}</Text>
                <Text style={styles.score}>
                  {Math.round(correctCount * 100 / answers.length)}%
                </Text>
                <Text style={styles.muted}>{t.test.correctCount} · {correctCount} / {answers.length}</Text>
                {quick && <>
                  <Text style={styles.muted}>{t.progress.wordsStudied} · {answers.length}</Text>
                  <Text style={styles.muted}>{quickCopy.resolved} · {session.difficultIds.length ? resolved ?? '–' : 0}</Text>
                </>}
                {earned > 0 && <Text style={styles.correctText}>+{earned} {getRewardsCopy(language).points}</Text>}
                {message && <Text accessibilityRole="alert" style={styles.wrongText}>{message}</Text>}
                {correctCount < answers.length && <Action label={difficultCopy.retry} disabled={saving}
                  onPress={() => void start(answers.filter(answer => !answer.correct).map(answer => answer.question))} primary />}
                <Action label={t.test.tryAgain} onPress={restart} disabled={saving} primary={correctCount === answers.length} />
              </View>
              {(!quick || correctCount < answers.length) && (
                <Text accessibilityRole="header" style={styles.heading}>
                  {quick ? quickCopy.later : t.test.reviewAnswers}
                </Text>
              )}
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.panel}>
              {!topicId && <Text style={styles.muted}>{data?.topicByWord.get(item.question.wordId)}</Text>}
              <Text style={styles.heading}>{item.question.prompt}</Text>
              <Text style={item.correct ? styles.correctText : styles.wrongText}>
                {item.correct ? t.test.correct : t.test.wrong}
              </Text>
              <Text style={styles.bodyText}>
                {t.test.yourAnswer} · {item.choice.trim()}
              </Text>
              {!item.correct && (
                <Text style={styles.bodyText}>
                  {t.test.correctAnswer} · {item.question.correctAnswer.trim()}
                </Text>
              )}
            </View>
          )}
        />
      ) : (
        <ScrollView key={question ? 'question-' + question.wordId : 'setup'} style={styles.questionArea}
          keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.content, question && styles.questionContent]}>
          {!data ? (
            message ? (
              <View style={styles.panel}>
                <Text accessibilityRole="alert" style={styles.wrongText}>
                  {message}
                </Text>
                <Action
                  label={t.test.tryAgain}
                  onPress={() => {
                    setError('');
                    setReload((value) => value + 1);
                  }}
                />
              </View>
            ) : (
              <ActivityIndicator accessibilityLabel={t.common.loading} color={blue} size="large" />
            )
          ) : data.words.length === 0 ? (
            <View style={styles.panel}>
              <Text style={styles.heading}>{t.test.noWords}</Text>
              <Text style={styles.muted}>{t.test.noWordsDescription}</Text>
            </View>
          ) : session && question ? (
            <>
              <View style={styles.promptCard}>
                {session.audioSkipped && answers.length === 0 && <Text style={styles.muted}>{audio.needsWords}</Text>}
                {session.listeningIds.has(question.wordId) ? <AudioPrompt language={language} code={data.sourceCode} name={data.sourceSpeechName}
                  accent={question.pronunciationLocale}
                  text={question.prompt} reveal={feedback !== null} /> :
                  <>
                    <Text style={styles.prompt}>{question.prompt}</Text>
                    {question.clarification && <Text style={styles.muted}>{question.clarification}</Text>}
                  </>}
              </View>
              {questionFormat === 'written' ? (
                <Text style={styles.bodyText}>{attempt ? t.test.yourAnswer + ' · ' + attempt.choice : written.hint}</Text>
              ) : <View accessibilityRole="radiogroup" accessibilityLabel={t.test.chooseAnswer} style={styles.group}>
                {question.options.map((option) => {
                  const selected = attempt?.choice === option;
                  const tone =
                    feedback === false && selected
                      ? 'wrong'
                      : feedback !== null && option === question.correctAnswer
                        ? 'correct'
                        : undefined;
                  return (
                    <Choice
                      key={option}
                      label={option.trim()}
                      selected={selected}
                      disabled={!!attempt || saving}
                      tone={tone}
                      status={tone === 'correct' ? t.test.correctAnswer : tone === 'wrong' ? t.test.wrong : undefined}
                      onPress={() => select(option)}
                    />
                  );
                })}
              </View>}
            </>
          ) : quick ? (
            <>
              <QuickPracticeOptions language={language} options={quickOptions} disabled={saving} onChange={(options) => {
                setQuickOptions(options);
                setError('');
              }} />
              {!!message && <Text accessibilityRole="alert" style={styles.wrongText}>{message}</Text>}
              <Action label={saving ? t.common.loading : t.test.start} onPress={() => void start()} disabled={saving} primary />
            </>
          ) : (
            <>
              <View accessibilityRole="radiogroup" style={styles.panel}>
                <Choice label={written.choice} selected={!listening && format === 'choice'} disabled={saving} onPress={() => { setListening(false); setFormat('choice'); setError(''); }} />
                <Choice label={written.written} selected={format === 'written'} disabled={saving} onPress={() => { setListening(false); setFormat('written'); setError(''); }} />
                <Choice label={audio.title} selected={listening} disabled={saving} onPress={() => {
                  setListening(true); setFormat('choice'); setDirection('source-to-target'); setError('');
                }} />
                <Action label={getDictationCopy(language).title} disabled={saving} onPress={() => setDictation(true)} />
              </View>
              <Action label={quickCopy.title} disabled={saving} onPress={() => router.push({
                pathname: '/quick-practice/session', params: { pairId, ...(topicId ? { topicId } : {}) },
              })} />
              {!listening && <View style={styles.panel}>
                <Text accessibilityRole="header" style={styles.heading}>
                  {t.test.mode}
                </Text>
                {([
                  ['source-to-target', source, target],
                  ['target-to-source', target, source],
                  ['meaning-to-source', t.words.meaning, source],
                  ['meaning-to-target', t.words.meaning, target],
                ] as const).map(([mode, from, to]) => (
                  <Choice key={mode} label={from + ' \u2192 ' + to} selected={direction === mode} disabled={saving}
                    onPress={() => { setDirection(mode); setError(''); }} />
                ))}
              </View>}
              <View style={styles.panel}>
                <Text accessibilityRole="header" style={styles.heading}>
                  {t.test.wordScope}
                </Text>
                <Choice
                  label={`${t.test.unlearnedOnly} (${unlearnedCount})`}
                  selected={scope === 'unlearned'}
                  disabled={saving}
                  onPress={() => {
                    setScope('unlearned');
                    setError('');
                  }}
                />
                <Choice
                  label={`${t.test.allWords} (${data.words.length})`}
                  selected={scope === 'all'}
                  disabled={saving}
                  onPress={() => {
                    setScope('all');
                    setError('');
                  }}
                />
                <Choice label={`${difficultCopy.title} (${data.difficult.size})`} selected={scope === 'difficult'} disabled={saving}
                  onPress={() => { setScope('difficult'); setError(''); }} />
                {!topicId && <Text style={styles.muted}>{pairCopy.limit}</Text>}
              </View>
              <View style={styles.panel}>
                <Text accessibilityRole="header" style={styles.heading}>
                  {t.test.feedbackTiming}
                </Text>
                <Choice
                  label={t.test.feedbackImmediate}
                  selected={feedbackNow}
                  disabled={saving}
                  onPress={() => setFeedbackNow(true)}
                />
                <Choice
                  label={t.test.feedbackAtEnd}
                  selected={!feedbackNow}
                  disabled={saving}
                  onPress={() => setFeedbackNow(false)}
                />
              </View>
              {message ? (
                <Text accessibilityRole="alert" style={styles.wrongText}>
                  {message}
                </Text>
              ) : null}
              <Action
                label={saving ? t.common.saving : t.test.start}
                onPress={() => void start()}
                disabled={saving}
                primary
              />
            </>
          )}
        </ScrollView>
      )}
      {session && question && (questionFormat === 'choice' || attempt) && (
        <View style={styles.questionFooter}>
          <View style={styles.footerContent}>
            {session.feedbackNow && (
              <View accessibilityLiveRegion="polite" style={styles.feedback}>
                {feedback !== null && <Text style={feedback ? styles.correctText : styles.wrongText}>
                  {feedback ? t.test.correct : t.test.wrong}
                  {!feedback && <Text style={styles.bodyText}> · {t.test.correctAnswer} · {question.correctAnswer.trim()}</Text>}
                </Text>}
              </View>
            )}
            {!!message && <Text accessibilityRole="alert" style={styles.wrongText}>{message}</Text>}
            {canRetry ? (
              <Action label={t.test.tryAgain} onPress={() => void saveAnswer(attempt)} primary />
            ) : attempt ? (
              <Action label={currentNumber === session.questions.length ? t.test.seeResults : t.test.nextQuestion}
                onPress={advance} disabled={!answered || saving} dimWhenDisabled={false} primary />
            ) : <View style={styles.actionSpace} />}
          </View>
        </View>
      )}
      {session && question && questionFormat === 'written' && !attempt && <WrittenAnswer key={'answer-' + question.wordId} language={language}
        device={deviceKeyboard} setDevice={setDeviceKeyboard}
        code={answersInTarget(session.direction) ? data?.targetCode : data?.sourceCode} submit={select} />}
    </TestKeyboardLayout>
  );
}

const styles = StyleSheet.create({
  questionArea: { flex: 1 },
  header: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: 18,
    paddingBottom: 12,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
  headerTitle: { flex: 1, gap: 4 },
  title: { color: ink, fontSize: 24, fontWeight: '800' },
  questionHeader: { gap: 6, paddingTop: 2, paddingBottom: 8 },
  questionTitle: { flex: 1, color: ink, fontSize: 16, fontWeight: '700' },
  questionCount: { color: muted, fontSize: 14, fontWeight: '600', fontVariant: ['tabular-nums'] },
  progressTrack: { height: 4, borderRadius: 2, backgroundColor: '#dce9fa', overflow: 'hidden' },
  progressFill: { height: 4, borderRadius: 2, backgroundColor: blue },
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: 18,
    paddingTop: 4,
    paddingBottom: 24,
    gap: 14,
  },
  questionContent: { paddingBottom: 12, gap: 10 },
  panel: { backgroundColor: '#fff', borderRadius: 16, padding: 16, gap: 8 },
  heading: { color: ink, fontSize: 17, fontWeight: '700' },
  muted: { color: muted, fontSize: 14 },
  bodyText: { color: ink, fontSize: 15 },
  group: { gap: 8 },
  correctText: { color: '#087a52', fontSize: 15, fontWeight: '600' },
  wrongText: { color: '#b42336', fontSize: 15, fontWeight: '600' },
  promptCard: {
    minHeight: 66,
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 12,
    gap: 6,
  },
  audioControls: { flexDirection: 'row', gap: 8 },
  audioButton: { flex: 1 },
  revealSlot: { minHeight: 44, justifyContent: 'center' },
  revealButton: { minHeight: 44, alignSelf: 'flex-start', justifyContent: 'center', paddingHorizontal: 5 },
  revealLabel: { color: blue, fontSize: 15, fontWeight: '600' },
  prompt: { color: ink, fontSize: 26, fontWeight: '800' },
  questionFooter: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#dce9fa', backgroundColor: '#f5f9ff' },
  footerContent: { width: '100%', maxWidth: 640, alignSelf: 'center', paddingHorizontal: 18, paddingVertical: 8, gap: 4 },
  feedback: { minHeight: 21, justifyContent: 'center' },
  actionSpace: { height: 48 },
  resultsHeader: { gap: 14, marginBottom: 12 },
  score: { color: ink, fontSize: 32, fontWeight: '800' },
  separator: { height: 10 },
});
