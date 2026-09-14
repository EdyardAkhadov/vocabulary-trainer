import { useMemo, useState } from 'react';
import { ChevronDown, SlidersHorizontal } from 'lucide-react';

import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getWordListCopy } from '@/shared/i18n/word-list-translations';
import { partOfSpeechValues, wordFormTranslations } from '@/shared/i18n/word-form-translations';
import { WordFieldPreferencesPanel } from '@/shared/preferences/WordFieldPreferencesPanel';
import type { WordSort, WordStatusFilter } from '@/shared/word-list/word-list-utils';

type WordListControlsProps = {
  search: string;
  onSearchChange: (value: string) => void;
  sort: WordSort;
  onSortChange: (value: WordSort) => void;
  partOfSpeech: string;
  onPartOfSpeechChange: (value: string) => void;
  status?: WordStatusFilter;
  onStatusChange?: (value: WordStatusFilter) => void;
  resultCount?: number;
  totalCount?: number;
};

export function WordListControls({
  search,
  onSearchChange,
  sort,
  onSortChange,
  partOfSpeech,
  onPartOfSpeechChange,
  status,
  onStatusChange,
  resultCount,
  totalCount,
}: WordListControlsProps) {
  const { language, t } = useAppLanguage();
  const copy = getWordListCopy(language);
  const wordFormCopy = wordFormTranslations[language];
  const [filtersOpen, setFiltersOpen] = useState(false);

  const sortItems = useMemo(() => [
    { value: 'newest', label: copy.newest },
    { value: 'oldest', label: copy.oldest },
    { value: 'source-asc', label: copy.sourceAsc },
    { value: 'source-desc', label: copy.sourceDesc },
    { value: 'translation-asc', label: copy.translationAsc },
    { value: 'translation-desc', label: copy.translationDesc },
  ], [copy]);

  const partOfSpeechItems = useMemo(() => [
    { value: 'all', label: copy.allPartsOfSpeech },
    ...partOfSpeechValues.map((value) => ({ value, label: wordFormCopy.partOfSpeech[value] })),
  ], [copy.allPartsOfSpeech, wordFormCopy.partOfSpeech]);

  const activeFilterCount = Number(sort !== 'newest')
    + Number(partOfSpeech !== 'all')
    + Number(Boolean(status && status !== 'all'));

  return (
    <section className="rounded-2xl border bg-card p-3.5 shadow-sm sm:p-4">
      <div className="flex items-center gap-2">
        <Input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={t.vocabulary.searchPlaceholder}
          aria-label={t.vocabulary.search}
          className="min-w-0 flex-1"
        />

        <Button
          type="button"
          variant="outline"
          className="shrink-0 gap-1.5 px-3"
          aria-expanded={filtersOpen}
          aria-controls="word-list-filters"
          onClick={() => setFiltersOpen((open) => !open)}
        >
          <SlidersHorizontal aria-hidden="true" />
          <span>{copy.filters}</span>
          {activeFilterCount > 0 && (
            <span className="inline-flex size-5 items-center justify-center rounded-full bg-brand text-[10px] font-bold text-brand-foreground">
              {activeFilterCount}
            </span>
          )}
          <ChevronDown
            aria-hidden="true"
            className={filtersOpen ? 'rotate-180 transition-transform' : 'transition-transform'}
          />
        </Button>
      </div>

      {filtersOpen && (
        <div id="word-list-filters" className="vocab-pop-in mt-3 rounded-xl border border-brand/15 bg-brand/[0.035] p-3">
          <div className="grid gap-2 sm:grid-cols-2">
            <Select items={sortItems} value={sort} onValueChange={(value) => value && onSortChange(value as WordSort)}>
              <SelectTrigger className="w-full bg-background" aria-label={copy.sortBy}><SelectValue /></SelectTrigger>
              <SelectContent>
                {sortItems.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}
              </SelectContent>
            </Select>

            <Select items={partOfSpeechItems} value={partOfSpeech} onValueChange={(value) => onPartOfSpeechChange(value ?? 'all')}>
              <SelectTrigger className="w-full bg-background" aria-label={copy.partOfSpeech}><SelectValue /></SelectTrigger>
              <SelectContent>
                {partOfSpeechItems.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {status && onStatusChange && (
            <div className="mt-2 grid grid-cols-3 gap-2">
              <Button type="button" variant="choice" aria-pressed={status === 'all'} onClick={() => onStatusChange('all')}>{t.vocabulary.all}</Button>
              <Button type="button" variant="choice" aria-pressed={status === 'learning'} onClick={() => onStatusChange('learning')}>{t.vocabulary.learningOnly}</Button>
              <Button type="button" variant="choice" aria-pressed={status === 'learned'} onClick={() => onStatusChange('learned')}>{t.vocabulary.learnedOnly}</Button>
            </div>
          )}

          <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            {typeof resultCount === 'number' && typeof totalCount === 'number' && (
              <p className="text-xs text-muted-foreground">{resultCount} / {totalCount}</p>
            )}
            <WordFieldPreferencesPanel className="w-full sm:ml-auto sm:max-w-sm" />
          </div>
        </div>
      )}
    </section>
  );
}
