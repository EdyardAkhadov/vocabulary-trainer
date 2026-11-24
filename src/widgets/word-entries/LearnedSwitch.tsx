type Props = {
  compact?: boolean;
  checked: boolean;
  disabled: boolean;
  label: string;
  word: string;
  onToggle: () => void;
};

export function LearnedSwitch({ checked, disabled, label, word, onToggle, compact = false }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label + ' (' + word + ')'}
      disabled={disabled}
      onClick={onToggle}
      className={`pointer-events-auto inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg text-sm font-medium focus-visible:outline-2 focus-visible:outline-brand disabled:opacity-60 ${compact ? '' : 'col-span-2 sm:col-span-1'}`}
    >
      {!compact && <span>{label}</span>}
      <span aria-hidden="true" className={`flex h-6 w-10 shrink-0 items-center rounded-full px-0.5 motion-safe:transition-colors ${checked ? 'bg-[#15815d]' : 'bg-[#bac6d2]'}`}>
        <span className={`size-5 rounded-full bg-white shadow-sm motion-safe:transition-transform ${checked ? 'translate-x-4' : ''}`} />
      </span>
    </button>
  );
}
