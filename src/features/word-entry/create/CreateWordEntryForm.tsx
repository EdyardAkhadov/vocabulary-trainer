import { SenseChoice } from '@/entities/ai-enrichment/SenseChoice';
import { CatalogLookup } from '@/features/catalog/CatalogLookup';
import { useCatalogDraft } from '@/features/catalog/useCatalogDraft';
import type { CatalogWord } from '@/features/catalog/api';
import { getCatalogLookupCopy } from '@/shared/i18n/catalog-lookup';
import { getAiChoices } from '@/shared/i18n/ai-choices';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';

import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AiEnrichmentError, enrichWord, type WordEnrichmentSuggestion } from '@/entities/ai-enrichment/api';
import { GrammaticalPartChoice } from '@/entities/ai-enrichment/GrammaticalPartChoice';
import { findLearningWordDuplicates, type DictionaryOccurrence } from '@/entities/dictionary/api';
import { getPairColorStyles } from '@/entities/language-pair/colors';
import { areLanguageDetailsEqual, type LanguageDetail, type WordEntry } from '@/entities/word-entry/api';
import { OptionalWordFields } from '@/features/word-entry/form/OptionalWordFields';
import { vocabularySemantics } from '@/shared/i18n/vocabulary-semantics';
import { WordFieldPreferencesPanel } from '@/shared/preferences/WordFieldPreferencesPanel';
import { useWordFieldPreferences } from '@/shared/preferences/word-field-preferences';
import {
  isEnglishPronunciationLanguage,
  type EnglishPronunciationLocale,
} from '@/shared/speech/pronunciation';
import { PronunciationVariantField } from '@/shared/speech/PronunciationVariantField';

type CreateWordEntryFormProps = {
  pairId: string;
  topicId: string;
  sourceLanguageName: string;
  targetLanguageName: string;
  sourceLanguageCode?: string | null;
  sourceLanguageAiName?: string;
  targetLanguageAiName?: string;
  onCreated: (wordEntry: WordEntry) => void;
  onError: (message: string) => void;
  onCancel?: () => void;
};

