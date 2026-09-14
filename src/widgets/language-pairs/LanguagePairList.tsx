import { useMemo, useState } from 'react';
import { Link } from 'react-router';

import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { LanguagePair } from '@/entities/language-pair/api';
import { getPairColorStyles } from '@/entities/language-pair/colors';
import { getPairLanguageName } from '@/entities/language-pair/display';
import type { Language } from '@/entities/language/api';
import { cn } from '@/lib/utils';
import { getWordListCopy } from '@/shared/i18n/word-list-translations';

type CollectionSort = 'newest' | 'oldest' | 'name-asc' | 'name-desc';

type LanguagePairListProps = {
  languagePairs: LanguagePair[];
  languages: Language[];
  onEdit: (languagePair: LanguagePair) => void;
  onDelete: (languagePair: LanguagePair) => void;
};

export function LanguagePairList({
  languagePairs,
  languages,
  onEdit,
  onDelete,
}: LanguagePairListProps) {
  const { language: appLanguage, t } = useAppLanguage();
  const copy = getWordListCopy(appLanguage);
  const [sort, setSort] = useState<CollectionSort>('newest');
  const visiblePairs = useMemo(() => [...languagePairs].sort((left, right) => {
    if (sort === 'oldest') return new Date(left.created_at).getTime() - new Date(right.created_at).getTime();
    if (sort === 'name-asc') return left.name.localeCompare(right.name, undefined, { sensitivity: 'base' });
    if (sort === 'name-desc') return right.name.localeCompare(left.name, undefined, { sensitivity: 'base' });
    return new Date(right.created_at).getTime() - new Date(left.created_at).getTime();
  }), [languagePairs, sort]);
  const sortItems = [
    { value: 'newest', label: copy.newest },
    { value: 'oldest', label: copy.oldest },
    { value: 'name-asc', label: copy.nameAsc },
    { value: 'name-desc', label: copy.nameDesc },
  ];

  if (languagePairs.length === 0) {
    return null;
  }

  return (
    <section>
      <div className="mb-4 flex justify-end">
        <Select items={sortItems} value={sort} onValueChange={(value) => value && setSort(value as CollectionSort)}>
          <SelectTrigger className="w-full sm:w-56" aria-label={copy.sortBy}><SelectValue /></SelectTrigger>
          <SelectContent>{sortItems.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div className="grid gap-3">
        {visiblePairs.map((pair) => {
          const sourceName = getPairLanguageName(
            pair,
            'source',
            languages,
            appLanguage,
            t.languagePairs.language1,
          );
          const targetName = getPairLanguageName(
            pair,
            'target',
            languages,
            appLanguage,
            t.languagePairs.language2,
          );
          const color = getPairColorStyles(pair);

          return (
            <article
              key={pair.id}
              className={cn(
                'rounded-xl border border-l-4 bg-card p-4 transition-colors sm:p-5',
                color.border,
                color.softBackground,
              )}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <Link to={`/app/pair/${pair.id}`} className="min-w-0 flex-1">
                  <p className={cn('wrap-break-word text-lg font-semibold hover:underline', color.text)}>
                    {pair.name}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {sourceName} {' → '} {targetName}
                  </p>
                </Link>

                <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
                  <Button type="button" variant="outline" className="min-h-11" onClick={() => onEdit(pair)}>
                    {t.common.edit}
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    className="min-h-11"
                    onClick={() => onDelete(pair)}
                  >
                    {t.common.delete}
                  </Button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
