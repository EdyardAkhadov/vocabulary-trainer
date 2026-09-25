import { Link } from 'react-router';
import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { getRecentCopy } from '@/shared/i18n/recent-topics';
import type { RecentTopicItem } from './useRecentTopics';
export function TopicRecommendation({
  topic,
  onChoose,
  selected,
}: {
  topic: RecentTopicItem;
  onChoose?: () => void;
  selected?: boolean;
}) {
  const { language, t } = useAppLanguage();
  const copy = getRecentCopy(language);
  const style =
    'flex min-h-11 items-center justify-center rounded-xl bg-brand px-4 text-sm font-semibold text-brand-foreground';
  return (
    <section className="space-y-2 rounded-2xl bg-gradient-to-br from-brand/10 to-emerald-500/5 p-4">
      <h2 className="text-sm font-semibold text-brand">{copy.continueTopic}</h2>
      <p className="break-words font-bold">{topic.name}</p>
      <p className="text-xs text-muted-foreground">{topic.pairName}</p>
      {onChoose ? (
        <button type="button" aria-pressed={selected} onClick={onChoose} className={style}>
          {selected ? '✓ ' : ''}
          {copy.train}
        </button>
      ) : (
        <Link className={style} to={`/app/pair/${topic.pairId}/topic/${topic.topicId}/test`}>
          {t.study.takeTest} →
        </Link>
      )}
    </section>
  );
}
