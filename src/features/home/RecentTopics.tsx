import { useRecentTopics } from './useRecentTopics';
import { getRecentCopy } from '@/shared/i18n/recent-topics';
import { Link } from 'react-router';
import { ArrowRight, BookOpen } from 'lucide-react';
import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { getMobilePracticeCopy } from '@/shared/i18n/mobile-practice';
export function RecentTopics({ userId }: { userId: string }) {
  const { language, t } = useAppLanguage();
  const { items, error, loaded, retry } = useRecentTopics(userId);
  return (
    <section aria-labelledby="recent-topics-title">
      <h2 id="recent-topics-title" className="mb-3 flex items-center gap-2 font-bold">
        <BookOpen className="size-5 text-brand" />
        {getMobilePracticeCopy(language).recent}
      </h2>
      {error && (
        <p role="alert" className="text-sm">
          {t.errors.loadData}{' '}
          <button type="button" className="min-h-11 px-2 text-brand" onClick={retry}>
            {t.test.tryAgain}
          </button>
        </p>
      )}
      {!loaded && <p className="text-sm text-muted-foreground">{t.common.loading}</p>}
      {loaded && !error && !items.length && (
        <p className="rounded-xl bg-brand/5 p-4 text-sm text-muted-foreground">
          {getRecentCopy(language).empty}
        </p>
      )}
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
