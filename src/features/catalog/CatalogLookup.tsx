import { useRef, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { Button } from '@/components/ui/button';
import { getCatalogLookupCopy } from '@/shared/i18n/catalog-lookup';
import { wordFormTranslations, type PartOfSpeechValue } from '@/shared/i18n/word-form-translations';
import { searchCatalogWords, type CatalogSearch, type CatalogWord } from './api';
import { useMobileLayout } from '@/shared/ui/use-mobile-layout';

export function CatalogLookup({
  pairId,
  query,
  disabled,
  onChoose,
  onExpandedChange,
}: {
  pairId: string;
  query: string;
  disabled: boolean;
  onChoose: (word: CatalogWord) => void;
  onExpandedChange?: (open: boolean) => void;
}) {
  const { language, t } = useAppLanguage();
  const copy = getCatalogLookupCopy(language);
  const pageSize = useMobileLayout() ? 1 : 3;
  const key = JSON.stringify([pairId, query.trim()]);
  const sequence = useRef(0);
  const [result, setResult] = useState<{
    key: string;
    status: 'loading' | 'error' | 'ready';
    data?: CatalogSearch;
    page: number;
  } | null>(null);
  const current = result?.key === key ? result : null;
  const words = current?.data?.words ?? [];
  const page = Math.min(current?.page ?? 0, Math.max(0, Math.ceil(words.length / pageSize) - 1));
  async function search() {
    if (disabled || !pairId || !query.trim() || query.trim().length > 120) return;
    const request = ++sequence.current;
    onExpandedChange?.(true);
    setResult({ key, status: 'loading', page: 0 });
    try {
      const data = await searchCatalogWords(pairId, query);
      if (request === sequence.current) setResult({ key, status: 'ready', data, page: 0 });
    } catch {
      if (request === sequence.current) setResult({ key, status: 'error', page: 0 });
    }
  }
  return (
    <section className="space-y-2">
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          className="min-h-11 flex-1 gap-2 text-brand sm:flex-none"
          disabled={
            disabled ||
            !pairId ||
            !query.trim() ||
            query.trim().length > 120 ||
            current?.status === 'loading'
          }
          onClick={() => void search()}
        >
          <BookOpen className="size-4" />
          {current?.status === 'loading' ? t.common.loading : copy.search}
        </Button>
        {current && (
          <Button
            type="button"
            variant="ghost"
            className="min-h-11"
            aria-label={t.common.cancel}
            disabled={disabled}
            onClick={() => {
              sequence.current++;
              setResult(null);
              onExpandedChange?.(false);
            }}
          >
            <X />
          </Button>
        )}
      </div>
      {!current && <p className="text-xs leading-relaxed text-muted-foreground">{copy.hint}</p>}
      {current?.status === 'error' && (
        <p role="alert" className="text-sm text-muted-foreground">
          {copy.error}
        </p>
      )}
      {current?.status === 'ready' &&
        (words.length ? (
          <div className="space-y-2 rounded-xl bg-brand/5 p-3">
            <h3 className="text-sm font-semibold">{copy.choose}</h3>
            <p className="text-xs text-muted-foreground">{copy.replace}</p>
            <div className="grid gap-2">
              {words.slice(page * pageSize, page * pageSize + pageSize).map((word) => (
                <button
                  key={word.id}
                  type="button"
                  disabled={disabled}
                  className="min-h-11 rounded-xl border border-brand/15 bg-background p-3 text-start hover:border-brand/50 focus-visible:outline-2 focus-visible:outline-brand disabled:opacity-50"
                  onClick={() => {
                    setResult(null);
                    onExpandedChange?.(false);
                    onChoose(word);
                  }}
                >
                  <span className="block text-sm font-semibold">
                    <bdi>{word.source_text}</bdi> → <bdi>{word.target_text}</bdi>
                  </span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    {wordFormTranslations[language].partOfSpeech[
                      word.part_of_speech as PartOfSpeechValue
                    ] ?? word.part_of_speech}
                    {word.pronunciation_locale ? ` · ${word.pronunciation_locale}` : ''}
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed">{word.meaning}</span>
                </button>
              ))}
            </div>
            {words.length > pageSize && (
              <div className="flex items-center justify-between gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  className="min-h-11"
                  aria-label={copy.previous}
                  disabled={disabled || page === 0}
                  onClick={() => setResult(current && { ...current, page: page - 1 })}
                >
                  <ChevronLeft />
                </Button>
                <span className="text-xs text-muted-foreground">
                  {page + 1} / {Math.ceil(words.length / pageSize)}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  className="min-h-11"
                  aria-label={copy.more}
                  disabled={disabled || (page + 1) * pageSize >= words.length}
                  onClick={() => setResult(current && { ...current, page: page + 1 })}
                >
                  <ChevronRight />
                </Button>
              </div>
            )}
          </div>
        ) : (
          <p role="status" className="rounded-xl bg-muted/40 p-3 text-sm">
            {current.data?.supported ? copy.empty : copy.unavailable}
          </p>
        ))}
    </section>
  );
}
