import { getCatalogCopy } from '../../../../src/shared/i18n/catalog';
import { loadDailyReviews } from '../../lib/daily-review';
import { router, useIsFocused } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AppState, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Missions, Mission } from '../../../../src/shared/study/missions';
import { getHomeCopy } from '../../../../src/shared/i18n/home';
import { getMissionCopy } from '../../../../src/shared/i18n/missions';
import { getMobilePracticeCopy } from '../../../../src/shared/i18n/mobile-practice';
import { getRecentCopy } from '../../../../src/shared/i18n/recent-topics';
import { getQuickCopy } from '../../../../src/shared/i18n/quick-session';
import { getTreeCopy } from '../../../../src/shared/i18n/knowledge-tree';
import { getRewardsCopy } from '../../../../src/shared/i18n/rewards';
import { Action } from '../../features/choice-test/TestControls';
import { useAppLanguage } from '../../i18n/language-context';
import { translations } from '../../i18n/translations';
import { getHomeTopics, getTodayReviewed } from '../../lib/home-data';
import { useDailyGoal } from '../../lib/list-preferences';
import { useSessionUser } from '../../lib/session';
import { supabase } from '../../lib/supabase';

function Progress({ label, value, max }: { label: string; value: number; max: number }) {
  const count = Math.min(max, Math.max(0, value));
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max, now: count }}
      style={s.track}
    >
      <View style={[s.fill, { width: max ? `${(100 * count) / max}%` : '0%' }]} />
    </View>
  );
}

export default function HomeScreen() {
  const user = useSessionUser();
  const language = useAppLanguage();
  return user ? <Dashboard key={user.id} userId={user.id} language={language} /> : null;
}

