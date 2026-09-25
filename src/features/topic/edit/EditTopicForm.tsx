import { ColorPalettePicker } from '@/features/collection-colors/ColorPalettePicker';
import { normalizePairColorKey, type PairColorKey } from '@/entities/language-pair/colors';
import { useState, type FormEvent } from 'react';

import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { updateTopic, type Topic } from '@/entities/topic/api';

type EditTopicFormProps = {
  topic: Topic;
  onUpdated: (topic: Topic) => void;
  onCancel: () => void;
  onError: (message: string) => void;
  pairColorKey?: number;
};

export function EditTopicForm({
  topic,
  onUpdated,
  onCancel,
  onError,
  pairColorKey,
}: EditTopicFormProps) {
  const { t } = useAppLanguage();
  const [colorKey, setColorKey] = useState<PairColorKey | null>(
    topic.color_key == null ? null : normalizePairColorKey(topic.color_key),
  );
  const [name, setName] = useState(topic.name);
  const [isUpdating, setIsUpdating] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onError('');

    if (!name.trim()) {
      onError(t.validation.topicNameRequired);
      return;
    }

    try {
      setIsUpdating(true);
      const updatedTopic = await updateTopic(topic.id, name.trim(), colorKey);
      onUpdated(updatedTopic);
    } catch (err) {
      onError(err instanceof Error ? err.message : t.errors.updateTopic);
    } finally {
      setIsUpdating(false);
    }
  }

  return (
    <section className="vocab-form-card mt-4 rounded-2xl border p-4 sm:p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold">{t.topics.editTitle}</h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="edit-topic-name">{t.topics.topicName}</Label>
          <Input
            id="edit-topic-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            disabled={isUpdating}
          />
        </div>

        <ColorPalettePicker
          value={colorKey}
          onChange={setColorKey}
          defaultOption="inherit"
          inheritedColor={pairColorKey}
          name={name}
          disabled={isUpdating}
        />

        <div className="grid grid-cols-2 gap-2 sm:flex">
          <Button
            type="submit"
            disabled={isUpdating}
            className="min-h-11 w-full sm:w-auto sm:min-w-32"
          >
            {isUpdating ? t.common.saving : t.common.saveChanges}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="min-h-11 w-full sm:w-auto sm:min-w-32"
            onClick={onCancel}
            disabled={isUpdating}
          >
            {t.common.cancel}
          </Button>
        </div>
      </form>
    </section>
  );
}
