import { getCatalogCopy } from '../src/shared/i18n/catalog';
import { CollectionSortPicker } from './src/features/CollectionSortPicker';
import { sortCollections } from '../src/shared/word-list/collection-sort';
import { useCollectionSort, useWordSort, useStatusFilter, usePartFilter, useListFields } from './src/lib/list-preferences';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Image, Keyboard, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CollectionRow } from './src/features/CollectionRow';
import { LanguagePairForm, type EditablePair as Pair } from './src/features/CreateLanguagePair';
import { resolveSpeechLocale } from '../src/shared/speech/pronunciation';
import { getLanguageName } from './src/i18n/language-names';
import { LearnedStatus } from './src/features/LearnedStatus';
import { WordFilters } from './src/features/WordFilters';
import { getWordListCopy } from '../src/shared/i18n/word-list-translations';
import { getPairTestCopy } from '../src/shared/i18n/pair-tests';
import { rememberRecentTopic } from './src/lib/recent-topic';
import { defaultListFields } from '../src/shared/preferences/word-field-model';
import { sortWordEntries } from '../src/shared/word-list/word-sort';
import { wordFormTranslations, type PartOfSpeechValue } from './src/i18n/word-form-translations';
import { WordDetails, type TopicWord as Word } from './src/features/WordDetails';
import { TopicForm } from './src/features/CreateTopic';
import { supabase } from './src/lib/supabase';
import { useSessionUser } from './src/lib/session';
import { useAppLanguage } from './src/i18n/language-context';
import { translations, type AppLanguage } from './src/i18n/translations';

const studyBottom = 24;
const blue = '#076cf6';
const ink = '#152b46';
const muted = '#64748b';
const bg = '#f5f9ff';
const line = '#e1e9f2';
type Topic = { id: string; name: string; color_key: number | null };
type Language = { id: string; code: string; name: string; native_name: string };
export type Screen = { kind: 'pairs' } | { kind: 'topics'; pair: Pair } | { kind: 'words'; pair: Pair; topic: Topic };
const color = ['#076cf6', '#8151d9', '#e65772', '#de9b22', '#149563', '#078fba', '#d66b36', '#6371d5'];

function Tile({ title, detail, tint, onPress }: { title: string; detail?: string; tint?: string; onPress: () => void }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.tile, { borderLeftColor: tint ?? blue, opacity: pressed ? 0.7 : 1 }]}>
    <View style={{ flex: 1, gap: 5 }}><Text style={styles.tileTitle}>{title}</Text>{detail ? <Text style={styles.sub}>{detail}</Text> : null}</View>
    <Text style={styles.chevron}>›</Text>
  </Pressable>;
}
type PairLanguage = { code: string; name: string };
type TopicPair = { source_language_custom: string | null; target_language_custom: string | null; language: PairLanguage | null; target: PairLanguage | null };

