import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { translations, type AppLanguage } from '../i18n/translations';
import { supabase } from '../lib/supabase';
import { Action, Choice } from './choice-test/TestControls';

export type WordDestination = { pairId: string; topicId: string };
type NamedRow = { id: string; name: string };

export function AddWordDestination({
  userId,
  language,
  initialPairId,
  onSelect,
}: {
  userId: string;
  language: AppLanguage;
  initialPairId?: string;
  onSelect: (destination: WordDestination) => void;
}) {
  const t = translations[language];
  const [pairs, setPairs] = useState<NamedRow[] | null>(null);
  const [selectedId, setSelectedId] = useState(initialPairId);
  const [topics, setTopics] = useState<{ pairId: string; rows: NamedRow[] } | null>(null);
  const [pairsFailed, setPairsFailed] = useState(false);
  const [failedPair, setFailedPair] = useState<string | null>(null);
  const [tryAgain, setTryAgain] = useState(0);
  const pair = pairs?.find((row) => row.id === selectedId) ?? pairs?.[0];
  const pairId = pair?.id;

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const { data, error } = await supabase
          .from('language_pairs')
          .select('id,name')
          .eq('user_id', userId)
          .order('name');
        if (error) throw error;
        if (active) {
          setPairs(data);
          setPairsFailed(false);
        }
      } catch {
        if (active) setPairsFailed(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [userId, tryAgain]);

  useEffect(() => {
    if (!pairId) return;
    let active = true;
    void (async () => {
      try {
        const { data, error } = await supabase
          .from('topics')
          .select('id,name')
          .eq('language_pair_id', pairId)
          .order('name');
        if (error) throw error;
        if (active) {
          setTopics({ pairId, rows: data });
          setFailedPair(null);
        }
      } catch {
        if (active) setFailedPair(pairId);
      }
    })();
    return () => {
      active = false;
    };
  }, [pairId, tryAgain]);

  const currentTopics = topics?.pairId === pairId ? topics?.rows : null;
  const busy = <ActivityIndicator color="#076cf6" accessibilityLabel={t.common.loading} />;

  if (pairsFailed || (pairId && failedPair === pairId))
    return (
      <View style={styles.group}>
        <Text accessibilityRole="alert" style={styles.error}>
          {t.errors.loadData}
        </Text>
        <Action
          label={t.test.tryAgain}
          onPress={() => {
            setPairsFailed(false);
            setFailedPair(null);
            setTryAgain((value) => value + 1);
          }}
        />
      </View>
    );
  if (!pairs) return busy;
  if (!pair)
    return (
      <View style={styles.group}>
        <Text style={styles.note}>{t.languagePairs.noPairs}</Text>
        <Action label={t.languagePairs.addPairButton} onPress={() => router.navigate('/')} />
      </View>
    );

  return (
    <View style={styles.group}>
      {pairs.length > 1 && (
        <View accessibilityRole="radiogroup" style={styles.group}>
          <Text style={styles.heading}>{t.languagePairs.pageTitle}</Text>
          {pairs.map((row) => (
            <Choice
              key={row.id}
              label={row.name}
              selected={row.id === pairId}
              onPress={() => setSelectedId(row.id)}
            />
          ))}
        </View>
      )}
      <Text accessibilityRole="header" style={styles.heading}>
        {t.topics.title}
        {pairs.length === 1 ? ` · ${pair.name}` : ''}
      </Text>
      {!currentTopics ? (
        busy
      ) : currentTopics.length ? (
        currentTopics.map((topic) => (
          <Action
            key={topic.id}
            label={topic.name}
            onPress={() => onSelect({ pairId: pair.id, topicId: topic.id })}
          />
        ))
      ) : (
        <>
          <Text style={styles.note}>{t.topics.noTopics}</Text>
          <Action
            label={t.topics.createTitle}
            onPress={() =>
              router.replace({
                pathname: '/pair/[pairId]',
                params: { pairId: pair.id, pairName: pair.name },
              })
            }
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 8 },
  heading: { color: '#152b46', fontSize: 16, fontWeight: '700' },
  note: { color: '#52657b', fontSize: 14 },
  error: { color: '#b42336', fontSize: 14 },
});
