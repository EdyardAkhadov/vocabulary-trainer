import { useId } from 'react';
import { Check } from 'lucide-react';
import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { getPairColorStyles, type PairColorKey } from '@/entities/language-pair/colors';
import { collectionColors } from '@/shared/i18n/collection-colors';
import { cn } from '@/lib/utils';

type Props = {
  value: PairColorKey | null;
  onChange: (value: PairColorKey | null) => void;
  defaultOption?: 'automatic' | 'inherit';
  inheritedColor?: number;
  name?: string;
  disabled?: boolean;
};

export function ColorPalettePicker({
  value,
  onChange,
  defaultOption,
  inheritedColor = 0,
  name,
  disabled,
}: Props) {
  const id = useId();
  const { language } = useAppLanguage();
  const copy = collectionColors[language];
  const preview = getPairColorStyles(value ?? inheritedColor);
  return (
    <fieldset disabled={disabled} className="min-w-0 space-y-3 disabled:opacity-50">
      <legend className="text-sm font-semibold">{copy.title}</legend>
      {defaultOption && (
        <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl bg-muted/40 px-3 text-sm">
          <input
            type="radio"
            name={id}
            checked={value === null}
            onChange={() => onChange(null)}
            className="size-4 shrink-0 accent-blue-600"
          />
          {copy[defaultOption]}
        </label>
      )}
      <div className="grid grid-cols-4 gap-2">
        {copy.names.map((label, index) => {
          const color = getPairColorStyles(index);
          return (
            <label key={index} className="relative min-w-0 cursor-pointer">
              <input
                type="radio"
                name={id}
                aria-label={label}
                checked={value === index}
                onChange={() => onChange(index as PairColorKey)}
                className="peer sr-only"
              />
              <span className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl bg-muted/30 px-1 py-2 peer-checked:bg-brand/10 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand">
                <span
                  className={cn(
                    'flex size-7 items-center justify-center rounded-full text-white',
                    color.dot,
                  )}
                >
                  {value === index && <Check aria-hidden="true" className="size-4 drop-shadow" />}
                </span>
                <span className="w-full break-words text-center text-[11px] leading-tight">
                  {label}
                </span>
              </span>
            </label>
          );
        })}
      </div>
      {(value !== null || defaultOption === 'inherit') && (
        <div className={cn('rounded-xl border-l-4 p-3', preview.border, preview.softBackground)}>
          <p className="text-xs text-muted-foreground">{copy.preview}</p>
          <p className={cn('mt-1 break-words font-semibold', preview.text)}>
            {name?.trim() || (value === null ? copy.inherit : copy.names[value])}
          </p>
        </div>
      )}
    </fieldset>
  );
}
