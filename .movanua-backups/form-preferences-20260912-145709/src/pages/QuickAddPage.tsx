import { pronunciationVariantTranslations } from '@/shared/i18n/pronunciation-variant-translations';
import { MobileFieldSteps } from '@/shared/ui/MobileFieldSteps';
import { topicLinkLabel } from '@/shared/i18n/quick-add-topic';
import { wordFormTranslations } from '@/shared/i18n/word-form-translations';
import { learningToolsTranslations } from '@/shared/i18n/learning-tools-translations';
import { SenseChoice } from '@/entities/ai-enrichment/SenseChoice';
import { getAiChoices } from '@/shared/i18n/ai-choices';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router';

import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { useAuth } from '@/app/providers/AuthProvider';
import { getQuickAddSteps } from '@/shared/i18n/quick-add-steps';
import { readLastTopic, rememberLastTopic } from '@/shared/preferences/last-topic';
import { useMobileLayout } from '@/shared/ui/use-mobile-layout';
import { getQuickAddStep } from '@/shared/ui/quick-add-step';
import { vocabularySemantics } from '@/shared/i18n/vocabulary-semantics';
import { WordFieldPreferencesPanel } from '@/shared/preferences/WordFieldPreferencesPanel';
import { defaultWordFieldPreferences, useWordFieldPreferences } from '@/shared/preferences/word-field-preferences';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AiEnrichmentError, enrichWord, type WordEnrichmentSuggestion } from '@/entities/ai-enrichment/api';
import { PartOfSpeechChoice } from '@/entities/ai-enrichment/PartOfSpeechChoice';
import { findLearningWordDuplicates, getLearningDictionaryKey, type DictionaryOccurrence } from '@/entities/dictionary/api';
import { getLanguages, type Language } from '@/entities/language/api';
import { getLanguagePairs, type LanguagePair } from '@/entities/language-pair/api';
import { getPairColorStyles } from '@/entities/language-pair/colors';
import { getPairLanguageName } from '@/entities/language-pair/display';
import { getTopics, type Topic } from '@/entities/topic/api';
import { areLanguageDetailsEqual, createWordEntryWithInput, type LanguageDetail } from '@/entities/word-entry/api';
import { OptionalWordFields } from '@/features/word-entry/form/OptionalWordFields';
import {
  isEnglishPronunciationLanguage,
  type EnglishPronunciationLocale,
} from '@/shared/speech/pronunciation';
import { PronunciationVariantField } from '@/shared/speech/PronunciationVariantField';


function getCanonicalLanguageName(
  pair: LanguagePair,
  side: 'source' | 'target',
  languages: Language[],
) {
  const languageId = side === 'source' ? pair.source_language_id : pair.target_language_id;
  const customName = side === 'source' ? pair.source_language_custom : pair.target_language_custom;

  if (languageId) {
    return languages.find((language) => language.id === languageId)?.name ?? customName ?? 'Unknown';
  }

  return customName ?? 'Unknown';
}

