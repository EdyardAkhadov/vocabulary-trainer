import { createPortal } from 'react-dom';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { Keyboard } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { getMobilePracticeCopy } from '@/shared/i18n/mobile-practice';
import { getWrittenCopy } from '@/shared/i18n/written-tests';
import { keyboardLayout, editAnswer, extraKeyRows } from './model';

type Props = {
  value: string;
  onChange: (value: string) => void;
  languageCode?: string;
  disabled: boolean;
  hidden?: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
};
export function AnswerKeyboard({
  value,
  onChange,
  languageCode,
  disabled,
  hidden,
  inputRef,
}: Props) {
  const { language } = useAppLanguage(),
    copy = getMobilePracticeCopy(language),
    written = getWrittenCopy(language);
  const layout = keyboardLayout(languageCode);
  const [device, setDevice] = useState(false),
    [shift, setShift] = useState(false),
    [symbols, setSymbols] = useState(false);
  const system = device || !layout;
  const rootRef = useRef<HTMLDivElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const visible = !hidden && !system;
  useEffect(() => {
    if (!visible) return;
    const main = rootRef.current?.closest('main');
    const dock = dockRef.current;
    if (!main || !dock) return;
    const oldPadding = main.style.paddingBottom;
    const oldScrollPadding = main.style.scrollPaddingBottom;
    const measure = () => {
      const height = dock.getBoundingClientRect().height + 16;
      main.style.paddingBottom = `${height}px`;
      main.style.scrollPaddingBottom = `${height}px`;
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(dock);
    return () => {
      observer.disconnect();
      main.style.paddingBottom = oldPadding;
      main.style.scrollPaddingBottom = oldScrollPadding;
    };
  }, [visible]);
  function insert(key: string) {
    if (disabled) return;
    const input = inputRef.current;
    const edited = editAnswer(
      value,
      input?.selectionStart ?? value.length,
      input?.selectionEnd ?? value.length,
      key,
    );
    onChange(edited.value);
    requestAnimationFrame(() => {
      input?.focus({ preventScroll: true });
      input?.setSelectionRange(edited.caret, edited.caret);
    });
  }
  const keyClass =
    'h-11 min-w-0 rounded-lg border border-slate-300/70 bg-background text-base font-medium shadow-[0_2px_0_0_rgba(15,23,42,0.12)] active:translate-y-px active:bg-brand/15 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-brand touch-manipulation dark:border-slate-600';
  const rows = symbols ? ['1234567890', "'-.,?!:;()/", '’“”–@&+%='] : (layout?.rows ?? []);
  const extra = symbols ? '' : (layout?.extra ?? '');
  const dock = (
    <div
      ref={dockRef}
      role="group"
      aria-label={copy.appKeyboard}
      dir="ltr"
      className="fixed inset-x-0 bottom-0 z-50 mx-auto w-full max-w-2xl space-y-1.5 rounded-t-2xl border-t border-brand/15 bg-slate-100 px-1.5 pt-3 shadow-[0_-6px_24px_rgba(15,23,42,0.10)] dark:bg-slate-900"
      style={{ paddingBottom: 'max(10px, env(safe-area-inset-bottom))' }}
    >
      {rows.map((row, i) => (
        <div
          key={i}
          className="grid gap-1 mx-auto"
          style={{
            gridTemplateColumns: `repeat(${[...row].length}, minmax(0,1fr))`,
            width: `${([...row].length / Math.max(...rows.map((row) => [...row].length))) * 100}%`,
          }}
        >
          {[...row].map((char) => {
            const text = shift ? char.toLocaleUpperCase(layout?.language) : char;
            return (
              <button
                type="button"
                key={char}
                disabled={disabled}
                className={keyClass}
                onClick={() => insert(text)}
              >
                {text}
              </button>
            );
          })}
        </div>
      ))}
      {extraKeyRows(extra).map((row, index) => (
        <div key={`extra-${index}`} className="flex justify-center gap-1">
          {[...row].map((char) => {
            const text = shift ? char.toLocaleUpperCase(layout?.language) : char;
            return (
              <button
                type="button"
                key={char}
                disabled={disabled}
                className={`${keyClass} flex-1 max-w-14`}
                onClick={() => insert(text)}
              >
                {text}
              </button>
            );
          })}
        </div>
      ))}
      <div className="grid grid-cols-[1fr_1fr_3fr_1fr] gap-1">
        <button
          type="button"
          disabled={disabled}
          aria-label={copy.shift}
          aria-pressed={shift}
          onClick={() => setShift((v) => !v)}
          className={`${keyClass} ${shift ? 'bg-brand/15 text-brand' : ''}`}
        >
          ⇧
        </button>
        <button
          type="button"
          disabled={disabled}
          aria-label={symbols ? copy.letters : copy.symbols}
          onClick={() => setSymbols((v) => !v)}
          className={`${keyClass} text-xs`}
        >
          {symbols ? 'ABC' : '123'}
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => insert(' ')}
          className={`${keyClass} text-xs`}
        >
          {copy.space}
        </button>
        <button
          type="button"
          disabled={disabled}
          aria-label={copy.backspace}
          onClick={() => insert('Backspace')}
          className={keyClass}
        >
          ⌫
        </button>
      </div>
    </div>
  );
  return (
    <div ref={rootRef} className="space-y-2">
      <div className="flex items-center gap-2">
        <Input
          ref={inputRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label={written.prompt}
          placeholder={written.prompt}
          readOnly={!system}
          inputMode={system ? 'text' : 'none'}
          disabled={disabled}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={2000}
          enterKeyHint="done"
          dir={layout?.language === 'ar' || layout?.language === 'he' ? 'rtl' : 'auto'}
          className="h-12 text-base"
          onKeyDown={(e) => {
            if (system || e.ctrlKey || e.metaKey || e.altKey || e.nativeEvent.isComposing) return;
            if (e.key === 'Backspace' || [...e.key].length === 1) {
              e.preventDefault();
              insert(e.key);
            }
          }}
          onPaste={(e) => {
            if (!system) {
              e.preventDefault();
              insert(e.clipboardData.getData('text'));
            }
          }}
        />
        {!hidden && layout && (
          <button
            type="button"
            disabled={disabled}
            aria-label={system ? copy.appKeyboard : copy.deviceKeyboard}
            title={system ? copy.appKeyboard : copy.deviceKeyboard}
            onClick={() => {
              inputRef.current?.blur();
              setDevice((v) => !v);
            }}
            className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-brand/20 text-brand"
          >
            <Keyboard className="size-5" aria-hidden="true" />
          </button>
        )}
      </div>
      {visible && (typeof document === 'undefined' ? dock : createPortal(dock, document.body))}
    </div>
  );
}