export function CreateWordEntryForm({
  pairId,
  topicId,
  sourceLanguageName,
  targetLanguageName,
  sourceLanguageCode = null,
  sourceLanguageAiName = sourceLanguageName,
  targetLanguageAiName = targetLanguageName,
  onCreated,
  onError,
  onCancel,
}: CreateWordEntryFormProps) {
  const { language: appLanguage, t } = useAppLanguage();
  const catalog = useCatalogDraft();
  const { preferences } = useWordFieldPreferences('form');
  const semanticCopy = vocabularySemantics[appLanguage];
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
  const [isCreating, setIsCreating] = useState(false);
  const [isEnriching, setIsEnriching] = useState(false);

  const isBusy = isCreating || isEnriching;
  const isEnglishSource = isEnglishPronunciationLanguage(sourceLanguageCode, sourceLanguageAiName);

  function applyCatalog(word: CatalogWord) {
    catalog.select(word.id);
    setSourceText(word.source_text);
    setTargetText(word.target_text);
    setMeaning(word.meaning);
    setPartOfSpeech(word.part_of_speech);
    setTranscription(word.transcription ?? '');
    if (word.pronunciation_locale === 'en-GB' || word.pronunciation_locale === 'en-US') setPronunciationLocale(word.pronunciation_locale);
    setExampleText(word.example_text);
    setExampleTranslation(word.example_translation);
    setLanguageDetails([]);
    setAiSuggestion(null);
    setAiError(null);
    setDuplicates([]);
  }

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
    if (!sourceText.trim()) {
      setAiError(t.validation.fillAllFields);
      return;
    }

    setAiError(null);
    onError('');

    try {
      setIsEnriching(true);
      const suggestion = await enrichWord({
        sourceLanguageCode,
        preferredPartOfSpeech,
        preferredSense,
        sourceText,
        sourceLanguage: sourceLanguageAiName,
        targetLanguage: targetLanguageAiName,
        contextText,
        pronunciationLocale: isEnglishSource ? pronunciationLocale : null,
        regenerate,
      });

      setAiSuggestion(suggestion);
      applySuggestion(suggestion, true);
    } catch (err) {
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

  function resetForm() {
    catalog.select(null);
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
  }

  async function createCurrentWord(skipDuplicateCheck = false) {
    if (needsPartChoice || needsSenseChoice) return;
    onError('');

    if (!sourceText.trim() || !targetText.trim()) {
      onError(t.validation.bothWordsRequired);
      return;
    }

    try {
      setIsCreating(true);

      if (!skipDuplicateCheck) {
        const existing = await findLearningWordDuplicates(pairId, sourceText);

        if (existing.length > 0) {
          setDuplicates(existing);
          return;
        }
      }

      const wordEntry = await catalog.save(topicId, {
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

      onCreated(wordEntry);
      resetForm();
    } catch (err) {
      onError(err instanceof Error ? err.message : t.errors.createWord);
    } finally {
      setIsCreating(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await createCurrentWord();
  }

  return (
    <section className="vocab-form-card rounded-2xl border p-4 sm:p-6">
      <div className="mb-6">
        <h2 className="text-xl font-semibold">{t.words.addTitle}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{t.words.addDescription}</p>
      </div>

      <WordFieldPreferencesPanel scope="form" className="mb-5" />

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">{getAiChoices(appLanguage).inputHint}</p>
          <Label htmlFor="source-word">{sourceLanguageName}</Label>
          <Input
            id="source-word"
            value={sourceText}
            onChange={(event) => handleSourceTextChange(event.target.value)}
            placeholder={t.placeholders.sourceWord}
            disabled={isBusy}
            autoFocus
          />
        </div>

        {isEnglishSource && preferences.transcription && (
          <PronunciationVariantField
            idPrefix="word-create-pronunciation"
            value={pronunciationLocale}
            onChange={setPronunciationLocale}
            disabled={isBusy}
          />
        )}

        <CatalogLookup pairId={pairId} query={sourceText} disabled={isBusy} onChoose={applyCatalog} />
        {catalog.entryId && <p role="status" className="rounded-xl bg-brand/5 p-3 text-sm">{getCatalogLookupCopy(appLanguage).applied}</p>}

        <div className="rounded-xl border border-brand/20 bg-brand/5 p-3.5 sm:p-4">
          <Button
            type="button"
            variant="brand"
            className="min-h-12 w-full text-sm sm:w-auto"
            disabled={isBusy || !sourceText.trim()}
            onClick={() => { void handleAiEnrichment(false); }}
          >
            {isEnriching ? t.smartAdd.aiWorking : `✦ ${t.smartAdd.aiButton}`}
          </Button>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">{t.smartAdd.aiHint}</p>
          <p className="mt-1 text-xs font-medium text-muted-foreground">{t.smartAdd.aiDisclaimer}</p>
          {aiError && (
            <div className="mt-3 rounded-lg border border-amber-500/35 bg-amber-500/10 p-3 text-xs leading-5 text-amber-800 dark:text-amber-300">
              {aiError}
            </div>
          )}
        </div>

        {aiSuggestion && (
          <section className="rounded-xl border border-violet-500/25 bg-violet-500/5 p-4">
            {needsPartChoice && <GrammaticalPartChoice parts={aiSuggestion.availableParts} disabled={isBusy} onChoose={(part) => { void handleAiEnrichment(false, part); }} />}
                {!needsPartChoice && needsSenseChoice && <SenseChoice senses={aiSuggestion.senses} disabled={isBusy} onChoose={(sense) => { void handleAiEnrichment(false, aiSuggestion.partOfSpeech, sense); }} />}
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold">✦ {t.smartAdd.aiResultTitle}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {t.smartAdd.confidence}: {aiSuggestion.confidence === 'high'
                    ? t.smartAdd.confidenceHigh
                    : aiSuggestion.confidence === 'medium'
                      ? t.smartAdd.confidenceMedium
                      : t.smartAdd.confidenceLow}
                </p>
              </div>
              <div className="flex w-full gap-2 sm:w-auto">
                <Button type="button" variant="outline" disabled={isBusy || needsPartChoice || needsSenseChoice} className="min-h-10 flex-1 sm:flex-none" onClick={() => applySuggestion(aiSuggestion, true)}>
                  {t.smartAdd.useAll}
                </Button>
                <Button type="button" variant="outline" className="min-h-10 flex-1 sm:flex-none" disabled={isBusy} onClick={() => { void handleAiEnrichment(true); }}>
                  {t.smartAdd.regenerate}
                </Button>
              </div>
            </div>
            <div className="mt-3 rounded-lg border bg-background/70 p-3 text-sm">
              <p><span className="font-semibold">{t.smartAdd.notes}:</span> {aiSuggestion.notes || t.smartAdd.noNotes}</p>
            </div>
          </section>
        )}

        <div className="space-y-2">
          <Label htmlFor="target-word">{targetLanguageName}</Label>
          <Input id="target-word" value={targetText} onChange={(event) => setTargetText(event.target.value)} placeholder={t.placeholders.targetWord} disabled={isBusy} />
        </div>

        {preferences.meaning && <div className="space-y-2">
          <Label htmlFor="word-meaning">{t.words.meaning}<span className="ml-1 text-muted-foreground">({t.common.optional})</span></Label>
          <Input id="word-meaning" value={meaning} onChange={(event) => setMeaning(event.target.value)} placeholder={t.placeholders.meaning} disabled={isBusy} />
        </div>}

        <OptionalWordFields
          idPrefix="word-create"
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
          preferences={preferences}
        />

        {duplicates.length > 0 && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4">
            <p className="font-semibold">{t.vocabulary.duplicateTitle}</p>
            <p className="mt-1 text-sm text-muted-foreground">{semanticCopy.duplicateDescription}</p>
            <div className="mt-3 grid gap-2">
              {duplicates.slice(0, 3).map((duplicate) => (
                <div key={duplicate.wordEntry.id} className="rounded-lg border bg-background/70 p-3 text-sm">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-medium">{duplicate.wordEntry.source_text} → {duplicate.wordEntry.target_text}</p>
                      <p className="mt-1 text-xs text-muted-foreground"><span className={getPairColorStyles(duplicate.pair).text}>{duplicate.pair.name}</span> · {duplicate.topic.name}</p>
                    </div>
                    <Link to={`/app/word/${duplicate.wordEntry.id}`} className="text-xs font-semibold text-brand hover:underline">
                      {t.wordDetails.viewDetails} →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <Button type="button" className="min-h-11 bg-brand text-brand-foreground hover:bg-brand/90" disabled={isBusy} onClick={() => { void createCurrentWord(true); }}>{t.vocabulary.addAnyway}</Button>
              <Button type="button" variant="outline" className="min-h-11" disabled={isBusy} onClick={() => handleSourceTextChange('')}>{t.vocabulary.changeWord}</Button>
            </div>
          </div>
        )}

        <div className={onCancel ? "grid grid-cols-2 gap-2" : ""}>
          <Button type="submit" disabled={isBusy || needsPartChoice || needsSenseChoice} className="min-h-11 w-full bg-brand text-brand-foreground shadow-sm hover:bg-brand/90">
            {isCreating ? t.words.adding : t.words.addButton}
          </Button>

          {onCancel && (
            <Button type="button" variant="outline" className="min-h-11 w-full" onClick={onCancel} disabled={isBusy}>
              {t.common.cancel}
            </Button>
          )}
        </div>
      </form>
    </section>
  );
}
