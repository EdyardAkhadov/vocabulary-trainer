import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import {
  ActivityIndicator,
  Image,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { TestKeyboardLayout } from '../features/choice-test/TestKeyboardLayout';
import { supabase } from '../lib/supabase';
import { translations } from '../i18n/translations';
import { partOfSpeechValues, wordFormTranslations } from '../i18n/word-form-translations';
import { useAppLanguage } from '../i18n/language-context';
import { readRecentTopic, rememberRecentTopic } from '../lib/recent-topic';
import { useSessionUser } from '../lib/session';
import { AddWordDestination, type WordDestination } from '../features/AddWordDestination';
import { AiWordControls } from '../features/AiWordControls';
import {
  isEnglishPronunciationLanguage,
  type EnglishPronunciationLocale,
} from '../../../src/shared/speech/pronunciation';
import {
  normalizeLanguageDetails,
  type LanguageDetail,
} from '../../../src/shared/word-list/language-details';
import {
  AiEnrichmentError,
  requestWordEnrichment,
  type EnrichWordInput,
  type WordEnrichmentSuggestion,
} from '../../../src/shared/word-list/word-enrichment';

type Pair = {
  id: string;
  name: string;
  source_language_id: string | null;
  target_language_id: string | null;
  source_language_custom: string | null;
  target_language_custom: string | null;
};
type Topic = { id: string; name: string };
type Language = { name: string; native_name: string; code: string | null };
type Duplicate = { id: string; source_text: string; target_text: string; topic_id: string };
type AiSelection = Pick<EnrichWordInput, 'sourceText' | 'preferredPartOfSpeech' | 'preferredSense'>;
type AiResult = { input: AiSelection; suggestion: WordEnrichmentSuggestion };

const blue = '#076cf6';
const ink = '#152b46';
const muted = '#64748b';

function Field({
  label,
  placeholder,
  value,
  onChangeText,
  inputRef,
  autoFocus,
  editable = true,
}: {
  label: string;
  placeholder?: string;
  value: string;
  onChangeText: (value: string) => void;
  inputRef?: React.RefObject<React.ComponentRef<typeof TextInput> | null>;
  autoFocus?: boolean;
  editable?: boolean;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        ref={inputRef}
        autoFocus={autoFocus}
        editable={editable}
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#8998a8"
        autoCapitalize={inputRef ? 'none' : undefined}
        autoCorrect={false}
        accessibilityLabel={label}
      />
    </View>
  );
}

export default function AddWordScreen() {
  const { pairId, topicId, quick } = useLocalSearchParams<{
    pairId?: string;
    topicId?: string;
    quick?: string;
  }>();
  const user = useSessionUser();
  const userId = user?.id;
  const [destination, setDestination] = useState<WordDestination | null | undefined>(() =>
    pairId && topicId ? { pairId, topicId } : undefined,
  );
  const [choosing, setChoosing] = useState(false);
  const [pair, setPair] = useState<Pair | null>(null);
  const [topic, setTopic] = useState<Topic | null>(null);
  const [languages, setLanguages] = useState<Map<string, Language>>(new Map());
  const [topicNames, setTopicNames] = useState<Map<string, string>>(new Map());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [advanced, setAdvanced] = useState(false);
  const [sourceText, setSourceText] = useState('');
  const [targetText, setTargetText] = useState('');
  const [meaning, setMeaning] = useState('');
  const [contextText, setContextText] = useState('');
  const [encounterSource, setEncounterSource] = useState('');
  const [partOfSpeech, setPartOfSpeech] = useState('');
  const [transcription, setTranscription] = useState('');
  const [exampleText, setExampleText] = useState('');
  const [exampleTranslation, setExampleTranslation] = useState('');
  const [languageDetails, setLanguageDetails] = useState<LanguageDetail[]>([]);
  const [accent, setAccent] = useState<EnglishPronunciationLocale>('en-GB');
  const [aiResult, setAiResult] = useState<AiResult | null>(null);
  const [applied, setApplied] = useState<WordEnrichmentSuggestion | null>(null);
  const [aiPending, setAiPending] = useState(false);
  const [aiError, setAiError] = useState('');
  const [duplicates, setDuplicates] = useState<Duplicate[]>([]);
  const [duplicateConfirmedFor, setDuplicateConfirmedFor] = useState('');
  const [error, setError] = useState('');
  const sourceInput = useRef<React.ComponentRef<typeof TextInput>>(null);
  const saveLock = useRef(false);
  const aiRequest = useRef<AbortController | null>(null);
  const mounted = useRef(true);
  const locale = useAppLanguage();
  const t = translations[locale];
  const formCopy = wordFormTranslations[locale];
  const topicIds = useMemo(() => [...topicNames.keys()], [topicNames]);
  const sourceLanguage = languages.get(pair?.source_language_id ?? '');
  const targetLanguage = languages.get(pair?.target_language_id ?? '');
  const sourceName =
    pair?.source_language_custom ||
    sourceLanguage?.native_name ||
    sourceLanguage?.name ||
    t.languagePairs.language1;
  const targetName =
    pair?.target_language_custom ||
    targetLanguage?.native_name ||
    targetLanguage?.name ||
    t.languagePairs.language2;
  const sourceAiName = sourceLanguage?.name || pair?.source_language_custom || '';
  const targetAiName = targetLanguage?.name || pair?.target_language_custom || '';
  const isEnglish = isEnglishPronunciationLanguage(sourceLanguage?.code, sourceAiName);
  const aiChoiceRequired =
    !!aiResult &&
    (aiResult.suggestion.availableParts.length > 1 || aiResult.suggestion.senses.length > 1);
  const formBusy = saving || aiPending;
  const canGenerate = !formBusy && !!sourceText.trim() && !!sourceAiName && !!targetAiName;

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      aiRequest.current?.abort();
      aiRequest.current = null;
    };
  }, []);

  useEffect(() => {
    if (destination !== undefined || !userId) return;
    let live = true;
    void readRecentTopic(userId).then((recent) => {
      if (live) setDestination(recent && (!pairId || recent.pairId === pairId) ? recent : null);
    });
    return () => {
      live = false;
    };
  }, [destination, pairId, userId]);

  useEffect(() => {
    if (!destination || !userId) return;
    const target = destination;
    let live = true;
    async function load(ownerId: string) {
      try {
        const [pairResult, topicResult, topicsResult, languagesResult] = await Promise.all([
          supabase
            .from('language_pairs')
            .select(
              'id,name,source_language_id,target_language_id,source_language_custom,target_language_custom',
            )
            .eq('id', target.pairId)
            .eq('user_id', ownerId)
            .maybeSingle(),
          supabase
            .from('topics')
            .select('id,name')
            .eq('id', target.topicId)
            .eq('language_pair_id', target.pairId)
            .maybeSingle(),
          supabase.from('topics').select('id,name').eq('language_pair_id', target.pairId),
          supabase.from('languages').select('id,name,native_name,code'),
        ]);
        if (pairResult.error) throw pairResult.error;
        if (topicResult.error) throw topicResult.error;
        if (topicsResult.error) throw topicsResult.error;
        if (languagesResult.error) throw languagesResult.error;
        if (live) {
          if (!pairResult.data || !topicResult.data) {
            setDestination(null);
            return;
          }
          setPair(pairResult.data);
          setTopic(topicResult.data);
          setTopicNames(new Map((topicsResult.data ?? []).map((item) => [item.id, item.name])));
          setLanguages(new Map((languagesResult.data ?? []).map((item) => [item.id, item])));
        }
      } catch (e: unknown) {
        if (live) setError(e instanceof Error ? e.message : String(e));
      } finally {
        if (live) setLoading(false);
      }
    }
    void load(userId);
    return () => {
      live = false;
    };
  }, [destination, userId]);

  const findDuplicates = useCallback(
    async (word: string): Promise<Duplicate[]> => {
      if (!topicIds.length || !word.trim()) return [];
      // Escape LIKE wildcard characters so input is always treated as a literal word.
      const literal = word.trim().replace(/[\\%_]/g, '\\$&');
      const { data, error: queryError } = await supabase
        .from('word_entries')
        .select('id,source_text,target_text,topic_id')
        .in('topic_id', topicIds)
        .ilike('source_text', literal)
        .limit(4);
      if (queryError) throw queryError;
      return data ?? [];
    },
    [topicIds],
  );

  useEffect(() => {
    if (!sourceText.trim() || !topicIds.length || success) return;
    let live = true;
    const timer = setTimeout(() => {
      void findDuplicates(sourceText)
        .then((found) => {
          if (live) setDuplicates(found);
        })
        .catch(() => {
          if (live) setDuplicates([]);
        });
    }, 400);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [sourceText, topicIds, success, findDuplicates]);

  function clearAi(clearGenerated: boolean) {
    aiRequest.current?.abort();
    aiRequest.current = null;
    setAiPending(false);
    setAiResult(null);
    setAiError('');
    if (!clearGenerated || !applied) return;
    if (targetText === applied.translation) setTargetText('');
    if (meaning === applied.meaning) setMeaning('');
    if (partOfSpeech === applied.partOfSpeech) setPartOfSpeech('');
    if (transcription === applied.transcription) setTranscription('');
    if (exampleText === applied.example) setExampleText('');
    if (exampleTranslation === applied.exampleTranslation) setExampleTranslation('');
    setLanguageDetails((previous) =>
      previous.filter(
        (detail, index) =>
          detail.label !== applied.languageDetails[index]?.label ||
          detail.value !== applied.languageDetails[index]?.value,
      ),
    );
    setApplied(null);
  }

  async function enrich(input: AiSelection, regenerate = false) {
    if (
      aiRequest.current ||
      saveLock.current ||
      !sourceAiName ||
      !targetAiName ||
      !input.sourceText.trim()
    )
      return;
    const request = new AbortController();
    aiRequest.current = request;
    setAiPending(true);
    setAiError('');
    setError('');
    Keyboard.dismiss();
    try {
      const suggestion = await requestWordEnrichment(
        {
          ...input,
          sourceLanguageCode: sourceLanguage?.code,
          sourceLanguage: sourceAiName,
          targetLanguage: targetAiName,
          contextText,
          pronunciationLocale: isEnglish ? accent : null,
          regenerate,
        },
        (body) =>
          supabase.functions.invoke('enrich-word', {
            body,
            signal: request.signal,
            timeout: 30000,
          }),
      );
      if (aiRequest.current !== request) return;
      setAiResult({ input, suggestion });
      if (suggestion.availableParts.length > 1 || suggestion.senses.length > 1) return;
      setSourceText(suggestion.learningText);
      setTargetText(suggestion.translation);
      setMeaning(suggestion.meaning);
      setPartOfSpeech(suggestion.partOfSpeech);
      setTranscription(suggestion.transcription);
      setExampleText(suggestion.example);
      setExampleTranslation(suggestion.exampleTranslation);
      setLanguageDetails(suggestion.languageDetails);
      setApplied(suggestion);
      setDuplicates([]);
      setDuplicateConfirmedFor('');
    } catch (failure) {
      if (aiRequest.current !== request) return;
      const code = failure instanceof AiEnrichmentError ? failure.code : 'unavailable';
      setAiError(
        code === 'quota'
          ? t.smartAdd.quotaReached
          : code === 'not_configured'
            ? t.smartAdd.setupRequired
            : code === 'invalid_card'
              ? t.smartAdd.invalidCard
              : t.smartAdd.unavailable,
      );
    } finally {
      if (aiRequest.current === request) {
        aiRequest.current = null;
        setAiPending(false);
      }
    }
  }

  async function save(forceDuplicate = false) {
    if (saveLock.current || aiRequest.current || aiChoiceRequired || !pair || !topic || !userId)
      return;
    const word = sourceText.trim();
    const translation = targetText.trim();
    if (!word || !translation) {
      setError(t.validation.fillAllFields);
      return;
    }
    saveLock.current = true;
    setSaving(true);
    setError('');
    try {
      if (!forceDuplicate && duplicateConfirmedFor !== word) {
        const found = await findDuplicates(word);
        if (!mounted.current) return;
        setDuplicates(found);
        if (found.length) {
          setDuplicateConfirmedFor(word);
          return;
        }
      }
      const { error: insertError } = await supabase.from('word_entries').insert({
        topic_id: topic.id,
        source_text: word,
        target_text: translation,
        meaning: meaning.trim() || null,
        context_text: contextText.trim() || null,
        encounter_source: encounterSource.trim() || null,
        part_of_speech: partOfSpeech.trim() || null,
        transcription: transcription.trim() || null,
        pronunciation_locale: isEnglish ? accent : null,
        example_text: exampleText.trim() || null,
        example_translation: exampleTranslation.trim() || null,
        language_details: normalizeLanguageDetails(languageDetails),
        ...(applied ? { ai_provider: 'gemini', ai_enriched_at: new Date().toISOString() } : {}),
      });
      if (insertError) throw insertError;
      await rememberRecentTopic(userId, pair.id, topic.id).catch(() => {});
      if (!mounted.current) return;
      if (quick === '1') {
        close();
        return;
      }
      setDuplicates([]);
      setSuccess(true);
    } catch (e: unknown) {
      if (mounted.current) setError(e instanceof Error ? e.message : String(e));
    } finally {
      saveLock.current = false;
      if (mounted.current) setSaving(false);
    }
  }

  function close() {
    Keyboard.dismiss();
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  function selectDestination(value: WordDestination) {
    if (
      destination?.pairId !== value.pairId ||
      destination.topicId !== value.topicId ||
      !pair ||
      !topic
    ) {
      if (destination?.pairId !== value.pairId) {
        clearAi(true);
        if (applied && sourceText === applied.learningText)
          setSourceText(aiResult?.input.sourceText ?? sourceText);
      }
      setDestination(value);
      setPair(null);
      setTopic(null);
      setLoading(true);
      setDuplicates([]);
      setDuplicateConfirmedFor('');
      setTopicNames(new Map());
      setError('');
    }
    setChoosing(false);
  }

  function reset() {
    clearAi(false);
    setApplied(null);
    setLanguageDetails([]);
    setContextText('');
    setSourceText('');
    setTargetText('');
    setMeaning('');
    setEncounterSource('');
    setPartOfSpeech('');
    setTranscription('');
    setExampleText('');
    setExampleTranslation('');
    setDuplicates([]);
    setDuplicateConfirmedFor('');
    setSuccess(false);
    setError('');
    sourceInput.current?.focus();
  }

  return (
    <TestKeyboardLayout>
      <View style={styles.header}>
        <Image
          fadeDuration={0}
          source={require('../../assets/logo.png')}
          style={styles.logo}
          resizeMode="contain"
          accessibilityLabel="MovaNua"
        />
        <Pressable
          accessibilityRole="button"
          disabled={saving}
          onPress={close}
          style={styles.expand}
        >
          <Text style={styles.expandText}>{t.common.back}</Text>
        </Pressable>
      </View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          <Text style={styles.title}>{t.words.addTitle}</Text>
          {(destination === null || choosing) && userId ? (
            <>
              <AddWordDestination
                userId={userId}
                language={locale}
                initialPairId={destination?.pairId ?? pairId}
                onSelect={selectDestination}
              />
              {choosing && destination && (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setChoosing(false)}
                  style={styles.secondary}
                >
                  <Text style={styles.secondaryText}>{t.common.cancel}</Text>
                </Pressable>
              )}
            </>
          ) : destination === undefined || loading ? (
            <ActivityIndicator color={blue} style={styles.loading} />
          ) : !pair || !topic ? (
            <>
              <Text style={styles.error}>{error || t.topics.notFound}</Text>
              <Pressable
                accessibilityRole="button"
                style={styles.secondary}
                onPress={() => setChoosing(true)}
              >
                <Text style={styles.secondaryText}>{t.topics.title}</Text>
              </Pressable>
            </>
          ) : success ? (
            <View style={styles.card}>
              <Text style={styles.successTitle}>✓ {t.vocabulary.added}</Text>
              <Text style={styles.muted}>{t.vocabulary.addedDescription}</Text>
              <Pressable accessibilityRole="button" onPress={reset} style={styles.primary}>
                <Text style={styles.primaryText}>+ {t.vocabulary.addAnother}</Text>
              </Pressable>
            </View>
          ) : (
            <>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${pair.name} · ${topic.name}, ${t.common.edit}`}
                disabled={formBusy}
                onPress={() => {
                  Keyboard.dismiss();
                  setChoosing(true);
                }}
                style={styles.destination}
              >
                <Text style={styles.muted}>
                  {pair.name} · {topic.name}
                </Text>
                <Text style={styles.expandText}>{t.common.edit}</Text>
              </Pressable>
              <View style={styles.card}>
                <Field
                  inputRef={sourceInput}
                  autoFocus={quick === '1'}
                  label={sourceName}
                  placeholder={t.placeholders.sourceWord}
                  value={sourceText}
                  editable={!formBusy}
                  onChangeText={(value) => {
                    clearAi(true);
                    setSourceText(value);
                    setDuplicates([]);
                    setDuplicateConfirmedFor('');
                  }}
                />
                <AiWordControls
                  language={locale}
                  pending={aiPending}
                  disabled={saving}
                  error={aiError}
                  suggestion={aiResult?.suggestion ?? null}
                  applied={!!applied}
                  accent={isEnglish ? accent : null}
                  onAccent={(value) => {
                    if (value !== accent && applied && transcription === applied.transcription)
                      setTranscription('');
                    setAccent(value);
                  }}
                  onPart={(part) => {
                    if (aiResult)
                      void enrich({
                        sourceText: aiResult.input.sourceText,
                        preferredPartOfSpeech: part,
                      });
                  }}
                  onSense={(sense) => {
                    if (aiResult)
                      void enrich({
                        ...aiResult.input,
                        preferredPartOfSpeech:
                          aiResult.input.preferredPartOfSpeech || aiResult.suggestion.partOfSpeech,
                        preferredSense: `${sense.translation}: ${sense.description}`,
                      });
                  }}
                  onManual={() => clearAi(false)}
                />
                {!aiChoiceRequired && (
                  <>
                    <Field
                      label={targetName}
                      placeholder={t.placeholders.targetWord}
                      value={targetText}
                      onChangeText={setTargetText}
                      editable={!formBusy}
                    />
                    {duplicates.length ? (
                      <View style={styles.duplicate}>
                        <Text style={styles.duplicateTitle}>{t.vocabulary.duplicateTitle}</Text>
                        <Text style={styles.muted}>{t.vocabulary.duplicateDescription}</Text>
                        {duplicates.map((item) => (
                          <Text key={item.id} style={styles.duplicateEntry}>
                            {item.source_text} → {item.target_text} ·{' '}
                            {topicNames.get(item.topic_id) ?? ''}
                          </Text>
                        ))}
                      </View>
                    ) : null}
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => setAdvanced((value) => !value)}
                      style={styles.expand}
                    >
                      <Text style={styles.expandText}>
                        {advanced ? '−' : '+'}{' '}
                        {advanced ? formCopy.hideAdditionalInfo : formCopy.additionalInfo}
                      </Text>
                    </Pressable>
                    {advanced ? (
                      <>
                        <Field
                          label={t.words.meaning}
                          placeholder={t.placeholders.meaning}
                          value={meaning}
                          onChangeText={setMeaning}
                          editable={!formBusy}
                        />
                        <Field
                          label={formCopy.addContext}
                          value={contextText}
                          onChangeText={setContextText}
                          editable={!formBusy}
                        />
                        <Field
                          label={t.vocabulary.encounterSource}
                          placeholder={t.vocabulary.encounterSourcePlaceholder}
                          value={encounterSource}
                          onChangeText={setEncounterSource}
                          editable={!formBusy}
                        />
                        <View style={styles.field}>
                          <Text style={styles.label}>{t.smartAdd.partOfSpeech}</Text>
                          <View style={styles.chips}>
                            {partOfSpeechValues.map((part) => (
                              <Pressable
                                key={part}
                                accessibilityRole="button"
                                disabled={formBusy}
                                accessibilityState={{
                                  selected: partOfSpeech === part,
                                  disabled: formBusy,
                                }}
                                onPress={() => setPartOfSpeech(partOfSpeech === part ? '' : part)}
                                style={[styles.chip, partOfSpeech === part && styles.chipActive]}
                              >
                                <Text
                                  style={[
                                    styles.chipText,
                                    partOfSpeech === part && styles.chipTextActive,
                                  ]}
                                >
                                  {formCopy.partOfSpeech[part]}
                                </Text>
                              </Pressable>
                            ))}
                          </View>
                        </View>
                        <Field
                          label={formCopy.transcription}
                          value={transcription}
                          onChangeText={setTranscription}
                          editable={!formBusy}
                        />
                        <Field
                          label={t.smartAdd.example}
                          value={exampleText}
                          onChangeText={setExampleText}
                          editable={!formBusy}
                        />
                        <Field
                          label={t.smartAdd.exampleTranslation}
                          value={exampleTranslation}
                          onChangeText={setExampleTranslation}
                          editable={!formBusy}
                        />
                        {languageDetails.map((detail, index) => (
                          <Field
                            key={index}
                            label={detail.label}
                            editable={!formBusy}
                            value={detail.value}
                            onChangeText={(value) =>
                              setLanguageDetails((previous) =>
                                previous.map((item, itemIndex) =>
                                  index === itemIndex ? { ...item, value } : item,
                                ),
                              )
                            }
                          />
                        ))}
                      </>
                    ) : null}
                    {error ? (
                      <Text accessibilityRole="alert" style={styles.error}>
                        {error}
                      </Text>
                    ) : null}
                    <Pressable
                      accessibilityRole="button"
                      disabled={formBusy}
                      onPress={() =>
                        void save(
                          duplicates.length > 0 && duplicateConfirmedFor === sourceText.trim(),
                        )
                      }
                      style={[styles.primary, formBusy && styles.disabled]}
                    >
                      <Text style={styles.primaryText}>
                        {saving
                          ? t.words.adding
                          : duplicates.length > 0 && duplicateConfirmedFor === sourceText.trim()
                            ? t.vocabulary.addAnyway
                            : `+ ${t.words.addButton}`}
                      </Text>
                    </Pressable>
                  </>
                )}
              </View>
            </>
          )}
        </ScrollView>
      {!!destination && !choosing && !loading && !!pair && !!topic && !success && !aiChoiceRequired && (
        <View style={styles.footer}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: !canGenerate, busy: aiPending }}
            disabled={!canGenerate}
            onPress={() => void enrich(aiResult?.input ?? { sourceText }, !!applied)}
            style={[styles.primary, styles.aiButton, !canGenerate && styles.disabled]}
          >
            <Text style={styles.primaryText}>✦ {aiPending ? t.smartAdd.aiWorking : applied ? t.smartAdd.regenerate : t.smartAdd.aiButton}</Text>
          </Pressable>
        </View>
      )}
    </TestKeyboardLayout>
  );
}

const styles = StyleSheet.create({
  footer: { paddingHorizontal: 18, paddingVertical: 6, backgroundColor: '#fff' },
  aiButton: { backgroundColor: '#6338d9' },
  header: {
    minHeight: 58,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e1e9f2',
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  destination: {
    minHeight: 44,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  logo: { width: 138, height: 38 },
  content: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 32, gap: 12 },
  title: { color: ink, fontSize: 24, fontWeight: '800' },
  muted: { color: muted, fontSize: 14, lineHeight: 20 },
  card: { backgroundColor: '#fff', borderRadius: 20, padding: 18, gap: 16 },
  field: { gap: 6 },
  label: { color: ink, fontWeight: '600', fontSize: 14 },
  input: {
    borderWidth: 1,
    borderColor: '#e1e9f2',
    backgroundColor: '#fff',
    color: ink,
    borderRadius: 12,
    minHeight: 48,
    paddingHorizontal: 13,
    fontSize: 16,
  },
  primary: {
    backgroundColor: blue,
    minHeight: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  primaryText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  disabled: { opacity: 0.5 },
  secondary: {
    borderWidth: 1,
    borderColor: '#c5dfff',
    backgroundColor: '#fff',
    minHeight: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  secondaryText: { color: blue, fontWeight: '600', textAlign: 'center' },
  expand: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  expandText: { color: blue, fontWeight: '600' },
  duplicate: { padding: 14, gap: 6, backgroundColor: '#fff8eb', borderRadius: 12 },
  duplicateTitle: { color: ink, fontWeight: '700' },
  duplicateEntry: { color: ink, fontSize: 14 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  chip: {
    borderWidth: 1,
    borderColor: '#c5dfff',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  chipActive: { backgroundColor: '#e6f2ff', borderColor: blue },
  chipText: { color: ink, fontSize: 13 },
  chipTextActive: { color: blue, fontWeight: '700' },
  error: { color: '#b42336', fontSize: 14 },
  loading: { marginTop: 24 },
  successTitle: { color: '#11804f', fontSize: 19, fontWeight: '700' },
});
