import { router, useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getQuickCopy } from '../../../../src/shared/i18n/quick-session';
import { getRecentCopy } from '../../../../src/shared/i18n/recent-topics';
import { Action } from '../../features/choice-test/TestControls';
import { useAppLanguage } from '../../i18n/language-context';
import { translations } from '../../i18n/translations';
import { readRecentTopic } from '../../lib/recent-topic';
import { useSessionUser } from '../../lib/session';
import { supabase } from '../../lib/supabase';

type Pair = { id: string; name: string };
type Topic = { id: string; name: string; language_pair_id: string };

export default function QuickPracticeRoute() {
  const user = useSessionUser();
  const userId = user?.id;
  const focused = useIsFocused();
  const language = useAppLanguage();
  const [pairs, setPairs] = useState<Pair[] | null>(null);
  const [recent, setRecent] = useState<Topic | null>(null);
  const [error, setError] = useState(false);
  const [revision, setRevision] = useState(0);
  const t = translations[language];

  useEffect(() => {
    if (!userId || !focused) return;
    let active = true;
    async function load(ownerId: string) {
      try {
        const [available, last] = await Promise.all([
          supabase.from('language_pairs').select('id,name').eq('user_id', ownerId).order('name'),
          readRecentTopic(ownerId),
        ]);
        if (available.error) throw available.error;
        if (!active) return;
        setError(false);
        setPairs(available.data);
        if (last && available.data.some((pair) => pair.id === last.pairId)) {
          const { data } = await supabase
            .from('topics')
            .select('id,name,language_pair_id')
            .eq('id', last.topicId)
            .eq('language_pair_id', last.pairId)
            .maybeSingle();
          if (active) setRecent(data);
        } else setRecent(null);
      } catch {
        if (active) setError(true);
      }
    }
    void load(userId);
    return () => {
      active = false;
    };
  }, [focused, revision, userId]);

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={styles.title}>
          {getQuickCopy(language).title}
        </Text>
        {recent && (
          <View style={styles.group}>
            <Text style={styles.heading}>{getRecentCopy(language).continueTopic}</Text>
            <Action
              label={recent.name}
              primary
              onPress={() =>
                router.push({
                  pathname: '/quick-practice/session',
                  params: { pairId: recent.language_pair_id, topicId: recent.id },
                })
              }
            />
          </View>
        )}
        {error ? (
          <View style={styles.group}>
            <Text accessibilityRole="alert" style={styles.error}>
              {t.errors.loadData}
            </Text>
            <Action
              label={t.test.tryAgain}
              onPress={() => {
                setError(false);
                setRevision((value) => value + 1);
              }}
            />
          </View>
        ) : !pairs ? (
          <ActivityIndicator accessibilityLabel={t.common.loading} color="#076cf6" />
        ) : pairs.length ? (
          <View style={styles.group}>
            <Text accessibilityRole="header" style={styles.heading}>
              {t.languagePairs.pageTitle}
            </Text>
            {pairs.map((pair) => (
              <Action
                key={pair.id}
                label={pair.name}
                onPress={() =>
                  router.push({
                    pathname: '/quick-practice/session',
                    params: { pairId: pair.id },
                  })
                }
              />
            ))}
          </View>
        ) : (
          <Text style={styles.heading}>{t.languagePairs.noPairs}</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f5f9ff' },
  content: { width: '100%', maxWidth: 640, alignSelf: 'center', padding: 18, gap: 16 },
  title: { color: '#152b46', fontSize: 24, fontWeight: '800' },
  heading: { color: '#152b46', fontSize: 17, fontWeight: '700' },
  group: { gap: 8 },
  error: { color: '#b42336', fontSize: 15 },
});
