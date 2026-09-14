import { useState, type FormEvent } from 'react';

import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createWordEncounter, type WordEncounter } from '@/entities/word-encounter/api';
import { useWordFieldPreferences } from '@/shared/preferences/word-field-preferences';

type CreateWordEncounterFormProps = {
  wordEntryId: string;
  onCreated: (encounter: WordEncounter) => void;
  onCancel: () => void;
  onError: (message: string) => void;
};

export function CreateWordEncounterForm({
  wordEntryId,
  onCreated,
  onCancel,
  onError,
}: CreateWordEncounterFormProps) {
  const { t } = useAppLanguage();
  const { preferences } = useWordFieldPreferences('form');
  const [encounterSource, setEncounterSource] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onError('');

    try {
      setIsSaving(true);
      const encounter = await createWordEncounter(wordEntryId, {
        encounterSource,
      });
      onCreated(encounter);
    } catch (err) {
      onError(err instanceof Error ? err.message : t.errors.createWord);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="vocab-form-card rounded-2xl border p-4 sm:p-6">
      <div>
        <h2 className="text-lg font-semibold sm:text-xl">{t.wordDetails.sawAgain}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{t.wordDetails.sawAgainDescription}</p>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-5">
        {preferences.encounterSource && <div className="space-y-2">
          <Label htmlFor={`encounter-source-${wordEntryId}`}>
            {t.vocabulary.encounterSource} <span className="text-muted-foreground">({t.common.optional})</span>
          </Label>
          <Input
            id={`encounter-source-${wordEntryId}`}
            value={encounterSource}
            onChange={(event) => setEncounterSource(event.target.value)}
            placeholder={t.vocabulary.encounterSourcePlaceholder}
            disabled={isSaving}
          />
        </div>}

        <div className="grid grid-cols-2 gap-2">
          <Button
            type="submit"
            className="min-h-11 w-full bg-brand text-brand-foreground hover:bg-brand/90"
            disabled={isSaving}
          >
            {isSaving ? t.wordDetails.savingEncounter : t.wordDetails.saveEncounter}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="min-h-11 w-full"
            disabled={isSaving}
            onClick={onCancel}
          >
            {t.common.cancel}
          </Button>
        </div>
      </form>
    </section>
  );
}
