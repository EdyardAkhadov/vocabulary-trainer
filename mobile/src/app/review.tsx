import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Action } from '../features/choice-test/TestControls';
import { useAppLanguage } from '../i18n/language-context';
import { translations } from '../i18n/translations';
import { loadDailyReviews, type ReviewCard } from '../lib/daily-review';
import { useSessionUser } from '../lib/session';
import { saveStudyReview, type ReviewRating } from '../lib/study';

export default function ReviewRoute() {
  const user = useSessionUser();
  const language = useAppLanguage();
  return user ? <Session key={user.id} userId={user.id} language={language} /> : null;
}
function Session({
  userId,
  language,
}: {
  userId: string;
  language: ReturnType<typeof useAppLanguage>;
}) {
  const t = translations[language],
    copy = t.review;
  const [groups, setGroups] = useState<Awaited<ReturnType<typeof loadDailyReviews>> | null>(null);
  const [cards, setCards] = useState<ReviewCard[] | null>(null);
  const [index, setIndex] = useState(0),
    [shown, setShown] = useState(false);
  const [failed, setFailed] = useState(false),
    [revision, setRevision] = useState(0);
  const [busy, setBusy] = useState(false);
  const pending = useRef<{ rating: ReviewRating; time: Date } | null>(null),
    lock = useRef(false);
  useEffect(() => {
    const controller = new AbortController();
    loadDailyReviews(userId, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setGroups(result);
        if (result.length === 1) setCards(result[0].cards);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [userId, revision]);
  const card = cards?.[index];
  async function rate(choice: ReviewRating) {
    if (!card || lock.current) return;
    lock.current = true;
    setBusy(true);
    setFailed(false);
    const answer = pending.current ?? { rating: choice, time: new Date() };
    pending.current = answer;
    try {
      await saveStudyReview(userId, card.id, card.direction, answer.rating, answer.time);
      pending.current = null;
      setIndex((value) => value + 1);
      setShown(false);
    } catch {
      setFailed(true);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const recall = card?.direction === 'recall';
  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={s.safe}>
      <ScrollView contentContainerStyle={s.page}>
        <Text accessibilityRole="header" style={s.heading}>
          {copy.todayTitle}
        </Text>
        {failed && (
          <View style={s.card}>
            <Text accessibilityRole="alert">{t.errors.loadData}</Text>
            <Action
              label={t.test.tryAgain}
              onPress={() => {
                if (pending.current) void rate(pending.current.rating);
                else {
                  setFailed(false);
                  setRevision((v) => v + 1);
                }
              }}
            />
          </View>
        )}
        {!groups && !failed && <Text>{t.common.loading}</Text>}
        {groups &&
          !cards &&
          (groups.length ? (
            <>
              <Text style={s.hint}>{copy.chooseLanguage}</Text>
              {groups.map((g) => (
                <Action
                  key={g.key}
                  label={g.name + ' · ' + g.cards.length}
                  onPress={() => setCards(g.cards)}
                />
              ))}
            </>
          ) : (
            <>
              <Text style={s.hint}>{copy.noReviewsDescription}</Text>
              <Action label={copy.backHome} onPress={() => router.replace('/')} />
            </>
          ))}
        {cards &&
          (card ? (
            <>
              <Text style={s.hint}>
                {index + 1} / {cards.length} · {recall ? copy.recall : copy.recognition}
              </Text>
              <View style={s.card}>
                <Text style={s.word}>{recall ? card.target : card.source}</Text>
                {shown ? (
                  <Text style={s.answer}>{recall ? card.source : card.target}</Text>
                ) : (
                  <Action primary label={copy.showAnswer} onPress={() => setShown(true)} />
                )}
              </View>
              {shown && (
                <>
                  <Text style={s.hint}>{copy.ratingHelp}</Text>
                  {(['again', 'hard', 'good', 'easy'] as const).map((rating) => (
                    <Action
                      key={rating}
                      label={copy[rating]}
                      disabled={busy || failed}
                      onPress={() => void rate(rating)}
                    />
                  ))}
                </>
              )}
            </>
          ) : (
            <View style={s.card}>
              <Text style={s.answer}>{copy.sessionComplete}</Text>
              <Text style={s.hint}>
                {copy.reviewed} · {index}
              </Text>
              <Action primary label={copy.backHome} onPress={() => router.replace('/')} />
            </View>
          ))}
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f5f9ff' },
  page: { padding: 18, gap: 12 },
  heading: { fontSize: 26, color: '#193653', fontWeight: '800' },
  card: {
    gap: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: '#dae5ef',
    backgroundColor: 'white',
    borderRadius: 18,
  },
  hint: { fontSize: 15, color: '#54697b' },
  word: { fontSize: 31, fontWeight: '700', color: '#193653' },
  answer: { fontSize: 22, color: '#16705e', fontWeight: '600' },
});
