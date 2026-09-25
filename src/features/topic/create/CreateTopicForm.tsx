import { ColorPalettePicker } from '@/features/collection-colors/ColorPalettePicker';
import { type PairColorKey } from '@/entities/language-pair/colors';
import { useState, type FormEvent } from 'react';

import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createTopic, findTopicNameDuplicate, type Topic } from '@/entities/topic/api';
import { duplicateNameCopy } from '@/shared/i18n/duplicate-name-copy';

type CreateTopicFormProps = {
  languagePairId: string;
  onCreated: (topic: Topic) => void;
  onError: (message: string) => void;
  pairColorKey?: number;
  onCancel?: () => void;
};

export function CreateTopicForm({
  languagePairId,
  onCreated,
  onError,
  onCancel,
  pairColorKey,
}: CreateTopicFormProps) {
  const { language: appLanguage, t } = useAppLanguage();
  const duplicateCopy = duplicateNameCopy[appLanguage];
  const [colorKey, setColorKey] = useState<PairColorKey | null>(null);
  const [name, setName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [duplicateTopic, setDuplicateTopic] = useState<Topic | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onError('');

    if (!name.trim()) {
      onError(t.validation.topicNameRequired);
      return;
    }

    try {
      setIsCreating(true);
      const trimmedName = name.trim();
      const duplicateStillMatches =
        duplicateTopic &&
        duplicateTopic.name.trim().replace(/\s+/g, ' ').toLocaleLowerCase() ===
          trimmedName.replace(/\s+/g, ' ').toLocaleLowerCase();

      if (!duplicateStillMatches) {
        const existingTopic = await findTopicNameDuplicate(languagePairId, trimmedName);

        if (existingTopic) {
          setDuplicateTopic(existingTopic);
          return;
        }
      }

      const topic = await createTopic(languagePairId, trimmedName, colorKey);
      onCreated(topic);
      setName('');
      setColorKey(null);
      setDuplicateTopic(null);
    } catch (err) {
      onError(err instanceof Error ? err.message : t.errors.createTopic);
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <section className="vocab-form-card rounded-2xl border p-4 sm:p-6">
      <div className="mb-6">
        <h2 className="text-xl font-semibold">{t.topics.createTitle}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{t.topics.createDescription}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="topic-name">{t.topics.topicName}</Label>
          <Input
            id="topic-name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setDuplicateTopic(null);
            }}
            placeholder={t.topics.placeholder}
            disabled={isCreating}
          />

          {duplicateTopic && (
            <div className="rounded-lg border border-amber-500/35 bg-amber-500/10 p-3 text-sm">
              <p className="font-semibold text-amber-800 dark:text-amber-300">
                {duplicateCopy.topicTitle}
              </p>
              <p className="mt-1 text-muted-foreground">{duplicateCopy.topicDescription}</p>
              <p className="mt-2 font-medium">{duplicateTopic.name}</p>
            </div>
          )}
        </div>

        <ColorPalettePicker
          value={colorKey}
          onChange={setColorKey}
          defaultOption="inherit"
          inheritedColor={pairColorKey}
          name={name}
          disabled={isCreating}
        />

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            type="submit"
            disabled={isCreating}
            className="min-h-11 w-full bg-brand text-brand-foreground shadow-sm hover:bg-brand/90 sm:flex-1"
          >
            {isCreating
              ? t.topics.creating
              : duplicateTopic
                ? duplicateCopy.createAnyway
                : t.topics.createButton}
          </Button>

          {onCancel && (
            <Button
              type="button"
              variant="outline"
              className="min-h-11 w-full sm:w-auto"
              onClick={onCancel}
              disabled={isCreating}
            >
              {t.common.cancel}
            </Button>
          )}
        </div>
      </form>
    </section>
  );
}
