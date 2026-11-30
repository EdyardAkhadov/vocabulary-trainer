import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { Button } from '@/components/ui/button';
import { wordFormTranslations, type PartOfSpeechValue } from '@/shared/i18n/word-form-translations';

export function GrammaticalPartChoice({ parts, disabled, onChoose }: {
  parts: PartOfSpeechValue[];
  disabled: boolean;
  onChoose: (part: PartOfSpeechValue) => void;
}) {
  const { language, t } = useAppLanguage();
  const label = t.smartAdd.partOfSpeech;
  return (
    <fieldset className="my-3 rounded-xl border border-brand/25 bg-brand/5 p-3">
      <legend className="sr-only">{label}</legend>
      <p className="text-sm" role="status">{label}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {parts.map((part) => (
          <Button key={part} type="button" variant="outline" disabled={disabled} onClick={() => onChoose(part)}>
            {wordFormTranslations[language].partOfSpeech[part]}
          </Button>
        ))}
      </div>
    </fieldset>
  );
}
