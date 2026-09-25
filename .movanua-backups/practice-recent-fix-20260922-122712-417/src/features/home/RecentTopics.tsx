import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, BookOpen } from 'lucide-react';
import { getTopic } from '@/entities/topic/api';
import { getLanguagePair } from '@/entities/language-pair/api';
import { readRecentTopics } from '@/shared/preferences/recent-topics';
import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { getMobilePracticeCopy } from '@/shared/i18n/mobile-practice';
type Item = { topicId: string; pairId: string; name: string; pairName: string };
export function RecentTopics({ userId }: { userId: string }) {
  const { language } = useAppLanguage();
  const [items, setItems] = useState<Item[]>([]);
  useEffect(() => {
    let live = true;
    const refresh = async () => {
      const result = await Promise.allSettled(
        readRecentTopics(userId).map(async (item) => {
          const [topic, pair] = await Promise.all([
            getTopic(item.topicId),
            getLanguagePair(item.pairId),
          ]);
          if (topic.language_pair_id !== pair.id || pair.user_id !== userId) return null;
          return { ...item, name: topic.name, pairName: pair.name };
        }),
      );
      if (live)
        setItems(result.flatMap((r) => (r.status === 'fulfilled' && r.value ? [r.value] : [])));
    };
    void refresh();
    window.addEventListener('focus', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      live = false;
      window.removeEventListener('focus', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, [userId]);
  if (!items.length) return null;
  return (
    <section aria-labelledby="recent-topics-title">
      <h2 id="recent-topics-title" className="mb-3 flex items-center gap-2 font-bold">
        <BookOpen className="size-5 text-brand" />
        {getMobilePracticeCopy(language).recent}
      </h2>
      <div className="grid gap-2 sm:grid-cols-3">
        {items.map((item) => (
          <Link
            key={item.topicId}
            to={`/app/pair/${encodeURIComponent(item.pairId)}/topic/${encodeURIComponent(item.topicId)}`}
            className="flex min-h-16 items-center justify-between gap-3 rounded-2xl border border-brand/15 bg-card p-3 transition-colors hover:bg-brand/5 focus-visible:outline-2 focus-visible:outline-brand"
          >
            <span className="min-w-0">
              <span className="block truncate font-semibold">{item.name}</span>
              <span className="block truncate text-xs text-muted-foreground">{item.pairName}</span>
            </span>
            <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-brand" />
          </Link>
        ))}
      </div>
    </section>
  );
}
