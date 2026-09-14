import { useState, type FormEvent } from 'react';

import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { updateWordEntry, type LanguageDetail, type WordEntry } from '@/entities/word-entry/api';
import { OptionalWordFields } from '@/features/word-entry/form/OptionalWordFields';
import { WordFieldPreferencesPanel } from '@/shared/preferences/WordFieldPreferencesPanel';
import { useWordFieldPreferences } from '@/shared/preferences/word-field-preferences';
import {
  isEnglishPronunciationLanguage,
  type EnglishPronunciationLocale,
} from '@/shared/speech/pronunciation';
import { PronunciationVariantField } from '@/shared/speech/PronunciationVariantField';

type EditWordEntryFormProps = {
  wordEntry: WordEntry;
  sourceLanguageName: string;
  targetLanguageName: string;
  sourceLanguageCode?: string | null;
  onUpdated: (wordEntry: WordEntry) => void;
  onCancel: () => void;
  onError: (message: string) => void;
};

export function EditWordEntryForm({ wordEntry, sourceLanguageName, targetLanguageName, sourceLanguageCode = null, onUpdated, onCancel, onError }: EditWordEntryFormProps) {
  const { t } = useAppLanguage();
  const { preferences } = useWordFieldPreferences('form');
  const [sourceText, setSourceText] = useState(wordEntry.source_text);
  const [targetText, setTargetText] = useState(wordEntry.target_text);
  const [meaning, setMeaning] = useState(wordEntry.meaning ?? '');
  const [contextText] = useState(wordEntry.context_text ?? '');
  const [encounterSource, setEncounterSource] = useState(wordEntry.encounter_source ?? '');
  const [partOfSpeech, setPartOfSpeech] = useState(wordEntry.part_of_speech ?? '');
  const [transcription, setTranscription] = useState(wordEntry.transcription ?? '');
  const [pronunciationLocale, setPronunciationLocale] = useState<EnglishPronunciationLocale>(
    wordEntry.pronunciation_locale ?? 'en-GB',
  );
  const [exampleText, setExampleText] = useState(wordEntry.example_text ?? '');
  const [exampleTranslation, setExampleTranslation] = useState(wordEntry.example_translation ?? '');
  const [languageDetails, setLanguageDetails] = useState<LanguageDetail[]>(wordEntry.language_details ?? []);
  const [isUpdating, setIsUpdating] = useState(false);
  const isEnglishSource = isEnglishPronunciationLanguage(sourceLanguageCode, sourceLanguageName);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onError('');

    if (!sourceText.trim() || !targetText.trim()) {
      onError(t.validation.bothWordsRequired);
      return;
    }

    try {
      setIsUpdating(true);
      const updatedWordEntry = await updateWordEntry(
        wordEntry.id,
        sourceText,
        targetText,
        meaning,
        contextText,
        encounterSource,
        partOfSpeech,
        transcription,
        exampleText,
        exampleTranslation,
        languageDetails,
        isEnglishSource ? pronunciationLocale : null,
      );
      onUpdated(updatedWordEntry);
    } catch (err) {
      onError(err instanceof Error ? err.message : t.errors.updateWord);
    } finally {
      setIsUpdating(false);
    }
  }

  return (
    <section className="vocab-form-card mt-4 rounded-2xl border p-4 sm:p-6">
      <div className="mb-6"><h3 className="text-lg font-semibold">{t.words.editTitle}</h3></div>
      <WordFieldPreferencesPanel scope="form" className="mb-5" />
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor={`edit-source-${wordEntry.id}`}>{sourceLanguageName}</Label>
          <Input id={`edit-source-${wordEntry.id}`} value={sourceText} onChange={(event) => setSourceText(event.target.value)} disabled={isUpdating} />
        </div>
        {isEnglishSource && preferences.transcription && (
          <PronunciationVariantField
            idPrefix={`word-edit-pronunciation-${wordEntry.id}`}
            value={pronunciationLocale}
            onChange={setPronunciationLocale}
            disabled={isUpdating}
          />
        )}
        {preferences.meaning && <div className="space-y-2">
          <Label htmlFor={`edit-target-${wordEntry.id}`}>{targetLanguageName}</Label>
          <Input id={`edit-target-${wordEntry.id}`} value={targetText} onChange={(event) => setTargetText(event.target.value)} disabled={isUpdating} />
        </div>}
        <div className="space-y-2">
          <Label htmlFor={`edit-meaning-${wordEntry.id}`}>{t.words.meaning}<span className="ml-1 text-muted-foreground">({t.common.optional})</span></Label>
          <Input id={`edit-meaning-${wordEntry.id}`} value={meaning} onChange={(event) => setMeaning(event.target.value)} placeholder={t.placeholders.meaning} disabled={isUpdating} />
        </div>

        <OptionalWordFields
          idPrefix={`edit-${wordEntry.id}`}
          disabled={isUpdating}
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

        <div className="grid grid-cols-2 gap-2">
          <Button type="submit" disabled={isUpdating} className="min-h-11 w-full">{isUpdating ? t.common.saving : t.common.saveChanges}</Button>
          <Button type="button" variant="outline" className="min-h-11 w-full" onClick={onCancel} disabled={isUpdating}>{t.common.cancel}</Button>
        </div>
      </form>
    </section>
  );
}
