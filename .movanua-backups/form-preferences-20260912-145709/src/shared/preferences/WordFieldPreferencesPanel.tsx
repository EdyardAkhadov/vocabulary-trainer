import { Check, Settings2 } from 'lucide-react';
import { useState } from 'react';

import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { getWordListCopy } from '@/shared/i18n/word-list-translations';
import { wordFormTranslations } from '@/shared/i18n/word-form-translations';
import {
  useWordFieldPreferences,
  type WordFieldPreferenceKey,
} from '@/shared/preferences/word-field-preferences';

type WordFieldPreferencesPanelProps = {
  className?: string;
};

export function WordFieldPreferencesPanel({ className }: WordFieldPreferencesPanelProps) {
  const { language, t } = useAppLanguage();
  const copy = getWordListCopy(language);
  const wordFormCopy = wordFormTranslations[language];
  const { preferences, setPreference, resetPreferences } = useWordFieldPreferences();
  const [isOpen, setIsOpen] = useState(false);

  const items: { key: WordFieldPreferenceKey; label: string }[] = [
    { key: 'transcription', label: wordFormCopy.transcription },
    { key: 'meaning', label: t.words.meaning },
    { key: 'partOfSpeech', label: t.smartAdd.partOfSpeech },
    { key: 'examples', label: copy.examples },
    { key: 'languageDetails', label: copy.languageDetails },
    { key: 'encounterSource', label: t.vocabulary.encounterSource },
  ];

  return (
    <div className={cn('rounded-xl border border-brand/15 bg-brand/[0.035]', className)}>
      <button
        type="button"
        className="flex min-h-11 w-full items-center justify-between gap-3 px-3.5 text-left text-sm font-semibold transition-colors hover:bg-brand/[0.05]"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
      >
        <span className="flex min-w-0 items-center gap-2">
          <Settings2 className="size-4 shrink-0 text-brand" aria-hidden="true" />
          <span className="truncate">{copy.customizeFields}</span>
        </span>
        <span className="text-xs font-normal text-muted-foreground">{isOpen ? '−' : '+'}</span>
      </button>

      {isOpen && (
        <div className="vocab-pop-in border-t border-brand/10 p-3.5">
          <p className="text-xs leading-5 text-muted-foreground">{copy.customizeFieldsDescription}</p>
          <p className="mt-1 text-xs font-medium text-foreground/75">{copy.alwaysVisible}</p>

          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {items.map((item) => {
              const isEnabled = preferences[item.key];

              return (
                <button
                  key={item.key}
                  type="button"
                  role="switch"
                  aria-checked={isEnabled}
                  className={cn(
                    'flex min-h-10 items-center gap-2 rounded-lg border px-3 text-left text-sm transition-colors',
                    isEnabled
                      ? 'border-brand/30 bg-brand/10 font-medium text-foreground'
                      : 'bg-background/70 text-muted-foreground hover:bg-muted/60',
                  )}
                  onClick={() => setPreference(item.key, !isEnabled)}
                >
                  <span className={cn(
                    'flex size-5 shrink-0 items-center justify-center rounded-md border',
                    isEnabled ? 'border-brand bg-brand text-brand-foreground' : 'bg-background',
                  )}>
                    {isEnabled && <Check className="size-3.5" aria-hidden="true" />}
                  </span>
                  {item.label}
                </button>
              );
            })}
          </div>

          <Button type="button" variant="ghost" size="sm" className="mt-3" onClick={resetPreferences}>
            {copy.reset}
          </Button>
        </div>
      )}
    </div>
  );
}