export function QuickAddPage() {
  const { user } = useAuth();
  const mobile = useMobileLayout();
  const { language: appLanguage, t } = useAppLanguage();
  const { preferences } = useWordFieldPreferences();
  const semanticCopy = vocabularySemantics[appLanguage];
  const [searchParams, setSearchParams] = useSearchParams();
  const [entryParams] = useState(() => new URLSearchParams(searchParams));
  const copy = getQuickAddSteps(appLanguage);
  const [method, setMethod] = useState<'manual' | 'ai' | null>(null);
  const [wizardStarted, setWizardStarted] = useState(false);
  const aiRequestVersion = useRef(0);

  const [pairs, setPairs] = useState<LanguagePair[] | null>(null);
  const [languages, setLanguages] = useState<Language[] | null>(null);
  const [topics, setTopics] = useState<Topic[] | null>(null);
  const [selectedPairId, setSelectedPairId] = useState('');
  const [selectedTopicId, setSelectedTopicId] = useState('');
  const [sourceText, setSourceText] = useState('');
  const [targetText, setTargetText] = useState('');
  const [meaning, setMeaning] = useState('');
  const [contextText, setContextText] = useState('');
  const [encounterSource, setEncounterSource] = useState('');
  const [partOfSpeech, setPartOfSpeech] = useState('');
  const [transcription, setTranscription] = useState('');
  const [pronunciationLocale, setPronunciationLocale] = useState<EnglishPronunciationLocale>('en-GB');
  const [exampleText, setExampleText] = useState('');
  const [exampleTranslation, setExampleTranslation] = useState('');
  const [languageDetails, setLanguageDetails] = useState<LanguageDetail[]>([]);
  const [aiSuggestion, setAiSuggestion] = useState<WordEnrichmentSuggestion | null>(null);
  const needsSenseChoice = (aiSuggestion?.senses.length ?? 0) > 1;
  const needsPartChoice = (aiSuggestion?.availableParts.length ?? 0) > 1;
  const [aiError, setAiError] = useState<string | null>(null);
  const [duplicates, setDuplicates] = useState<DictionaryOccurrence[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isEnriching, setIsEnriching] = useState(false);
  const [success, setSuccess] = useState(false);
  const [savedTopic, setSavedTopic] = useState<{ pairId: string; id: string; name: string } | null>(null);
  const [createdWordId, setCreatedWordId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const requestedStep = searchParams.get('step') ?? 'setup';
  useEffect(() => {
    return () => { aiRequestVersion.current += 1; };
  }, [requestedStep]);
  const step = getQuickAddStep({ started: wizardStarted, requested: requestedStep, success, hasSuggestion: Boolean(aiSuggestion), needsChoice: needsPartChoice || needsSenseChoice });
  const showSetup = !mobile || step === 'setup';
  const choosing = mobile && step === 'input' && (needsPartChoice || needsSenseChoice);
  const showFields = !mobile || step === 'manual' || step === 'review';
  const showAI = !mobile || step === 'input';

  function goStep(next: string) {
    setWizardStarted(true);
    setSearchParams((current) => { const nextParams = new URLSearchParams(current); nextParams.set('step', next); return nextParams; });
  }

  function startWord() {
    if (!method || !selectedTopicId || !topics?.some((topic) => topic.id === selectedTopicId)) return;
    if (user) rememberLastTopic(user.id, selectedPairId, selectedTopicId);
    setSuccess(false);
    setError(null);
    goStep(method === 'manual' ? 'manual' : 'input');
  }

  useEffect(() => {
    if (mobile) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [mobile, step]);

  useEffect(() => {
    let cancelled = false;
    async function loadBaseData() {
      try {
        const [allPairsData, languagesData] = await Promise.all([getLanguagePairs(), getLanguages()]);
        const learningKey = entryParams.get('language') ?? entryParams.get('target');
        const pairsData = learningKey
          ? allPairsData.filter((pair) => getLearningDictionaryKey(pair) === learningKey)
          : allPairsData;
        const queryPair = entryParams.get('pair');
        const savedPair = user ? readLastTopic(user.id)?.pairId : null;
        const preferredPair = [queryPair, savedPair, pairsData[0]?.id].find(
          (candidate) => candidate && pairsData.some((pair) => pair.id === candidate),
        ) ?? '';

        if (cancelled) return;
        setPairs(pairsData);
        setLanguages(languagesData);
        setSelectedPairId(preferredPair);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : t.errors.loadData);
      }
    }

    void loadBaseData();
    return () => { cancelled = true; };
  }, [entryParams, user, t.errors.loadData]);

  useEffect(() => {
    if (!selectedPairId) {
      return;
    }

    const currentPairId = selectedPairId;
    let cancelled = false;

    async function loadTopics() {
      try {
        const topicsData = await getTopics(currentPairId);
        const queryTopic = entryParams.get('topic');
        const remembered = user ? readLastTopic(user.id) : null;
        const savedTopic = remembered?.pairId === currentPairId ? remembered.topicId : null;
        const preferredTopic = [queryTopic, savedTopic, topicsData[0]?.id].find(
          (candidate) => candidate && topicsData.some((topic) => topic.id === candidate),
        ) ?? '';

        if (cancelled) return;
        setTopics(topicsData);
        setSelectedTopicId(preferredTopic);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : t.errors.loadData);
      }
    }

    void loadTopics();
    return () => { cancelled = true; };
  }, [entryParams, selectedPairId, user, t.errors.loadData]);

  const selectedPair = useMemo(
    () => pairs?.find((pair) => pair.id === selectedPairId) ?? null,
    [pairs, selectedPairId],
  );

  const pairItems = useMemo(() => {
    if (!pairs || !languages) {
      return [];
    }

    return pairs.map((pair) => {
      const sourceName = getPairLanguageName(pair, 'source', languages, appLanguage, t.languagePairs.language1);
      const targetName = getPairLanguageName(pair, 'target', languages, appLanguage, t.languagePairs.language2);
      return { value: pair.id, label: `${pair.name} · ${sourceName} → ${targetName}` };
    });
  }, [appLanguage, languages, pairs, t.languagePairs.language1, t.languagePairs.language2]);

  const topicItems = (topics ?? []).map((topic) => ({ value: topic.id, label: topic.name }));

  const sourceLanguageName = selectedPair && languages
    ? getPairLanguageName(selectedPair, 'source', languages, appLanguage, t.languagePairs.language1)
    : t.languagePairs.language1;
  const targetLanguageName = selectedPair && languages
    ? getPairLanguageName(selectedPair, 'target', languages, appLanguage, t.languagePairs.language2)
    : t.languagePairs.language2;
  const sourceLanguageCode = selectedPair?.source_language_id
    ? languages?.find((language) => language.id === selectedPair.source_language_id)?.code ?? null
    : null;
  const sourceLanguageAiName = selectedPair && languages
    ? getCanonicalLanguageName(selectedPair, 'source', languages)
    : sourceLanguageName;
  const isEnglishSource = isEnglishPronunciationLanguage(sourceLanguageCode, sourceLanguageAiName);

  const isBusy = isSaving || isEnriching;

  function applySuggestion(suggestion: WordEnrichmentSuggestion, overwrite: boolean) {
    if (suggestion.availableParts.length > 1 || suggestion.senses.length > 1) return;
    const suggestedLearningText = suggestion.learningText ?? '';
    const translation = suggestion.translation ?? '';
    const suggestedMeaning = suggestion.meaning ?? '';
    const suggestedPartOfSpeech = suggestion.partOfSpeech ?? '';
    const suggestedTranscription = suggestion.transcription ?? '';
    const suggestedExample = suggestion.example ?? '';
    const suggestedExampleTranslation = suggestion.exampleTranslation ?? '';
    const suggestedLanguageDetails = suggestion.languageDetails ?? [];

    if (overwrite || !sourceText.trim()) setSourceText(suggestedLearningText);
    if (overwrite || !targetText.trim()) setTargetText(translation);
    if (overwrite || !meaning.trim()) setMeaning(suggestedMeaning);
    if (overwrite || !partOfSpeech.trim()) setPartOfSpeech(suggestedPartOfSpeech);
    if (overwrite || !transcription.trim()) setTranscription(suggestedTranscription);
    if (overwrite || !exampleText.trim()) setExampleText(suggestedExample);
    if (overwrite || !exampleTranslation.trim()) setExampleTranslation(suggestedExampleTranslation);
    if (overwrite || languageDetails.length === 0) setLanguageDetails(suggestedLanguageDetails);
  }

  function clearCurrentAiSuggestion() {
    if (!aiSuggestion) {
      return;
    }

    // Clear only values that are still exactly the values generated by AI.
    // If the user edited a field manually, keep their edit.
    if (sourceText === aiSuggestion.learningText) setSourceText('');
    if (targetText === aiSuggestion.translation) setTargetText('');
    if (meaning === aiSuggestion.meaning) setMeaning('');
    if (partOfSpeech === aiSuggestion.partOfSpeech) setPartOfSpeech('');
    if (transcription === aiSuggestion.transcription) setTranscription('');
    if (exampleText === aiSuggestion.example) setExampleText('');
    if (exampleTranslation === aiSuggestion.exampleTranslation) setExampleTranslation('');
    if (areLanguageDetailsEqual(languageDetails, aiSuggestion.languageDetails)) setLanguageDetails([]);
  }

  function handleSourceTextChange(nextSourceText: string) {
    clearCurrentAiSuggestion();
    setSourceText(nextSourceText);
    setDuplicates([]);
    setAiSuggestion(null);
    setAiError(null);
  }

  async function handleAiEnrichment(regenerate = false, preferredPartOfSpeech?: string, preferredSense?: string) {
    if (isBusy) return;
    const requestVersion = ++aiRequestVersion.current;
    if (!selectedPair || !languages || !sourceText.trim()) {
      setAiError(t.validation.fillAllFields);
      return;
    }

    setAiError(null);
    setSuccess(false);

    try {
      setIsEnriching(true);
      const suggestion = await enrichWord({
        sourceLanguageCode,
        preferredPartOfSpeech,
        preferredSense,
        sourceText,
        sourceLanguage: getCanonicalLanguageName(selectedPair, 'source', languages),
        targetLanguage: getCanonicalLanguageName(selectedPair, 'target', languages),
        contextText,
        pronunciationLocale: isEnglishSource ? pronunciationLocale : null,
        regenerate,
      });

      if (requestVersion !== aiRequestVersion.current) return;
      setAiSuggestion(suggestion);
      // An explicit AI action should always refresh the generated fields.
      // Real encounter context/source are intentionally never touched.
      applySuggestion(suggestion, true);
      if (mobile && suggestion.availableParts.length < 2 && suggestion.senses.length < 2) goStep('review');
    } catch (err) {
      if (requestVersion !== aiRequestVersion.current) return;
      if (err instanceof AiEnrichmentError) {
        if (err.code === 'quota') setAiError(t.smartAdd.quotaReached);
        else if (err.code === 'not_configured') setAiError(t.smartAdd.setupRequired);
        else setAiError(t.smartAdd.unavailable);
      } else {
        setAiError(t.smartAdd.unavailable);
      }
    } finally {
      setIsEnriching(false);
    }
  }

  async function saveWord(forceDuplicate = false) {
    if (isBusy || needsPartChoice || needsSenseChoice) return;
    if (!selectedPairId || !selectedTopicId || !sourceText.trim() || !targetText.trim()) {
      setError(t.validation.fillAllFields);
      return;
    }

    setError(null);
    setSuccess(false);
    setCreatedWordId(null);

    try {
      setIsSaving(true);

      if (!forceDuplicate) {
        const existing = await findLearningWordDuplicates(selectedPairId, sourceText);

        if (existing.length > 0) {
          setDuplicates(existing);
          return;
        }
      }

      const createdWord = await createWordEntryWithInput(selectedTopicId, {
        sourceText,
        targetText,
        meaning,
        contextText,
        encounterSource,
        partOfSpeech,
        transcription,
        pronunciationLocale: isEnglishSource ? pronunciationLocale : null,
        exampleText,
        exampleTranslation,
        languageDetails,
        aiEnrichedAt: aiSuggestion ? new Date().toISOString() : undefined,
        aiProvider: aiSuggestion ? 'gemini' : undefined,
      });

      if (user) rememberLastTopic(user.id, selectedPairId, selectedTopicId);

      setSourceText('');
      setTargetText('');
      setMeaning('');
      setContextText('');
      setEncounterSource('');
      setPartOfSpeech('');
      setTranscription('');
      setExampleText('');
      setExampleTranslation('');
      setLanguageDetails([]);
      setAiSuggestion(null);
      setAiError(null);
      setDuplicates([]);
      setCreatedWordId(createdWord.id);
      setSavedTopic({ pairId: selectedPairId, id: selectedTopicId, name: topics?.find((topic) => topic.id === selectedTopicId)?.name ?? '' });
      setSuccess(true);
      if (mobile) goStep('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errors.createWord);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mobile && step === 'setup') { startWord(); return; }
    if (mobile && step === 'input') { if (!needsPartChoice && !needsSenseChoice) await handleAiEnrichment(); return; }
    if (mobile && step === 'done') return;
    await saveWord();
  }

  if (!pairs || !languages) {
    return <main className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6 sm:py-8">{error || t.common.loading}</main>;
  }

  const fieldCopy = wordFormTranslations[appLanguage];
  const toolsCopy = learningToolsTranslations[appLanguage];
  const textField = (label: string, value: string, change: (value: string) => void) => ({ label, content: <label className="block"><span className="sr-only">{label}</span><textarea rows={3} className="w-full resize-none rounded-lg border border-input bg-background p-3 text-base" value={value} disabled={isBusy} onChange={(event) => change(event.target.value)} /></label> });
  const mobileFields = [
    textField(sourceLanguageName, sourceText, (value) => { setSourceText(value); setDuplicates([]); }),
    textField(targetLanguageName, targetText, setTargetText),
    textField(t.words.meaning, meaning, setMeaning),
    { label: t.smartAdd.partOfSpeech, content: <select aria-label={t.smartAdd.partOfSpeech} className="min-h-11 w-full rounded-lg border bg-background p-2" disabled={isBusy} value={partOfSpeech} onChange={(event) => setPartOfSpeech(event.target.value)}><option value="">—</option>{Object.entries(fieldCopy.partOfSpeech).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select> },
    ...(isEnglishSource ? [{ label: getAiChoices(appLanguage).variant, content: <PronunciationVariantField idPrefix="mobile-variant" value={pronunciationLocale} onChange={setPronunciationLocale} disabled={isBusy} /> }] : []),
    textField(fieldCopy.transcription, transcription, setTranscription),
    textField(t.smartAdd.example, exampleText, setExampleText),
    textField(t.smartAdd.exampleTranslation, exampleTranslation, setExampleTranslation),
    textField(t.vocabulary.encounterSource, encounterSource, setEncounterSource),
    ...languageDetails.map((detail, index) => ({ label: toolsCopy.languageDetails, content: <div className="space-y-2"><Input aria-label={toolsCopy.languageDetails} value={detail.label} onChange={(event) => setLanguageDetails(languageDetails.map((item, i) => i === index ? { ...item, label: event.target.value } : item))} /><textarea aria-label={detail.label || toolsCopy.languageDetails} rows={3} className="w-full resize-none rounded-lg border bg-background p-2" value={detail.value} onChange={(event) => setLanguageDetails(languageDetails.map((item, i) => i === index ? { ...item, value: event.target.value } : item))} /><Button type="button" variant="ghost" onClick={() => setLanguageDetails(languageDetails.filter((_, i) => i !== index))}>{t.common.delete}</Button></div> })),
    { label: toolsCopy.languageDetails, content: <Button type="button" variant="outline" onClick={() => setLanguageDetails([...languageDetails, { label: '', value: '' }])}>+ {toolsCopy.languageDetails}</Button> },
  ];

  return (
    <main className="flex-1 bg-background py-2 sm:py-8">
      <div className="mx-auto w-full max-w-2xl px-4 sm:px-6">
        <Link to="/app/dictionary" className="hidden text-sm text-muted-foreground hover:text-foreground sm:inline">← {t.vocabulary.dictionaries}</Link>

        <div className="mt-1 sm:mt-5">
          {mobile && step !== 'setup' && step !== 'done' && <Button type="button" variant="ghost" disabled={isBusy} onClick={() => goStep(step === 'review' ? 'input' : 'setup')}>← {t.common.back}</Button>}
          <h1 className="text-lg font-bold tracking-tight sm:text-3xl">{!mobile ? t.smartAdd.title : step === 'setup' ? t.vocabulary.selectTopic : step === 'review' ? copy.review : step === 'manual' ? copy.manual : step === 'done' ? t.vocabulary.added : copy.ai}</h1>
          {!mobile && <p className="mt-2 text-sm leading-6 text-muted-foreground">{t.smartAdd.description}</p>}
          {mobile && step !== 'setup' && <p className="mt-2 text-sm text-muted-foreground">{selectedPair?.name} · {topics?.find((topic) => topic.id === selectedTopicId)?.name}</p>}
        </div>

        {error && <div className="mt-5 rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">{error}</div>}
        {success && (
          <div className="mt-5 rounded-lg border border-green-600/30 bg-green-500/10 p-4 text-sm">
            <p className="font-medium">✓ {t.vocabulary.added}</p>
            <p className="mt-1 text-muted-foreground">{t.vocabulary.addedDescription}</p>
            {createdWordId && <Link to={`/app/word/${createdWordId}`} className="mt-3 inline-flex min-h-10 items-center rounded-lg font-semibold text-brand hover:underline">{t.wordDetails.viewDetails} →</Link>}
            <Link to={`/app/pair/${savedTopic?.pairId ?? selectedPairId}/topic/${savedTopic?.id ?? selectedTopicId}`} className="mt-3 flex min-h-11 items-center justify-center rounded-lg border border-brand/30 px-3 py-2 text-center font-medium text-brand">{topicLinkLabel(appLanguage, savedTopic?.name ?? '')}</Link>
            {mobile && <Button type="button" className="mt-4 h-auto min-h-12 w-full whitespace-normal py-3" onClick={startWord}>{copy.another}</Button>}
          </div>
        )}

        {pairs.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed p-6 text-center">
            <p className="font-medium">{t.languagePairs.noPairs}</p>
            <Link to="/app" className="mt-4 inline-flex min-h-11 items-center justify-center rounded-lg bg-brand px-4 text-sm font-semibold text-brand-foreground">{t.languagePairs.createButton}</Link>
          </div>
        ) : (!mobile || step !== 'done') && (
          <form onSubmit={handleSubmit} className="vocab-form-card mt-2 space-y-3 rounded-2xl border p-3 sm:mt-5 sm:space-y-5 sm:p-6">
            {showSetup && <>
            <div className="space-y-2">
              <Label htmlFor="quick-pair">{t.vocabulary.selectPair}</Label>
              <Select items={pairItems} value={selectedPairId || null} onValueChange={(value) => {
                const nextPairId = value ?? '';
                clearCurrentAiSuggestion();
                setSelectedPairId(nextPairId);
                setSelectedTopicId('');
                setTopics(null);
                setDuplicates([]);
                setAiSuggestion(null);
                setAiError(null);
              }} disabled={isBusy}>
                <SelectTrigger id="quick-pair" className="min-h-11 w-full"><SelectValue placeholder={t.vocabulary.choosePair} /></SelectTrigger>
                <SelectContent>{pairItems.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="quick-topic">{t.vocabulary.selectTopic}</Label>
              {topics && topics.length === 0 ? (
                <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
                  <p>{t.vocabulary.noTopicsForPair}</p>
                  {selectedPairId && <Link to={`/app/pair/${selectedPairId}`} className="mt-2 inline-block font-medium text-brand hover:underline">{t.topics.createButton} →</Link>}
                </div>
              ) : (
                <Select items={topicItems} value={selectedTopicId || null} onValueChange={(value) => setSelectedTopicId(value ?? '')} disabled={isBusy || !topics}>
                  <SelectTrigger id="quick-topic" className="min-h-11 w-full"><SelectValue placeholder={topics ? t.vocabulary.chooseTopic : t.common.loading} /></SelectTrigger>
                  <SelectContent>{topicItems.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent>
                </Select>
              )}
            </div>
            </>}
            {mobile && step === 'setup' && <>
              <div className="grid gap-3">
                <Button type="button" aria-pressed={method === 'manual'} className={`min-h-12 whitespace-normal ${method === 'manual' ? 'ring-2 ring-brand ring-offset-2' : ''}`} onClick={() => { setMethod('manual'); setAiSuggestion(null); }}>{copy.manual}</Button>
                <Button type="button" aria-pressed={method === 'ai'} className={`min-h-12 whitespace-normal bg-gradient-to-r from-blue-700 via-violet-700 to-fuchsia-700 text-white ${method === 'ai' ? 'ring-2 ring-violet-500 ring-offset-2' : ''}`} onClick={() => setMethod('ai')}>✦ {copy.ai}</Button>
                <p className="text-xs leading-5 text-muted-foreground">{copy.privacy}</p>
                <p className="text-xs leading-5 text-muted-foreground">{t.smartAdd.aiDisclaimer}</p>
              </div>
              <Button type="submit" variant="outline" className="min-h-12 w-full" disabled={!method || !selectedTopicId || !topics?.some((topic) => topic.id === selectedTopicId)}>{copy.next} →</Button>
            </>}

            {(!mobile || (step === 'input' && !choosing)) && <>
            <div className="space-y-2">
              <Label htmlFor="quick-source">{sourceLanguageName}</Label>
              <Input id="quick-source" value={sourceText} onChange={(event) => {
                if (mobile && step === 'review') { setSourceText(event.target.value); setDuplicates([]); }
                else handleSourceTextChange(event.target.value);
              }} placeholder={t.placeholders.sourceWord} disabled={isBusy} autoFocus />
            </div>

            {(!mobile || step === 'manual') && <WordFieldPreferencesPanel />}

            {isEnglishSource && (preferences.transcription || mobile) && (mobile && step === 'input' ? (
              <label className="block space-y-1 text-xs text-muted-foreground"><span>{getAiChoices(appLanguage).variant}</span><select className="min-h-11 w-full rounded-lg border bg-background px-2 text-sm text-foreground" value={pronunciationLocale} disabled={isBusy} onChange={(event) => setPronunciationLocale(event.target.value as EnglishPronunciationLocale)}><option value="en-GB">{pronunciationVariantTranslations[appLanguage].british}</option><option value="en-US">{pronunciationVariantTranslations[appLanguage].american}</option></select></label>
            ) : (
              <PronunciationVariantField
                idPrefix="quick-pronunciation"
                value={pronunciationLocale}
                onChange={setPronunciationLocale}
                disabled={isBusy}
              />
            ))}
            </>}

            {showAI && <>
            {(!mobile || !choosing) && <>
              <p className="text-sm text-muted-foreground">{getAiChoices(appLanguage).inputHint}</p>
            <div className="rounded-xl border border-brand/20 bg-brand/5 p-3.5 sm:p-4">
              <Button type="button" variant="brand" className="min-h-12 w-full text-sm sm:w-auto" disabled={isBusy || !selectedPairId || !sourceText.trim()} onClick={() => { void handleAiEnrichment(false); }}>
                {isEnriching ? t.smartAdd.aiWorking : `✦ ${t.smartAdd.aiButton}`}
              </Button>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">{t.smartAdd.aiHint}</p>
              <p className="mt-1 text-xs font-medium text-muted-foreground">{t.smartAdd.aiDisclaimer}</p>
              {aiError && <div className="mt-3 rounded-lg border border-amber-500/35 bg-amber-500/10 p-3 text-xs leading-5 text-amber-800 dark:text-amber-300">{aiError}</div>}
            </div>

            </>}
            {choosing && aiError && <p role="alert" className="text-sm text-destructive">{aiError}</p>}
            {aiSuggestion && (!mobile || needsPartChoice || needsSenseChoice) && (
              <section className="rounded-xl border border-violet-500/25 bg-violet-500/5 p-4">
                {needsPartChoice && <PartOfSpeechChoice disabled={isBusy} onChoose={(part) => { void handleAiEnrichment(false, part); }} />}
                {!needsPartChoice && needsSenseChoice && <SenseChoice key={JSON.stringify(aiSuggestion.senses)} senses={aiSuggestion.senses} disabled={isBusy} onChoose={(sense) => { void handleAiEnrichment(false, aiSuggestion.partOfSpeech, sense); }} />}
                {!mobile && <><div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">✦ {t.smartAdd.aiResultTitle}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{t.smartAdd.confidence}: {aiSuggestion.confidence === 'high' ? t.smartAdd.confidenceHigh : aiSuggestion.confidence === 'medium' ? t.smartAdd.confidenceMedium : t.smartAdd.confidenceLow}</p>
                  </div>
                  <div className="flex w-full gap-2 sm:w-auto">
                    <Button type="button" variant="outline" disabled={isBusy || needsPartChoice || needsSenseChoice} className="min-h-10 flex-1 sm:flex-none" onClick={() => applySuggestion(aiSuggestion, true)}>{t.smartAdd.useAll}</Button>
                    <Button type="button" variant="outline" className="min-h-10 flex-1 sm:flex-none" disabled={isBusy} onClick={() => { void handleAiEnrichment(true); }}>{t.smartAdd.regenerate}</Button>
                  </div>
                </div>
                <div className="mt-3 rounded-lg border bg-background/70 p-3 text-sm">
                  <p><span className="font-semibold">{t.smartAdd.notes}:</span> {aiSuggestion.notes || t.smartAdd.noNotes}</p>
                </div>
                </>}
              </section>
            )}
            </>}

            {showFields && <>
            {!mobile && <>
            {mobile && step === 'review' && <p className="text-xs leading-5 text-muted-foreground">{t.smartAdd.aiDisclaimer}{aiSuggestion?.notes ? ` ${aiSuggestion.notes}` : ''}</p>}
            <div className="space-y-2"><Label htmlFor="quick-target">{targetLanguageName}</Label><Input id="quick-target" value={targetText} onChange={(event) => setTargetText(event.target.value)} placeholder={t.placeholders.targetWord} disabled={isBusy} /></div>
            {(preferences.meaning || mobile) && <div className="space-y-2"><Label htmlFor="quick-meaning">{t.words.meaning} <span className="text-muted-foreground">({t.common.optional})</span></Label><Input id="quick-meaning" value={meaning} onChange={(event) => setMeaning(event.target.value)} placeholder={t.placeholders.meaning} disabled={isBusy} /></div>}

            <OptionalWordFields
              key={mobile ? step : 'desktop'}
              initiallyExpanded={mobile && step === 'review'}
              idPrefix="quick"
              disabled={isBusy}
              partOfSpeech={partOfSpeech}
              onPartOfSpeechChange={setPartOfSpeech}
              transcription={transcription}
              onTranscriptionChange={setTranscription}
              exampleText={exampleText}
              onExampleTextChange={setExampleText}
              exampleTranslation={exampleTranslation}
              onExampleTranslationChange={setExampleTranslation}
              languageDetails={languageDetails}
              onLanguageDetailsChange={setLanguageDetails}
              encounterSource={encounterSource}
              onEncounterSourceChange={setEncounterSource}
              preferences={mobile && step === 'review' ? defaultWordFieldPreferences : preferences}
            />

            </>}
            {mobile && duplicates.length === 0 && <MobileFieldSteps key={step} fields={mobileFields} disabled={isBusy} canSave={Boolean(sourceText.trim() && targetText.trim())} onSave={() => { void saveWord(); }} />}
            {duplicates.length > 0 && (
              <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4">
                <p className="font-semibold">{t.vocabulary.duplicateTitle}</p>
                <p className="mt-1 text-sm text-muted-foreground">{semanticCopy.duplicateDescription}</p>
                <div className="mt-3 grid gap-2">
                  {duplicates.slice(0, mobile ? 1 : 4).map((duplicate) => (
                    <div key={duplicate.wordEntry.id} className="rounded-lg border bg-background/70 p-3 text-sm">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0"><p className="font-medium">{duplicate.wordEntry.source_text} → {duplicate.wordEntry.target_text}</p><p className="mt-1 text-xs text-muted-foreground"><span className={getPairColorStyles(duplicate.pair).text}>{duplicate.pair.name}</span> · {duplicate.topic.name}</p></div>
                        <Link to={`/app/word/${duplicate.wordEntry.id}`} className="text-xs font-semibold text-brand hover:underline">{t.wordDetails.viewDetails} →</Link>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:flex">
                  <Button type="button" className="min-h-11" disabled={isBusy} onClick={() => { void saveWord(true); }}>{t.vocabulary.addAnyway}</Button>
                  <Button type="button" variant="outline" className="min-h-11" onClick={() => handleSourceTextChange('')}>{t.vocabulary.changeWord}</Button>
                </div>
              </div>
            )}

            {!mobile && <Button type="submit" disabled={isBusy || needsPartChoice || needsSenseChoice || !selectedTopicId} className="min-h-12 w-full bg-brand text-brand-foreground hover:bg-brand/90 sm:w-auto">{isSaving ? t.words.adding : `+ ${t.words.addButton}`}</Button>}
            </>}
          </form>
        )}
      </div>
    </main>
  );
}