function TopicWordList({ topicId, pair, learnedIds, onStatusSaved, userId, words, search, locale, sourceLocale, onSaved, onDeleted }: { topicId: string; pair: TopicPair | null; learnedIds: Set<string>; onStatusSaved: (id: string, learned: boolean) => void; userId: string; words: Word[]; search: string; locale: AppLanguage; sourceLocale?: string; onSaved: (word: Word) => void; onDeleted: (id: string) => void }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const scope = userId + '.words.' + topicId;
  const [status, setStatus] = useStatusFilter(scope);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sort, setSort] = useWordSort(scope);
  const [part, setPart] = usePartFilter(scope);
  const [fields, saveListFields] = useListFields(scope);
  const activeCount = Number(status !== 'all') + Number(sort !== 'newest') + Number(part !== 'all');
  const selected = words.find((word) => word.id === selectedId);
  const t = translations[locale];
  const sourceName = pair?.source_language_custom || (pair?.language && getLanguageName(pair.language.code, locale, pair.language.name));
  const targetName = pair?.target_language_custom || (pair?.target && getLanguageName(pair.target.code, locale, pair.target.name));
  const query = search.trim().toLocaleLowerCase();
  const visibleWords = useMemo(() => {
    const matches = words.filter((word) => {
      if (part !== 'all' && word.part_of_speech !== part) return false;
      if (status !== 'all' && learnedIds.has(word.id) !== (status === 'learnedOnly')) return false;
      if (!query) return true;
      const details = Array.isArray(word.language_details)
        ? word.language_details.flatMap((detail) => [detail?.label, detail?.value])
        : [];
      return [
        word.source_text, word.target_text, word.meaning, word.transcription,
        word.context_text, word.encounter_source, word.part_of_speech,
        word.example_text, word.example_translation, ...details,
      ].filter(Boolean).join(' ').toLocaleLowerCase().includes(query);
    });
    return sortWordEntries(matches, sort);
  }, [words, query, status, learnedIds, part, sort]);

  return <>
    <View style={styles.filterToolbar}>
      <View style={styles.statusFilters}>
      {(['all', 'learningOnly', 'learnedOnly'] as const).map((option) => (
        <Pressable key={option} accessibilityRole="button" accessibilityState={{ selected: option === status }}
          onPress={() => setStatus(option)} style={[styles.statusOption, option === status && styles.statusSelected]}>
          <Text style={[styles.statusLabel, option === status && styles.statusSelectedLabel]}>{t.vocabulary[option]}</Text>
        </Pressable>
      ))}
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={getWordListCopy(locale).filters}
        accessibilityValue={{ text: String(activeCount) }} accessibilityState={{ expanded: filtersOpen }}
        onPress={() => { Keyboard.dismiss(); setFiltersOpen(!filtersOpen); }} style={[styles.filterButton, filtersOpen && styles.statusSelected]}>
        <View style={styles.sliderLine}><View style={[styles.sliderDot, { left: 3 }]} /></View>
        <View style={styles.sliderLine}><View style={[styles.sliderDot, { right: 3 }]} /></View>
        {activeCount > 0 && <View style={styles.filterBadge}><Text style={styles.filterBadgeText}>{activeCount}</Text></View>}
      </Pressable>
    </View>
    {filtersOpen && <WordFilters locale={locale} sort={sort} part={part} onSort={setSort} onPart={setPart}
      onReset={() => {
        setStatus('all');
        setSort('newest');
        setPart('all');
        saveListFields(defaultListFields);
      }}
      fields={fields} onFieldsChange={saveListFields} count={visibleWords.length} total={words.length} />}
    {visibleWords.length === 0 && <Text style={styles.empty}>{t.vocabulary.noResults}</Text>}
    {visibleWords.map((w) => <View key={w.id} style={[styles.word, learnedIds.has(w.id) && styles.learnedWord]}>
      <LearnedStatus wordId={w.id} name={w.source_text} userId={userId} locale={locale}
        learned={learnedIds.has(w.id)} onSaved={onStatusSaved} />
      <Pressable accessibilityRole="button" accessibilityHint={t.wordDetails.viewDetails}
        android_ripple={{ color: '#e7f1ff' }} style={styles.wordBody}
        onPress={() => { Keyboard.dismiss(); setSelectedId(w.id); }}>
        {!!sourceName && <Text style={styles.caption}>{sourceName}</Text>}
        <Text style={styles.wordHead}>{w.source_text}</Text>
        {fields.transcription && !!w.transcription && <View style={styles.phonetics}>
          <Text style={styles.sub}>{w.transcription}</Text>
          {sourceLocale?.startsWith('en') && (w.pronunciation_locale === 'en-GB' || w.pronunciation_locale === 'en-US') &&
            <Text style={styles.accent}>{w.pronunciation_locale === 'en-GB' ? 'UK' : 'US'}</Text>}
        </View>}
        <View style={styles.translationBlock}>
          {!!targetName && <Text style={styles.caption}>{targetName}</Text>}
          <Text style={styles.wordTranslation}>{w.target_text}</Text>
        </View>
        {fields.partOfSpeech && !!w.part_of_speech && <Text style={styles.caption}>{wordFormTranslations[locale].partOfSpeech[w.part_of_speech as PartOfSpeechValue] ?? w.part_of_speech}</Text>}
        {fields.meaning && !!w.meaning && <View style={styles.meaning}>
          <Text style={styles.caption}>{t.words.meaning}</Text>
          <Text style={styles.definition}>{w.meaning}</Text>
        </View>}
        {fields.examples && !!(w.example_text || w.example_translation) && <View style={styles.meaning}>
          <Text style={styles.caption}>{t.smartAdd.example}</Text>
          {!!w.example_text && <Text style={styles.definition}>{w.example_text}</Text>}
          {!!w.example_translation && <Text style={styles.sub}>{w.example_translation}</Text>}
        </View>}
        {fields.languageDetails && Array.isArray(w.language_details) && w.language_details.map((detail, index) =>
          detail && <Text style={styles.definition} key={index}>{detail.label}: {detail.value}</Text>)}
        {fields.encounterSource && !!w.encounter_source && <View style={styles.meaning}>
          <Text style={styles.caption}>{t.vocabulary.encounterSource}</Text>
          <Text style={styles.definition}>{w.encounter_source}</Text>
        </View>}
      </Pressable>
    </View>)}
    {selected && <WordDetails word={selected} locale={locale} sourceLocale={sourceLocale} onSaved={onSaved} onDeleted={(id) => { setSelectedId(null); onDeleted(id); }} close={() => setSelectedId(null)} />}
  </>;
}

