import { useMemo, useState } from 'react';
import { Link } from 'react-router';

import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getPairColorStyles, getTopicColorKey } from '@/entities/language-pair/colors';
import type { Topic } from '@/entities/topic/api';
import { cn } from '@/lib/utils';
import { getWordListCopy } from '@/shared/i18n/word-list-translations';

type CollectionSort = 'newest' | 'oldest' | 'name-asc' | 'name-desc';

type TopicListProps = {
  topics: Topic[];
  pairColorKey: number;
  onAdd?: () => void;
  onEdit: (topic: Topic) => void;
  onDelete: (topic: Topic) => void;
};

export function TopicList({ topics, pairColorKey, onAdd, onEdit, onDelete }: TopicListProps) {
  const { language, t } = useAppLanguage();
  const copy = getWordListCopy(language);
  const [sort, setSort] = useState<CollectionSort>('newest');
  const visibleTopics = useMemo(
    () =>
      [...topics].sort((left, right) => {
        if (sort === 'oldest')
          return new Date(left.created_at).getTime() - new Date(right.created_at).getTime();
        if (sort === 'name-asc')
          return left.name.localeCompare(right.name, undefined, { sensitivity: 'base' });
        if (sort === 'name-desc')
          return right.name.localeCompare(left.name, undefined, { sensitivity: 'base' });
        return new Date(right.created_at).getTime() - new Date(left.created_at).getTime();
      }),
    [sort, topics],
  );
  const sortItems = [
    { value: 'newest', label: copy.newest },
    { value: 'oldest', label: copy.oldest },
    { value: 'name-asc', label: copy.nameAsc },
    { value: 'name-desc', label: copy.nameDesc },
  ];

  return (
    <section className="mt-8 sm:mt-10">
      <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold">{t.topics.title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{t.topics.description}</p>
        </div>

        {onAdd && (
          <Button
            type="button"
            className="min-h-11 w-full bg-brand text-brand-foreground hover:bg-brand/90 sm:w-auto"
            onClick={onAdd}
          >
            + {t.topics.createButton}
          </Button>
        )}
      </div>

      {topics.length === 0 ? (
        <div className="rounded-xl border border-dashed p-6 text-center sm:p-8">
          <p className="font-medium">{t.topics.noTopics}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t.topics.noTopicsDescription}</p>
        </div>
      ) : (
        <>
          <div className="mb-4 flex justify-end">
            <Select
              items={sortItems}
              value={sort}
              onValueChange={(value) => value && setSort(value as CollectionSort)}
            >
              <SelectTrigger className="w-full sm:w-56" aria-label={copy.sortBy}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {sortItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-3">
            {visibleTopics.map((topic) => {
              const pairColor = getPairColorStyles(getTopicColorKey(topic, pairColorKey));
              return (
                <article
                  key={topic.id}
                  className={cn(
                    'group relative overflow-hidden rounded-xl border border-l-4 bg-zinc-50 px-4 py-3 dark:bg-zinc-900/70 sm:px-5 sm:py-4',
                    pairColor.border,
                  )}
                >
                  <Link
                    to={`/app/pair/${topic.language_pair_id}/topic/${topic.id}`}
                    className="absolute inset-0 z-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    aria-label={`${t.topics.openTopic}: ${topic.name}`}
                  />

                  <div className="pointer-events-none relative z-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p
                        className={cn(
                          'wrap-break-word text-xl font-bold tracking-tight group-hover:underline sm:text-2xl',
                          pairColor.text,
                        )}
                      >
                        {topic.name}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">{t.topics.openTopic}</p>
                    </div>

                    <div className="pointer-events-auto grid shrink-0 grid-cols-2 gap-2 sm:flex">
                      <Button
                        type="button"
                        variant="outline"
                        className="min-h-11"
                        onClick={() => onEdit(topic)}
                      >
                        {t.common.edit}
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        className="min-h-11"
                        onClick={() => onDelete(topic)}
                      >
                        {t.common.delete}
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
