import { useEffect, useState } from 'react';
import { ActivityIndicator, AppState, Pressable, StyleSheet, Text, View } from 'react-native';
import { useIsFocused } from 'expo-router';
import { getHomeCopy } from '../../../src/shared/i18n/home';
import { getActivityCopy } from '../../../src/shared/i18n/activity';
import { getAchievementCopy } from '../../../src/shared/i18n/achievements';
import { translations, type AppLanguage } from '../i18n/translations';
import { loadProfileProgress } from '../lib/profile-progress';
import { useDailyGoal } from '../lib/list-preferences';
import { Action } from './choice-test/TestControls';

export function ProfileProgress({ userId, language }: { userId: string; language: AppLanguage }) {
  const focused = useIsFocused(),
    t = translations[language],
    home = getHomeCopy(language),
    activity = getActivityCopy(language),
    labels = getAchievementCopy(language);
  const [goal, setGoal] = useDailyGoal(userId);
  const [data, setData] = useState<Awaited<ReturnType<typeof loadProfileProgress>>>();
  const [failed, setFailed] = useState(false),
    [revision, setRevision] = useState(0),
    [selection, select] = useState('');
  useEffect(() => {
    if (!focused) return;
    let request: AbortController | undefined;
    let lastDay = '';
    const day = () => new Date().toDateString() + new Date().toISOString().slice(0, 10);
    function refresh() {
      request?.abort();
      const controller = new AbortController();
      request = controller;
      lastDay = day();
      void loadProfileProgress(userId, controller.signal)
        .then((value) => {
          if (!controller.signal.aborted) {
            setData(value);
            setFailed(false);
          }
        })
        .catch(() => {
          if (!controller.signal.aborted) setFailed(true);
        });
    }
    refresh();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    const timer = setInterval(() => {
      if (AppState.currentState === 'active' && lastDay !== day()) refresh();
    }, 30000);
    return () => {
      sub.remove();
      clearInterval(timer);
      request?.abort();
    };
  }, [focused, userId, revision]);
  const calendar = data?.calendar;
  const selected =
    calendar?.days.find((d) => d.date === selection) ??
    calendar?.days.find((d) => d.date === calendar.today);
  const formatDay = (day: string) =>
    new Intl.DateTimeFormat(language, { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(
      new Date(day + 'T12:00:00Z'),
    );
  return (
    <View style={s.section}>
      <Text accessibilityRole="header" style={s.title}>
        {t.progress.title}
      </Text>
      {failed && (
        <>
          <Text accessibilityRole="alert">{t.progress.loadError}</Text>
          <Action label={t.test.tryAgain} onPress={() => setRevision((r) => r + 1)} />
        </>
      )}
      {!data && !failed && <ActivityIndicator accessibilityLabel={t.common.loading} />}
      {data && (
        <>
          <View style={s.grid}>
            {[
              [t.progress.words, data.words],
              [t.words.learned, data.learned],
              [t.progress.wordsStudied, data.studied],
              [t.progress.accuracy, data.accuracy + '%'],
            ].map(([label, value]) => (
              <View key={label} style={s.metric}>
                <Text style={s.number}>{value}</Text>
                <Text style={s.label}>{label}</Text>
              </View>
            ))}
          </View>
          <View style={s.card}>
            <Text style={s.heading}>{home.goal}</Text>
            <Text style={s.number}>
              {data.today} / {goal}
            </Text>
            <View
              accessibilityRole="progressbar"
              accessibilityLabel={home.goal}
              accessibilityValue={{ min: 0, max: goal, now: Math.min(data.today, goal) }}
              style={s.track}
            >
              <View
                style={[
                  s.fill,
                  { width: (100 * Math.min(1, data.today / goal) + '%') as `${number}%` },
                ]}
              />
            </View>
            <Text style={s.label}>{data.today >= goal ? home.goalDone : home.goalHint}</Text>
            <View style={s.row}>
              {[5, 10, 20].map((n) => (
                <Pressable
                  key={n}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: n === goal }}
                  onPress={() => setGoal(n)}
                  style={[s.choice, n === goal && s.chosen]}
                >
                  <Text>{n}</Text>
                </Pressable>
              ))}
            </View>
            <Text style={s.label}>{home.goalDevice}</Text>
          </View>
          {calendar && (
            <View style={s.card}>
              <Text style={s.heading}>{activity.title}</Text>
              <Text style={s.label}>
                {activity.current} · {calendar.currentStreak} {labels.streak} ·{' '}
                {calendar.bestStreak}
              </Text>
              {Array.from({ length: Math.ceil(calendar.days.length / 7) }, (_, i) => (
                <View key={i} style={s.row}>
                  {calendar.days.slice(i * 7, i * 7 + 7).map((d) => (
                    <Pressable
                      key={d.date}
                      accessibilityRole="button"
                      accessibilityLabel={
                        formatDay(d.date) +
                        ' · ' +
                        labels.words +
                        ' ' +
                        d.words +
                        ' · ' +
                        labels.tests +
                        ' ' +
                        d.tests
                      }
                      accessibilityState={{
                        selected: selected?.date === d.date,
                        disabled: d.date > calendar.today,
                      }}
                      disabled={d.date > calendar.today}
                      onPress={() => select(d.date)}
                      style={[
                        s.day,
                        d.words + d.tests > 0 && s.active,
                        selected?.date === d.date && s.chosen,
                        d.date > calendar.today && { opacity: 0.35 },
                      ]}
                    >
                      <Text>{Number(d.date.slice(-2))}</Text>
                    </Pressable>
                  ))}
                </View>
              ))}
              {selected && (
                <Text accessibilityLiveRegion="polite" style={s.label}>
                  {formatDay(selected.date)} · {labels.words} {selected.words} · {labels.tests}{' '}
                  {selected.tests}
                </Text>
              )}
              <Text style={s.label}>{activity.hint}</Text>
            </View>
          )}
        </>
      )}
    </View>
  );
}
const s = StyleSheet.create({
  section: { gap: 10 },
  title: { fontSize: 22, fontWeight: '800', color: '#152b46' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  metric: { width: '48%', flexGrow: 1, borderRadius: 14, padding: 12, backgroundColor: 'white' },
  number: { fontSize: 23, fontWeight: '700', color: '#193e63' },
  label: { color: '#506477', fontSize: 14 },
  heading: { fontSize: 17, fontWeight: '700', color: '#152b46' },
  card: { backgroundColor: 'white', padding: 14, borderRadius: 16, gap: 9 },
  row: { flexDirection: 'row', gap: 4 },
  choice: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f2f5f9',
    borderRadius: 10,
  },
  chosen: { borderColor: '#1870bf', borderWidth: 2 },
  day: {
    flex: 1,
    minHeight: 38,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f2f5f9',
    borderRadius: 8,
  },
  active: { backgroundColor: '#c1ead7' },
  track: { backgroundColor: '#e5eef8', height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: 8, backgroundColor: '#076cf6' },
});