function Dashboard({
  userId,
  language,
}: {
  userId: string;
  language: ReturnType<typeof useAppLanguage>;
}) {
  const copy = getHomeCopy(language),
    mission = getMissionCopy(language),
    t = translations[language];
  const [goal, setGoal] = useDailyGoal(userId);
  const [topics, setTopics] = useState<Awaited<ReturnType<typeof getHomeTopics>> | null>(null);
  const [reviewCount, setReviewCount] = useState<number | null>(null);
  const [missions, setMissions] = useState<Missions | null>(null);
  const [done, setDone] = useState<number | null>(null),
    [balance, setBalance] = useState<number | null>(null);
  const [failed, setFailed] = useState(false),
    [revision, setRevision] = useState(0);
  const [claimError, setClaimError] = useState(false),
    [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const reload = () => setRevision((value) => value + 1);
  const focused = useIsFocused();
  useEffect(() => {
    if (!focused) return;
    const controller = new AbortController();
    let sequence = 0,
      day = new Date().toDateString();
    async function refresh() {
      const request = ++sequence;
      const [recent, progress, quests, zoo, reviews] = await Promise.allSettled([
        getHomeTopics(userId),
        getTodayReviewed(userId),
        supabase.rpc('get_daily_missions').throwOnError(),
        supabase.rpc('get_zoo').throwOnError(),
        loadDailyReviews(userId, controller.signal),
      ]);
      if (request !== sequence) return;
      setFailed(
        [recent, progress, quests, zoo, reviews].some((result) => result.status === 'rejected'),
      );
      setTopics(recent.status === 'fulfilled' ? recent.value : null);
      setReviewCount(
        reviews.status === 'fulfilled'
          ? reviews.value.reduce((sum, group) => sum + group.cards.length, 0)
          : null,
      );
      setDone(progress.status === 'fulfilled' ? progress.value : null);
      setMissions(quests.status === 'fulfilled' ? quests.value.data : null);
      setBalance(zoo.status === 'fulfilled' ? (zoo.value.data?.balance ?? null) : null);
    }
    void refresh();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refresh();
    });
    const timer = setInterval(() => {
      const today = new Date().toDateString();
      if (day !== today && AppState.currentState === 'active') {
        day = today;
        void refresh();
      }
    }, 60000);
    return () => {
      controller.abort();
      sequence++;
      sub.remove();
      clearInterval(timer);
    };
  }, [focused, userId, revision]);
  async function claim(id: Mission['id']) {
    if (!missions || lock.current) return;
    lock.current = true;
    setBusy(true);
    setClaimError(false);
    try {
      const { data } = await supabase
        .rpc('claim_daily_mission', { p_day: missions.day, p_quest: id })
        .throwOnError();
      setMissions(data);
    } catch {
      setClaimError(true);
    } finally {
      lock.current = false;
      setBusy(false);
      reload();
    }
  }
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={s.safe}>
      <ScrollView contentContainerStyle={s.page}>
        <View style={s.row}>
          <Image
            source={require('../../../assets/logo.png')}
            resizeMode="contain"
            accessibilityLabel="MovaNua"
            style={s.logo}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={getRewardsCopy(language).points + ' ' + (balance ?? '—')}
            onPress={() => router.push('/sanctuary')}
            style={s.coins}
          >
            <Text style={s.gold}>🪙 {balance ?? '—'}</Text>
          </Pressable>
        </View>
        <Text accessibilityRole="header" style={s.title}>
          {copy.title}
        </Text>
        <Action
          primary
          label={getQuickCopy(language).title}
          onPress={() => router.push('/quick-practice')}
        />
        <View style={s.card}>
          <Text accessibilityRole="header" style={s.heading}>
            {t.review.todayTitle}
          </Text>
          {reviewCount !== null ? (
            <Text style={s.muted}>
              {reviewCount ? reviewCount + ' · ' + t.review.reviewsReady : t.review.noReviews}
            </Text>
          ) : (
            !failed && <Text style={s.muted}>{t.common.loading}</Text>
          )}
          {!!reviewCount && (
            <Action label={t.review.startReview} onPress={() => router.push('/review')} />
          )}
        </View>
        {(failed || claimError) && (
          <View style={s.card}>
            <Text accessibilityRole="alert">{t.errors.loadData}</Text>
            <Action
              label={t.test.tryAgain}
              onPress={() => {
                setClaimError(false);
                reload();
              }}
            />
          </View>
        )}
        <View style={s.card}>
          <Text accessibilityRole="header" style={s.heading}>
            {getMobilePracticeCopy(language).recent}
          </Text>
          {topics?.map((topic) => (
            <Pressable
              accessibilityRole="button"
              key={topic.id}
              style={s.item}
              onPress={() =>
                router.push({
                  pathname: '/pair/[pairId]/topic/[topicId]',
                  params: {
                    pairId: topic.language_pairs.id,
                    pairName: topic.language_pairs.name,
                    pairColor: String(topic.language_pairs.color_key ?? 0),
                    topicId: topic.id,
                    topicName: topic.name,
                  },
                })
              }
            >
              <View style={s.grow}>
                <Text style={s.bold}>{topic.name}</Text>
                <Text style={s.muted}>{topic.language_pairs.name}</Text>
              </View>
              <Text style={s.link}>›</Text>
            </Pressable>
          ))}
          {topics?.length === 0 && (
            <>
              <Text style={s.muted}>{getRecentCopy(language).empty}</Text>
              <Action label={copy.library} onPress={() => router.navigate('/library')} />
              <Action label={getCatalogCopy(language).title} onPress={() => router.push('/catalog')} />
            </>
          )}
          {topics === null && !failed && <Text style={s.muted}>{t.common.loading}</Text>}
        </View>
        <View style={s.card}>
          <View style={s.row}>
            <Text accessibilityRole="header" style={[s.heading, s.grow]}>
              {mission.title}
            </Text>
            {missions && (
              <Text style={s.streak}>{mission.streak.replace('{n}', String(missions.streak))}</Text>
            )}
          </View>
          {missions?.quests.map((q) => (
            <View key={q.id} style={s.quest}>
              <View style={s.row}>
                <Pressable
                  style={s.grow}
                  accessibilityRole="button"
                  onPress={() => router.push(q.id === 'words' ? '/add-word' : '/quick-practice')}
                >
                  <Text style={s.task}>{mission[q.id]} ›</Text>
                </Pressable>
                <Text style={s.gold}>+{q.points} 🪙</Text>
              </View>
              <Progress label={mission[q.id]} value={q.count} max={q.target} />
              <Text style={s.muted}>
                {q.count} / {q.target}
                {q.claimed ? '   ✓ ' + mission.claimed : ''}
              </Text>
              {!q.claimed && q.count >= q.target && (
                <Action label={mission.claim} disabled={busy} onPress={() => void claim(q.id)} />
              )}
            </View>
          ))}
          {!missions && !failed && <Text style={s.muted}>{t.common.loading}</Text>}
          {missions && <Text style={s.muted}>{mission.hint}</Text>}
        </View>
        <View style={s.card}>
          <View style={s.row}>
            <Text accessibilityRole="header" style={[s.heading, s.grow]}>
              {copy.goal}
            </Text>
            <Text style={s.bold}>
              {done ?? '—'} / {goal}
            </Text>
          </View>
          {done !== null && <Progress label={copy.goal} value={done} max={goal} />}
          <Text style={s.muted}>
            {done !== null && done >= goal ? copy.goalDone : copy.goalHint}
          </Text>
          <View style={s.row}>
            {[5, 10, 20].map((value) => (
              <Pressable
                key={value}
                accessibilityRole="button"
                accessibilityState={{ selected: goal === value }}
                onPress={() => setGoal(value)}
                style={[s.goalOption, goal === value && s.activeGoal]}
              >
                <Text style={s.bold}>{value}</Text>
              </Pressable>
            ))}
          </View>
        </View>
        <Action
          label={getTreeCopy(language).title}
          onPress={() => router.push('/knowledge-tree')}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f5f9ff' },
  page: { padding: 16, gap: 14, paddingBottom: 28 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  goalOption: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f2f6fa',
    borderRadius: 12,
  },
  activeGoal: { backgroundColor: '#cde5ff' },
  grow: { flex: 1 },
  logo: { width: 128, height: 38 },
  coins: { padding: 10, borderRadius: 20, backgroundColor: '#fff0c9' },
  gold: { color: '#805716', fontWeight: '700' },
  title: { fontSize: 29, fontWeight: '800', color: '#193653' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 19,
    padding: 16,
    borderWidth: 1,
    borderColor: '#dae5ef',
    gap: 10,
  },
  heading: { fontSize: 18, fontWeight: '700', color: '#193653' },
  bold: { color: '#26425b', fontSize: 16, fontWeight: '700' },
  muted: { color: '#54697b', fontSize: 14, lineHeight: 20 },
  streak: { flexShrink: 1, color: '#995312', fontWeight: '600' },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 48,
    borderTopColor: '#edf1f5',
    borderTopWidth: 1,
    paddingTop: 8,
  },
  link: { color: '#0765ca', fontSize: 24 },
  task: { color: '#075bbf', fontSize: 16, fontWeight: '600', paddingVertical: 10 },
  quest: { gap: 6, borderTopWidth: 1, borderTopColor: '#edf1f5' },
  track: { height: 7, borderRadius: 5, overflow: 'hidden', backgroundColor: '#e6eff3' },
  fill: { height: '100%', backgroundColor: '#14947e' },
});
