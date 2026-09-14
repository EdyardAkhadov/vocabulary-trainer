import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { Button } from '@/components/ui/button';
import { wordFormTranslations } from '@/shared/i18n/word-form-translations';

export function PartOfSpeechChoice({ disabled, onChoose }: {
  disabled: boolean;
  onChoose: (part: 'noun' | 'verb') => void;
}) {
  const { language } = useAppLanguage();
  const label = language === 'ru' ? 'Выбери значение: существительное или глагол. После выбора ИИ заполнит поля для него.'
    : language === 'uk' ? 'Обери значення: іменник або дієслово. Після вибору ШІ заповнить відповідні поля.'
      : 'Choose the noun or verb sense. AI will then fill in the matching details.';
  return (
    <fieldset className="my-3 rounded-xl border border-brand/25 bg-brand/5 p-3">
      <legend className="sr-only">{label}</legend>
      <p className="text-sm" role="status">{label}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {(['noun', 'verb'] as const).map((part) => (
          <Button key={part} type="button" variant="outline" disabled={disabled} onClick={() => onChoose(part)}>
            {wordFormTranslations[language].partOfSpeech[part]}
          </Button>
        ))}
      </div>
    </fieldset>
  );
}