export default function App({ screen }: { screen: Screen }) {
  const user = useSessionUser();
  const [collectionSort, setCollectionSort] = useCollectionSort((user?.id ?? '') + (screen.kind === 'pairs' ? '.pairs' : '.topics.' + screen.pair.id));
  const [pairRows, setPairs] = useState<(Pair & { created_at: string })[]>([]);
  const pairs = useMemo(() => sortCollections(pairRows, collectionSort), [pairRows, collectionSort]);
  const [editingPairId, setEditingPairId] = useState<string | null>(null);
  const [editingTopicId, setEditingTopicId] = useState<string | null>(null);
  const [topicRows, setTopics] = useState<(Topic & { created_at: string })[]>([]);
  const topics = useMemo(() => sortCollections(topicRows, collectionSort), [topicRows, collectionSort]);
  const [topicPair, setTopicPair] = useState<TopicPair | null>(null);
  const [sourceLocale, setSourceLocale] = useState<string>();
  const [learnedIds, setLearnedIds] = useState<Set<string>>(new Set());
  const [words, setWords] = useState<Word[]>([]);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [loading, setLoading] = useState(false);
  const userId = user?.id;
  const kind = screen.kind;
  const resourceId = screen.kind === 'words' ? screen.topic.id : screen.kind === 'topics' ? screen.pair.id : '';
  const activeTopicPair = screen.kind === 'words' ? screen.pair.id : null;
  const loadedKey = useRef<string | null>(null);
  const [pullRefreshing, setPullRefreshing] = useState(false);
  const [refreshing, setRefreshing] = useState(0);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [scrolling, setScrolling] = useState(false);
  const [actionsHeight, setActionsHeight] = useState(46);
  const [slide] = useState(() => new Animated.Value(0));
  const scrollTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  function trackScroll() {
    setScrolling(true);
    clearTimeout(scrollTimer.current);
    scrollTimer.current = setTimeout(() => setScrolling(false), 150);
  }
  useEffect(() => () => clearTimeout(scrollTimer.current), []);
  useFocusEffect(useCallback(() => {
    if (userId && activeTopicPair && resourceId) {
      void rememberRecentTopic(userId, activeTopicPair, resourceId).catch(() => {});
    }
  }, [userId, activeTopicPair, resourceId]));
  useEffect(() => {
    const motion = Animated.timing(slide, {
      toValue: scrolling ? actionsHeight + studyBottom + 12 : 0,
      duration: scrolling ? 150 : 200,
      useNativeDriver: true,
    });
    motion.start();
    return () => motion.stop();
  }, [scrolling, actionsHeight, slide]);
  const [keyboardVisible, setKeyboardVisible] = useState(() => Keyboard.isVisible());
  useEffect(() => {
    if (screen.kind !== 'words') return;
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () => setKeyboardVisible(true));
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setKeyboardVisible(false));
    return () => { show.remove(); hide.remove(); };
  }, [screen.kind]);
  const locale = useAppLanguage();
  const t = translations[locale];
  useFocusEffect(useCallback(() => {
    if (!userId) return;
    const key = [userId, kind, resourceId].join(':');
    let live = true;
    setLoading(loadedKey.current !== key);
    setError('');
    const fetch = async () => {
      if (kind === 'pairs') {
        const [pairResult, languageResult] = await Promise.all([
          supabase.from('language_pairs').select('id,name,source_language_id,target_language_id,source_language_custom,target_language_custom,color_key,created_at').eq('user_id', userId).order('created_at', { ascending: false }),
          supabase.from('languages').select('id,code,name,native_name'),
        ]);
        if (pairResult.error) throw pairResult.error;
        if (languageResult.error) throw languageResult.error;
        if (live) { setPairs(pairResult.data ?? []); setLanguages(languageResult.data ?? []); }
      } else if (kind === 'topics') {
        const result = await supabase.from('topics').select('id,name,color_key,created_at').eq('language_pair_id', resourceId).order('created_at');
        if (result.error) throw result.error;
        if (live) setTopics(result.data ?? []);
      } else {
        const [result, topic] = await Promise.all([
          supabase.from('word_entries').select('id,source_text,target_text,meaning,transcription,context_text,encounter_source,part_of_speech,example_text,example_translation,language_details,pronunciation_locale,created_at,study_progress(is_learned)').eq('study_progress.user_id', userId).eq('topic_id', resourceId).order('created_at', { ascending: false }),
          supabase.from('topics').select('pair:language_pairs(source_language_custom,target_language_custom,language:languages!source_language_id(code,name),target:languages!target_language_id(code,name))').eq('id', resourceId).single(),
        ]);
        if (result.error) throw result.error;
        if (topic.error) throw topic.error;
        if (live) {
          const pair = topic.data.pair as unknown as TopicPair;
          setTopicPair(pair);
          setSourceLocale(resolveSpeechLocale(pair.language?.code, pair.source_language_custom ?? pair.language?.name));
          const rows = result.data ?? [];
          setLearnedIds(new Set(rows.filter((row) => row.study_progress.some((p) => p.is_learned)).map((row) => row.id)));
          setWords(rows);

        }
      }
      if (live) loadedKey.current = key;
    };
    void fetch().catch((e: unknown) => { if (live) setError(e instanceof Error ? e.message : String(e)); }).finally(() => { if (live) { setLoading(false); setPullRefreshing(false); } });
    return () => { live = false; };
  }, [userId, kind, resourceId, refreshing]));
  const languageNames = useMemo(() => new Map(languages.map((l) => [l.id, getLanguageName(l.code, locale, l.native_name || l.name)])), [languages, locale]);
  if (!user) return null;
  const showStudyActions = screen.kind === 'words' && !keyboardVisible && words.length > 0;
  const pageTitle = screen.kind === 'pairs' ? t.languagePairs.pageTitle : screen.kind === 'topics' ? screen.pair.name : screen.topic.name;
  const list = screen.kind === 'pairs' ? pairs : screen.kind === 'topics' ? topics : words;
  const emptyText = screen.kind === 'pairs' ? t.languagePairs.noPairs : screen.kind === 'topics' ? t.topics.noTopics : t.words.noWords;
  return <SafeAreaView style={styles.safe} edges={screen.kind === 'pairs' ? ['top', 'left', 'right'] : ['left', 'right', 'bottom']}>
    {screen.kind === 'pairs' && <View style={styles.header}>
      <Image fadeDuration={0} source={require('./assets/logo.png')} style={styles.logo} resizeMode="contain" accessibilityLabel="MovaNua" />
    </View>}
    <View style={styles.content}>
      <Text style={styles.title}>{pageTitle}</Text>
      {screen.kind === 'pairs' ? <Text style={styles.sub}>{t.languagePairs.pageDescription}</Text> : null}
      {screen.kind === 'words' && (
          <TextInput
            style={styles.input}
            value={search}
            onChangeText={setSearch}
            placeholder={t.vocabulary.searchPlaceholder}
            accessibilityLabel={t.vocabulary.search}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
          />
      )}
      {error ? <View style={styles.errorBox}><Text accessibilityRole="alert" style={styles.error}>{error}</Text><Pressable accessibilityRole="button" onPress={() => setRefreshing((x) => x + 1)}><Text style={styles.backText}>↻ {t.common.open}</Text></Pressable></View> : null}
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={screen.kind !== 'words'} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets
        onScroll={showStudyActions ? trackScroll : undefined}
        scrollEventThrottle={32}
        contentContainerStyle={[styles.list, showStudyActions && { paddingBottom: actionsHeight + studyBottom + 16 }]} refreshControl={<RefreshControl refreshing={pullRefreshing} onRefresh={() => { setPullRefreshing(true); setRefreshing((x) => x + 1); }} tintColor={blue} />}>
        {screen.kind !== 'words' && <Pressable accessibilityRole="button" style={styles.secondary} onPress={() => router.push(screen.kind === 'topics' ? { pathname: '/dictionary', params: { pairId: screen.pair.id } } : '/dictionary')}><Text style={styles.secondaryText}>{screen.kind === 'topics' ? t.vocabulary.pairDictionary : t.vocabulary.dictionary}</Text></Pressable>}
        {screen.kind === 'pairs' && <Pressable accessibilityRole="button" style={styles.secondary} onPress={() => router.push('/catalog')}><Text style={styles.secondaryText}>{getCatalogCopy(locale).title}</Text></Pressable>}
        {screen.kind === 'pairs' && <LanguagePairForm key={user.id} userId={user.id} languages={languages} locale={locale} colors={color} onCreated={() => setRefreshing((value) => value + 1)} />}
        {screen.kind === 'topics' && <>
          <TopicForm key={screen.pair.id} pairId={screen.pair.id} locale={locale} colors={color} onCreated={() => setRefreshing((value) => value + 1)} />
          <Pressable accessibilityRole="button" style={styles.secondary}
            onPress={() => router.push({ pathname: '/pair/[pairId]/test', params: { pairId: screen.pair.id } })}>
            <Text style={styles.secondaryText}>{getPairTestCopy(locale).title}</Text>
          </Pressable>
        </>}
        {screen.kind !== 'words' && !loading && list.length > 0 && <CollectionSortPicker locale={locale} value={collectionSort} onChange={setCollectionSort} />}
        {loading ? <ActivityIndicator color={blue} style={styles.loading} /> : list.length === 0 ? <Text style={styles.empty}>{emptyText}</Text> : screen.kind === 'pairs' ? pairs.map(p => (
          editingPairId === p.id ? <LanguagePairForm key={p.id} userId={user.id} languages={languages} locale={locale} colors={color} pair={p}
            onCancel={() => setEditingPairId(null)} onUpdated={updated => {
              setPairs(rows => rows.map(row => row.id === updated.id ? { ...row, ...updated } : row));
              setEditingPairId(null);
              setRefreshing(value => value + 1);
            }} /> : <CollectionRow key={p.id} kind="pair" id={p.id} parentId={user.id} name={p.name} locale={locale}
              onEdit={() => setEditingPairId(p.id)} onDeleted={() => {
                setPairs(rows => rows.filter(row => row.id !== p.id));
                setRefreshing(value => value + 1);
              }}>
              <Tile title={p.name} detail={`${p.source_language_custom ?? languageNames.get(p.source_language_id ?? '') ?? '—'} → ${p.target_language_custom ?? languageNames.get(p.target_language_id ?? '') ?? '—'}`} tint={color[(p.color_key ?? 0) % color.length]} onPress={() => router.push({ pathname: '/pair/[pairId]', params: { pairId: p.id, pairName: p.name, pairColor: String(p.color_key ?? 0) } })} />
            </CollectionRow>
        )) : screen.kind === 'topics' ? topics.map((topic) => (
          editingTopicId === topic.id ? <TopicForm key={topic.id} pairId={screen.pair.id} locale={locale} colors={color} topic={topic}
            onCancel={() => setEditingTopicId(null)} onUpdated={(updated) => {
              setTopics(rows => rows.map(row => row.id === updated.id ? { ...row, ...updated } : row));
              setEditingTopicId(null);
              setRefreshing(value => value + 1);
            }} /> : <CollectionRow key={topic.id} kind="topic" id={topic.id} parentId={screen.pair.id} name={topic.name} locale={locale}
            onEdit={() => setEditingTopicId(topic.id)} onDeleted={() => {
              setTopics(rows => rows.filter(row => row.id !== topic.id));
              setRefreshing(value => value + 1);
            }}>
              <Tile title={topic.name} tint={color[(topic.color_key ?? screen.pair.color_key ?? 0) % color.length]}
                onPress={() => router.push({ pathname: '/pair/[pairId]/topic/[topicId]', params: { pairId: screen.pair.id, pairName: screen.pair.name, pairColor: String(screen.pair.color_key ?? 0), topicId: topic.id, topicName: topic.name } })} />
            </CollectionRow>
        )) : <TopicWordList topicId={screen.topic.id} pair={topicPair} learnedIds={learnedIds} onStatusSaved={(id, learned) => {
          setLearnedIds((previous) => {
            const next = new Set(previous);
            if (learned) next.add(id); else next.delete(id);
            return next;
          });
          setRefreshing((value) => value + 1);
        }} userId={user.id} key={screen.topic.id} words={words} search={search} locale={locale} sourceLocale={sourceLocale} onDeleted={(id) => {
          setWords((items) => items.filter((item) => item.id !== id));
          setRefreshing((value) => value + 1);
        }} onSaved={(updated) => setWords((items) => items.map((item) => item.id === updated.id ? updated : item))} />}
      </ScrollView>
      {screen.kind === 'words' && showStudyActions && (
        <Animated.View
          pointerEvents={scrolling ? 'none' : 'box-none'}
          accessibilityElementsHidden={scrolling}
          importantForAccessibility={scrolling ? 'no-hide-descendants' : 'auto'}
          onLayout={(event) => setActionsHeight(event.nativeEvent.layout.height)}
          style={[styles.studyBar, { transform: [{ translateY: slide }] }]}
        >
          <Pressable accessibilityRole="button" style={({ pressed }) => [styles.studyAction, styles.cardsAction, pressed && styles.studyPressed]}
            onPress={() => router.push({ pathname: '/pair/[pairId]/topic/[topicId]/cards', params: { pairId: screen.pair.id, topicId: screen.topic.id } })}>
            <Text style={styles.studyLabel}>{t.study.studyCards}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" style={({ pressed }) => [styles.studyAction, styles.testAction, pressed && styles.studyPressed]}
            onPress={() => router.push({ pathname: '/pair/[pairId]/topic/[topicId]/test', params: { pairId: screen.pair.id, topicId: screen.topic.id } })}>
            <Text style={styles.studyLabel}>{t.study.takeTest}</Text>
          </Pressable>
        </Animated.View>
      )}
    </View>
  </SafeAreaView>;
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: bg },
  header: { minHeight: 58, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: line, paddingHorizontal: 18, flexDirection: 'row', gap: 12, alignItems: 'center' },
  logo: { width: 138, height: 38 },
  scroll: { flex: 1 },
  studyBar: { position: 'absolute', bottom: studyBottom, left: 18, right: 18, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
  studyAction: { flexShrink: 1, minHeight: 46, paddingHorizontal: 16, justifyContent: 'center', borderRadius: 24, elevation: 4, shadowColor: ink, shadowOpacity: 0.15, shadowRadius: 5, shadowOffset: { width: 0, height: 2 } },
  cardsAction: { backgroundColor: '#1063cc' },
  testAction: { backgroundColor: '#087752' },
  studyPressed: { transform: [{ scale: 0.96 }], opacity: 0.9 },
  studyLabel: { color: '#fff', textAlign: 'center', fontWeight: '700' },
  content: { flex: 1, overflow: 'hidden', paddingHorizontal: 18, paddingTop: 18 },
  title: { fontSize: 24, fontWeight: '800', color: ink, marginBottom: 7 },
  sub: { fontSize: 14, color: muted, lineHeight: 21 },
  input: { borderWidth: 1, borderColor: line, backgroundColor: '#fff', color: ink, borderRadius: 12, minHeight: 48, paddingHorizontal: 13, fontSize: 16 },
  secondary: { borderWidth: 1, borderColor: '#c5dfff', backgroundColor: '#fff', minHeight: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  secondaryText: { color: blue, fontWeight: '700', fontSize: 15 },
  backText: { color: blue, fontWeight: '600', fontSize: 14 },
  error: { color: '#b42336', fontSize: 14, lineHeight: 20 }, errorBox: { backgroundColor: '#fff0f2', borderRadius: 12, padding: 14, gap: 8, marginTop: 12 },
  list: { paddingTop: 16, paddingBottom: 24, gap: 10 }, loading: { marginTop: 24 }, empty: { backgroundColor: '#fff', borderRadius: 16, padding: 22, color: muted },
  tile: { minHeight: 82, padding: 16, backgroundColor: '#fff', borderRadius: 16, borderLeftWidth: 4, flexDirection: 'row', alignItems: 'center', gap: 10 },
  tileTitle: { color: ink, fontWeight: '700', fontSize: 16 }, chevron: { fontSize: 27, color: muted, paddingHorizontal: 4 },
  wordBody: { gap: 5 },
  word: { backgroundColor: '#fff', borderRadius: 16, borderWidth: 1, borderColor: '#c9d1d4', paddingHorizontal: 16, paddingBottom: 16, paddingTop: 4 },
  learnedWord: { borderColor: '#86cfaa' },
  filterToolbar: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  statusFilters: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  filterButton: { width: 48, height: 44, borderRadius: 16, borderWidth: 1, borderColor: line, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', gap: 6 },
  sliderLine: { width: 20, height: 2, backgroundColor: '#095cb9', borderRadius: 1 },
  sliderDot: { position: 'absolute', top: -2, width: 6, height: 6, borderRadius: 3, backgroundColor: '#095cb9' },
  filterBadge: { position: 'absolute', right: -2, top: -3, minWidth: 17, minHeight: 17, borderRadius: 10, backgroundColor: '#095cb9', alignItems: 'center', justifyContent: 'center' },
  filterBadgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  statusOption: { minHeight: 44, maxWidth: '100%', justifyContent: 'center', paddingHorizontal: 14, borderRadius: 22, backgroundColor: '#fff', borderColor: line, borderWidth: 1 },
  statusSelected: { backgroundColor: '#e7f1ff', borderColor: blue },
  statusLabel: { color: ink, fontWeight: '700' },
  statusSelectedLabel: { color: '#095cb9', fontWeight: '700' },
  caption: { color: '#58656b', fontSize: 12 },
  wordHead: { color: '#087752', fontWeight: '700', fontSize: 20 },
  wordTranslation: { color: ink, fontSize: 17, fontWeight: '600' },
  phonetics: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  accent: { color: '#145cba', backgroundColor: '#e8f2ff', borderRadius: 10, paddingHorizontal: 7, paddingVertical: 2, fontSize: 11, fontWeight: '700' },
  translationBlock: { marginTop: 5, gap: 3 },
  meaning: { borderTopWidth: StyleSheet.hairlineWidth, borderColor: '#bfcaca', paddingTop: 8, marginTop: 5, gap: 3 },
  definition: { fontSize: 15, color: ink },
});
