import { useIsFocused } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { getTreeCopy } from '../../../src/shared/i18n/knowledge-tree';
import { getLearningDictionaryKey } from '../../../src/shared/knowledge-tree/dictionary-key';
import { loadTreeData } from '../../../src/shared/knowledge-tree/load';
import { stageIndex, stages, type Leaf } from '../../../src/shared/knowledge-tree/model';
import { KnowledgeTree } from '../features/KnowledgeTree';
import { Action } from '../features/choice-test/TestControls';
import { TestKeyboardLayout } from '../features/choice-test/TestKeyboardLayout';
import { useAppLanguage } from '../i18n/language-context';
import { translations } from '../i18n/translations';
import { useSessionUser } from '../lib/session';
import { supabase } from '../lib/supabase';

type Pair = Parameters<typeof loadTreeData>[1][number] &
  Parameters<typeof getLearningDictionaryKey>[0] & {
    language: { name: string } | null;
  };

export default function KnowledgeTreeRoute() {
  const user = useSessionUser();
  const focused = useIsFocused();
  const locale = useAppLanguage();
  const copy = getTreeCopy(locale);
  const t = translations[locale];
  const userId = user?.id;
  const [pairs, setPairs] = useState<Pair[]>();
  const [tree, setTree] = useState<{
    key: string;
    data: Awaited<ReturnType<typeof loadTreeData>>;
  }>();
  const [language, setLanguage] = useState('');
  const [topic, setTopic] = useState('');
  const [picker, setPicker] = useState<'language' | 'topic'>();
  const [query, setQuery] = useState('');
  const [touchingTree, setTouchingTree] = useState(false);
  const [selected, setSelected] = useState<string>();
  const [revision, setRevision] = useState(0);
  const [pairError, setPairError] = useState(false);
  const [treeError, setTreeError] = useState(false);

  useEffect(() => {
    if (!userId || !focused) return;
    const controller = new AbortController();
    void (async () => {
      try {
        const { data, error } = await supabase
          .from('language_pairs')
          .select(
            'id,name,color_key,source_language_id,source_language_custom,language:languages!source_language_id(name)',
          )
          .eq('user_id', userId)
          .order('created_at')
          .abortSignal(controller.signal);
        if (error) throw error;
        if (!controller.signal.aborted) {
          setPairError(false);
          setPairs((data ?? []) as unknown as Pair[]);
        }
      } catch {
        if (!controller.signal.aborted) setPairError(true);
      }
    })();
    return () => controller.abort();
  }, [focused, userId, revision]);

  const groups = useMemo(() => {
    const grouped = new Map<string, Pair[]>();
    for (const pair of pairs ?? []) {
      const key = getLearningDictionaryKey(pair);
      const group = grouped.get(key);
      if (group) group.push(pair);
      else grouped.set(key, [pair]);
    }
    return grouped;
  }, [pairs]);
  const key = groups.has(language) ? language : (groups.keys().next().value ?? '');
  const group = groups.get(key);
  useEffect(() => {
    if (!focused || !group) return;
    const controller = new AbortController();
    void loadTreeData(supabase, group, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setTreeError(false);
          setTree({ key, data });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setTreeError(true);
      });
    return () => controller.abort();
  }, [focused, group, key, revision]);

  const data = tree?.key === key ? tree.data : undefined;
  const count = data?.leaves.length ?? 0;
  const stage = stageIndex(count);
  const next = stages[stage + 1];
  const visible = useMemo(() => {
    const search = query.trim().toLocaleLowerCase();
    return (data?.leaves ?? []).filter(
      (leaf) =>
        (!topic || leaf.topics.some((item) => item.id === topic)) &&
        [leaf.word, leaf.meaning, ...leaf.entries.map((entry) => entry.target_text)].some((value) =>
          value.toLocaleLowerCase().includes(search),
        ),
    );
  }, [data, query, topic]);
  const active = visible.find((leaf) => leaf.key === selected);
  const pairName = (pair: Pair) => pair.language?.name ?? pair.source_language_custom ?? pair.name;
  const choices =
    picker === 'language'
      ? [...groups].map(([id, items]) => ({ id, name: pairName(items[0]) }))
      : [{ id: '', name: copy.all }, ...(data?.topics ?? [])];
  function choose(id: string) {
    if (picker === 'language') {
      setLanguage(id);
      setTopic('');
      setQuery('');
    } else setTopic(id);
    setSelected(undefined);
    setPicker(undefined);
  }

  return (
    <TestKeyboardLayout>
      {picker ? (
        <FlatList
          style={styles.page}
          contentContainerStyle={styles.content}
          data={choices}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={
            <Action label={t.common.cancel} onPress={() => setPicker(undefined)} />
          }
          renderItem={({ item }) => <Action label={item.name} onPress={() => choose(item.id)} />}
        />
      ) : (
        <FlatList<Leaf>
          scrollEnabled={!touchingTree}
          style={styles.page}
          contentContainerStyle={styles.content}
          data={visible}
          keyExtractor={(leaf) => leaf.key}
          keyboardShouldPersistTaps="handled"
          onRefresh={() => setRevision((value) => value + 1)}
          refreshing={!!group && !data && !treeError}
          ListHeaderComponent={
            <View style={styles.header}>
              <Text accessibilityRole="header" style={styles.title}>
                {copy.title}
              </Text>
              {(pairError || treeError) && (
                <>
                  <Text accessibilityRole="alert" style={styles.subtitle}>
                    {t.errors.loadData}
                  </Text>
                  <Action
                    label={t.test.tryAgain}
                    onPress={() => setRevision((value) => value + 1)}
                  />
                </>
              )}
              {!pairs && !pairError && <ActivityIndicator accessibilityLabel={t.common.loading} />}
              {pairs?.length === 0 && (
                <Text style={styles.subtitle}>{t.languagePairs.noPairs}</Text>
              )}
              {group && <Action label={pairName(group[0])} onPress={() => setPicker('language')} />}
              {data && (
                <>
                  <View style={styles.progress}>
                    <Text style={styles.stage}>{copy.stages[stage]}</Text>
                    <Text style={styles.subtitle}>
                      {count} {copy.words}
                      {next ? ' · ' + count + ' / ' + next : ''}
                    </Text>
                  </View>
                  <KnowledgeTree
                    key={key}
                    leaves={visible}
                    selected={selected}
                    onGesture={setTouchingTree}
                    copy={{ ...copy, cancel: t.common.cancel }}
                    onSelect={(leaf) => setSelected(leaf.key)}
                  />
                  {active && (
                    <View style={styles.card} accessibilityLiveRegion="polite">
                      <Text style={styles.word}>
                        {active.word}
                        {active.learned ? ' ✓' : ''}
                      </Text>
                      {[...new Set(active.entries.map((entry) => entry.target_text))].map(
                        (value) => (
                          <Text style={styles.subtitle} key={value}>
                            {value}
                          </Text>
                        ),
                      )}
                      {!!active.meaning && <Text style={styles.subtitle}>{active.meaning}</Text>}
                      {active.topics.map((item) => (
                        <View style={styles.row} key={item.id}>
                          <View style={[styles.dot, { backgroundColor: item.color }]} />
                          <Text style={styles.subtitle}>{item.name}</Text>
                        </View>
                      ))}
                      <Action label={t.common.cancel} onPress={() => setSelected(undefined)} />
                    </View>
                  )}
                  {!count && <Text style={styles.subtitle}>{copy.empty}</Text>}
                  {!!count && (
                    <>
                      <Action
                        label={data.topics.find((item) => item.id === topic)?.name ?? copy.all}
                        onPress={() => setPicker('topic')}
                      />
                      <TextInput
                        style={styles.input}
                        value={query}
                        onChangeText={setQuery}
                        accessibilityLabel={copy.search}
                        placeholder={copy.search}
                        placeholderTextColor="#536982"
                      />
                      <Text style={styles.subtitle}>
                        {visible.length} / {count} · {copy.words}
                      </Text>
                    </>
                  )}
                </>
              )}
            </View>
          }
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: active?.key === item.key }}
              onPress={() => setSelected(active?.key === item.key ? undefined : item.key)}
              style={styles.card}
            >
              <View style={styles.row}>
                <View style={[styles.dot, { backgroundColor: item.topics[0].color }]} />
                <Text style={styles.word}>
                  {item.word}
                  {item.learned ? ' ✓' : ''}
                </Text>
              </View>
              <Text style={styles.subtitle}>
                {[...new Set(item.entries.map((entry) => entry.target_text))].join(' · ')}
              </Text>
              {active?.key === item.key && (
                <>
                  {!!item.meaning && <Text style={styles.subtitle}>{item.meaning}</Text>}
                  {item.topics.map((item) => (
                    <Text key={item.id} style={styles.subtitle}>
                      {item.name}
                    </Text>
                  ))}
                </>
              )}
            </Pressable>
          )}
        />
      )}
    </TestKeyboardLayout>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, width: '100%', maxWidth: 640, alignSelf: 'center' },
  content: { padding: 18, gap: 10 },
  header: { gap: 12 },
  title: { color: '#152b46', fontSize: 26, fontWeight: '800' },
  progress: { gap: 4 },
  stage: { fontSize: 17, color: '#23624a', fontWeight: '700' },
  subtitle: { color: '#536982', fontSize: 14, flexShrink: 1 },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: '#d3e1ef',
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: '#fff',
    color: '#152b46',
  },
  card: { padding: 12, backgroundColor: '#fff', borderRadius: 14, gap: 5 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 9, height: 9, borderRadius: 5 },
  word: { fontSize: 16, fontWeight: '700', color: '#152b46', flexShrink: 1 },
});
