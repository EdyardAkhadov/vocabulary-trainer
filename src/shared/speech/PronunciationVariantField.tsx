import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { cn } from '@/lib/utils';
import { pronunciationVariantTranslations } from '@/shared/i18n/pronunciation-variant-translations';
import type { EnglishPronunciationLocale } from './pronunciation';

type PronunciationVariantFieldProps = {
  idPrefix: string;
  value: EnglishPronunciationLocale;
  onChange: (value: EnglishPronunciationLocale) => void;
  disabled?: boolean;
  className?: string;
};

const options: Array<{
  value: EnglishPronunciationLocale;
  flag: string;
  labelKey: 'british' | 'american';
  shortKey: 'britishShort' | 'americanShort';
}> = [
  { value: 'en-GB', flag: '🇬🇧', labelKey: 'british', shortKey: 'britishShort' },
  { value: 'en-US', flag: '🇺🇸', labelKey: 'american', shortKey: 'americanShort' },
];

export function PronunciationVariantField({
  idPrefix,
  value,
  onChange,
  disabled = false,
  className,
}: PronunciationVariantFieldProps) {
  const { language } = useAppLanguage();
  const copy = pronunciationVariantTranslations[language];

  return (
    <fieldset className={cn('rounded-xl border border-brand/20 bg-brand/[0.045] p-3.5', className)}>
      <legend className="sr-only">{copy.title}</legend>
      <div>
        <p className="text-sm font-semibold">{copy.title}</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">{copy.hint}</p>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-background/75 p-1 shadow-inner ring-1 ring-border/70">
        {options.map((option) => {
          const selected = option.value === value;

          return (
            <button
              key={option.value}
              id={`${idPrefix}-${option.value}`}
              type="button"
              disabled={disabled}
              aria-pressed={selected}
              className={cn(
                'flex min-h-11 items-center justify-center gap-2 rounded-lg px-2 text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50',
                selected
                  ? 'border border-brand/45 bg-brand/10 text-brand shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand),transparent_75%)]'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
              onClick={() => onChange(option.value)}
            >
              <span className="text-base" aria-hidden="true">{option.flag}</span>
              <span className="sm:hidden">{copy[option.shortKey]}</span>
              <span className="hidden sm:inline">{copy[option.labelKey]}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

type PronunciationLocaleBadgeProps = {
  locale: EnglishPronunciationLocale | null;
  className?: string;
};

export function PronunciationLocaleBadge({ locale, className }: PronunciationLocaleBadgeProps) {
  const { language } = useAppLanguage();
  const copy = pronunciationVariantTranslations[language];
  const label = locale === 'en-GB'
    ? copy.britishShort
    : locale === 'en-US'
      ? copy.americanShort
      : copy.automatic;
  const title = locale === 'en-GB'
    ? copy.british
    : locale === 'en-US'
      ? copy.american
      : copy.automatic;

  return (
    <span
      className={cn(
        'inline-flex h-6 shrink-0 items-center rounded-full border border-brand/20 bg-brand/[0.08] px-2 text-[10px] font-bold tracking-wide text-brand',
        className,
      )}
      title={title}
    >
      {label}
    </span>
  );
}
