import { useCallback, useEffect, useRef, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { cardControlsTranslations } from '../../i18n/card-controls-translations';
import type { User } from '@supabase/supabase-js';
import { ActivityIndicator, Animated, PanResponder, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppLanguage } from '../../i18n/language-context';
import { translations } from '../../i18n/translations';
import { defaultCardControls, readCardControls, type CardControls } from '../../lib/card-controls';
import { saveCardReview, type StudyDirection } from '../../lib/study';
import { supabase } from '../../lib/supabase';

type Word = { id: string; source_text: string; target_text: string; transcription: string | null; meaning: string | null };
type Pair = { id: string; name: string; source_language_id: string | null; target_language_id: string | null; source_language_custom: string | null; target_language_custom: string | null };
type Topic = { id: string; name: string };
const blue = '#076cf6';
const ink = '#152b46';
const muted = '#64748b';

export default function CardsScreen({ pairId, topicId }: { pairId: string; topicId: string }) {
  const [user, setUser] = useState<User | null>(null);
  const [pair, setPair] = useState<Pair | null>(null);
  const [topic, setTopic] = useState<Topic | null>(null);
  const [sourceLanguage, setSourceLanguage] = useState('');
  const [targetLanguage, setTargetLanguage] = useState('');
  const [allWords, setAllWords] = useState<Word[]>([]);
  const [seed, setSeed] = useState<Word[]>([]);
  const [queue, setQueue] = useState<Word[]>([]);
  const [direction, setDirection] = useState<StudyDirection>('recognition');
  const [flipped, setFlipped] = useState(false);
  const [pendingSaves, setPendingSaves] = useState(0);
  const saves = useRef<Promise<void>>(Promise.resolve());
  const versions = useRef(new Map<string, number>());
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);
  const [error, setError] = useState('');
  const [cardControls, setCardControls] = useState<CardControls>(defaultCardControls);
  const [swiping, setSwiping] = useState(false);
  const { width } = useWindowDimensions();
  const [drag] = useState(() => new Animated.Value(0));
  const gesture = useRef({ flipped: false, busy: false, locked: false, review: async (_remembered: boolean) => {} });
  const viewport = useRef(width);
  const language = useAppLanguage();
  const t = translations[language];
  const swipesEnabled = cardControls === 'swipes-and-buttons';
  useFocusEffect(useCallback(() => {
    let active = true;
    void readCardControls().then(value => { if (active) setCardControls(value); }).catch(() => {});
    return () => { active = false; };
  }, []));

  useEffect(() => {
    let live = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const { data: { user: currentUser }, error: authError } = await supabase.auth.getUser();
        if (authError) throw authError;
        if (!currentUser) { router.replace('/'); return; }
        const [pairResult, topicResult, wordsResult, languagesResult] = await Promise.all([
          supabase.from('language_pairs').select('id,name,source_language_id,target_language_id,source_language_custom,target_language_custom').eq('id', pairId).eq('user_id', currentUser.id).single(),
          supabase.from('topics').select('id,name').eq('id', topicId).eq('language_pair_id', pairId).single(),
          supabase.from('word_entries').select('id,source_text,target_text,transcription,meaning').eq('topic_id', topicId).order('created_at'),
          supabase.from('languages').select('id,name,native_name'),
        ]);
        if (pairResult.error) throw pairResult.error;
        if (topicResult.error) throw topicResult.error;
        if (wordsResult.error) throw wordsResult.error;
        if (languagesResult.error) throw languagesResult.error;
        const words: Word[] = wordsResult.data ?? [];
        let learnedIds = new Set<string>();
        if (words.length) {
          const { data, error: progressError } = await supabase.from('study_progress')
            .select('word_entry_id')
            .eq('user_id', currentUser.id).eq('is_learned', true)
            .in('word_entry_id', words.map((word) => word.id));
          if (progressError) throw progressError;
          learnedIds = new Set((data ?? []).map((row) => row.word_entry_id));
        }
        const languageNames = new Map((languagesResult.data ?? []).map((item) => [item.id, item.native_name || item.name]));
        if (live) {
          setUser(currentUser);
          setPair(pairResult.data);
          setTopic(topicResult.data);
          setSourceLanguage(pairResult.data.source_language_custom || languageNames.get(pairResult.data.source_language_id ?? '') || '');
          setTargetLanguage(pairResult.data.target_language_custom || languageNames.get(pairResult.data.target_language_id ?? '') || '');
          setAllWords(words);
          const active = words.filter((word) => !learnedIds.has(word.id));
          setSeed(active);
          setQueue(active);
          setFlipped(false);
        }
      } catch (e: unknown) {
        if (live) setError(e instanceof Error ? e.message : String(e));
      } finally { if (live) setLoading(false); }
    }
    void load();
    return () => { live = false; };
  }, [pairId, topicId, retry]);

  async function review(remembered: boolean) {
    const current = queue[0];
    if (!current || !user || !flipped || !gesture.current.flipped) return;
    // Update the deck immediately; network persistence must not hold the card offscreen.
    gesture.current.flipped = false;
    setError('');
    setQueue((previous) => remembered ? previous.slice(1)
      : previous.length > 1 ? [...previous.slice(1), previous[0]] : previous);
    setFlipped(false);
    setPendingSaves((count) => count + 1);
    const version = (versions.current.get(current.id) ?? 0) + 1;
    versions.current.set(current.id, version);
    // Serialize read/modify/write operations to preserve counts for repeated words.
    saves.current = saves.current.then(async () => {
      try {
        await saveCardReview(user.id, current.id, direction, remembered);
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : String(e));
        if (versions.current.get(current.id) === version) {
          setQueue((previous) => previous.some((word) => word.id === current.id)
            ? previous : [...previous, current]);
        }
      } finally { setPendingSaves((count) => count - 1); }
    });
  }

  useEffect(() => {
    gesture.current.flipped = flipped;
    gesture.current.busy = swiping;
    gesture.current.review = review;
    viewport.current = width;
  });

  // Gesture callbacks read these refs after render, when a touch begins.
  // eslint-disable-next-line react-hooks/refs
  const [panResponder] = useState(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, movement) => gesture.current.flipped && !gesture.current.busy && !gesture.current.locked
      && Math.abs(movement.dx) > 12 && Math.abs(movement.dx) > Math.abs(movement.dy) * 1.3,
    onPanResponderMove: (_, movement) => drag.setValue(movement.dx),
    onPanResponderRelease: (_, movement) => {
      const threshold = Math.min(100, viewport.current * 0.23);
      if (Math.abs(movement.dx) < threshold) {
        Animated.spring(drag, { toValue: 0, useNativeDriver: true }).start();
        return;
      }
      // Right: still learning. Left: remembered.
      const remembered = movement.dx < 0;
      gesture.current.locked = true;
      setSwiping(true);
      Animated.timing(drag, { toValue: remembered ? -viewport.current : viewport.current, duration: 180, useNativeDriver: true })
        .start(({ finished }) => {
          if (!finished) {
            drag.setValue(0);
            gesture.current.locked = false;
            setSwiping(false);
            return;
          }
          void gesture.current.review(remembered).finally(() => {
            drag.setValue(0);
            gesture.current.locked = false;
            setSwiping(false);
          });
        });
    },
    onPanResponderTerminate: () => Animated.spring(drag, { toValue: 0, useNativeDriver: true }).start(),
  }));

  useEffect(() => () => drag.stopAnimation(), [drag]);

  function restart(words: Word[]) {
    setSeed(words);
    setQueue(words);
    setFlipped(false);
    setError('');
  }

  const current = queue[0];
  const frontText = direction === 'recognition' ? current?.source_text : current?.target_text;
  const backText = direction === 'recognition' ? current?.target_text : current?.source_text;
  const frontLanguage = direction === 'recognition' ? sourceLanguage : targetLanguage;
  const backLanguage = direction === 'recognition' ? targetLanguage : sourceLanguage;
  return <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.safe}>
    <View style={styles.body}>
      <View style={styles.heading}>
        <Text style={styles.title}>{t.cards.title}</Text>
        <Text style={[styles.muted, styles.topicName]} numberOfLines={1}>{topic?.name ?? ''}</Text>
        <Pressable accessibilityRole="button" style={styles.settingsButton} onPress={() => router.push('/settings')}>
          <Text style={styles.outlineText}>{cardControlsTranslations[language].settings}</Text>
        </Pressable>
      </View>
      {loading ? <View style={styles.center}><ActivityIndicator color={blue} size="large" /></View>
        : error && !pair ? <View style={styles.center}><Text style={styles.error}>{error}</Text><Pressable accessibilityRole="button" onPress={() => setRetry((value) => value + 1)} style={styles.outline}><Text style={styles.outlineText}>↻ {t.common.open}</Text></Pressable></View>
          : allWords.length === 0 ? <View style={styles.center}><Text style={styles.title}>{t.cards.noCards}</Text><Text style={styles.muted}>{t.cards.noCardsDescription}</Text></View>
            : queue.length === 0 && pendingSaves > 0 ? <View style={styles.center}><ActivityIndicator size="large" color={blue} /></View>
            : queue.length === 0 ? <View style={styles.center}>
              <Text style={styles.title}>{seed.length === 0 ? t.cards.allLearned : t.cards.sessionComplete}</Text>
              <Text style={styles.muted}>{seed.length === 0 ? t.cards.allLearnedDescription : t.cards.sessionCompleteDescription}</Text>
              <Pressable accessibilityRole="button" onPress={() => restart(seed.length === 0 ? allWords : seed)} style={styles.primary}><Text style={styles.primaryText}>{seed.length === 0 ? t.cards.studyAllWords : t.cards.restartSession}</Text></Pressable>
            </View> : <>
              <View style={styles.progress}><Text style={styles.muted}>{t.cards.remembered}: {seed.length - queue.length} / {seed.length}</Text><Text style={styles.muted}>{t.cards.remaining}: {queue.length}</Text></View>
              <View style={styles.track}><View style={[styles.fill, { width: `${seed.length ? (seed.length - queue.length) / seed.length * 100 : 0}%` }]} /></View>
              <View style={styles.directions}>
                <Pressable accessibilityRole="button" disabled={swiping} accessibilityState={{ selected: direction === 'recognition' }} onPress={() => { setDirection('recognition'); setFlipped(false); }} style={[styles.choice, direction === 'recognition' && styles.choiceActive]}><Text numberOfLines={2} style={[styles.choiceText, direction === 'recognition' && styles.choiceTextActive]}>{sourceLanguage || t.languagePairs.language1} → {targetLanguage || t.languagePairs.language2}</Text></Pressable>
                <Pressable accessibilityRole="button" disabled={swiping} accessibilityState={{ selected: direction === 'recall' }} onPress={() => { setDirection('recall'); setFlipped(false); }} style={[styles.choice, direction === 'recall' && styles.choiceActive]}><Text numberOfLines={2} style={[styles.choiceText, direction === 'recall' && styles.choiceTextActive]}>{targetLanguage || t.languagePairs.language2} → {sourceLanguage || t.languagePairs.language1}</Text></Pressable>
              </View>
              <View style={styles.cardArea}>
                {swipesEnabled && (
                  <View pointerEvents="none" style={styles.swipeLabels}>
                    <Text style={styles.swipeLearned}>← ✓ {t.cards.rememberedButton}</Text>
                    <Text style={styles.swipeAgain}>✕ {t.cards.stillLearning} →</Text>
                  </View>
                )}
                <Animated.View {...(swipesEnabled ? panResponder.panHandlers : {})} style={[styles.cardMotion, {
                  transform: [
                    { translateX: drag },
                    { rotate: drag.interpolate({ inputRange: [-width, 0, width], outputRange: ['-8deg', '0deg', '8deg'], extrapolate: 'clamp' }) },
                  ],
                }]}>
              <Pressable accessibilityRole="button" accessibilityLabel={flipped ? t.cards.flipBack : t.cards.reveal} disabled={swiping} onPress={() => setFlipped((value) => !value)} style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }]}>
                <Text style={styles.cardLabel}>{flipped ? backLanguage : frontLanguage}</Text>
                <Text style={styles.cardText} numberOfLines={3} adjustsFontSizeToFit>{flipped ? backText : frontText}</Text>
                {flipped && direction === 'recall' && current.transcription ? <Text style={styles.detail} numberOfLines={1}>{current.transcription}</Text> : null}
                {flipped && current.meaning ? <Text style={styles.detail} numberOfLines={3}>{current.meaning}</Text> : null}
                <Text style={styles.hint}>{flipped ? t.cards.flipBack : t.cards.reveal}</Text>
              </Pressable>
                </Animated.View>
              </View>
              {error ? <Text accessibilityRole="alert" style={styles.error} numberOfLines={2}>{error}</Text> : null}
              <View style={styles.actions}>
                {flipped ? <>
                  <Pressable accessibilityRole="button" disabled={swiping} onPress={() => void review(false)} style={[styles.again, (swiping) && styles.disabled]}><Text style={styles.againText}>✕ {t.cards.stillLearning}</Text></Pressable>
                  <Pressable accessibilityRole="button" disabled={swiping} onPress={() => void review(true)} style={[styles.good, (swiping) && styles.disabled]}><Text style={styles.goodText}>✓ {t.cards.rememberedButton}</Text></Pressable>
                </> : <Text style={styles.placeholder}>{t.cards.reveal}</Text>}
              </View>
            </>}
    </View>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f5f9ff' },
  topicName: { flex: 1 },
  settingsButton: { minHeight: 44, flexShrink: 1, justifyContent: 'center', paddingHorizontal: 6 },
  body: { flex: 1, minHeight: 0, paddingHorizontal: 16, paddingTop: 4, paddingBottom: 10 },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingBottom: 6 },
  title: { color: ink, fontSize: 21, fontWeight: '800' }, muted: { color: muted, fontSize: 12, textAlign: 'center' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16, paddingHorizontal: 20 },
  progress: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  track: { height: 4, borderRadius: 4, backgroundColor: '#e4edf7', overflow: 'hidden' }, fill: { height: 4, backgroundColor: blue },
  directions: { flexDirection: 'row', gap: 8, marginTop: 10 },
  choice: { flex: 1, minHeight: 43, paddingHorizontal: 5, borderRadius: 11, borderWidth: 1, borderColor: '#c5dfff', backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center' },
  choiceActive: { backgroundColor: '#e8f3ff', borderColor: blue }, choiceText: { color: ink, textAlign: 'center', fontSize: 12, fontWeight: '600' }, choiceTextActive: { color: blue },
  cardArea: { flex: 1, minHeight: 0, marginTop: 10, justifyContent: 'center' },
  cardMotion: { flex: 1, minHeight: 0 },
  swipeLabels: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, paddingHorizontal: 6, paddingBottom: 10 },
  swipeLearned: { color: '#087a52', fontSize: 12, fontWeight: '700', flex: 1 },
  swipeAgain: { color: '#bb2d41', fontSize: 12, fontWeight: '700', flex: 1, textAlign: 'right' },
  card: { flex: 1, minHeight: 0, borderRadius: 20, backgroundColor: '#fff', paddingHorizontal: 16, paddingVertical: 12, alignItems: 'center', justifyContent: 'center', gap: 10, shadowColor: '#203650', shadowOpacity: 0.07, shadowRadius: 10, elevation: 2 },
  cardLabel: { color: muted, fontSize: 13 }, cardText: { color: ink, fontSize: 29, fontWeight: '800', textAlign: 'center' },
  detail: { color: muted, fontSize: 14, textAlign: 'center', lineHeight: 20 }, hint: { color: blue, fontSize: 12, marginTop: 10 },
  actions: { height: 52, flexDirection: 'row', gap: 8, marginTop: 10 }, placeholder: { flex: 1, textAlign: 'center', color: muted, fontSize: 12, alignSelf: 'center' },
  again: { flex: 1, borderRadius: 12, backgroundColor: '#fde5e8', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4 }, againText: { color: '#bb2d41', fontSize: 14, fontWeight: '700', textAlign: 'center' },
  good: { flex: 1, borderRadius: 12, backgroundColor: '#ddf6ec', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4 }, goodText: { color: '#087a52', fontSize: 14, fontWeight: '700', textAlign: 'center' },
  disabled: { opacity: 0.6 }, error: { color: '#b42336', fontSize: 13, textAlign: 'center' },
  primary: { backgroundColor: blue, minHeight: 46, borderRadius: 12, paddingHorizontal: 18, justifyContent: 'center' }, primaryText: { color: '#fff', fontWeight: '700', textAlign: 'center' },
  outline: { borderWidth: 1, borderColor: '#c5dfff', backgroundColor: '#fff', minHeight: 46, borderRadius: 12, paddingHorizontal: 18, justifyContent: 'center' }, outlineText: { color: blue, fontWeight: '700', textAlign: 'center' },
});
