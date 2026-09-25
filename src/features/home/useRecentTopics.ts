import { useEffect, useState } from 'react';
import { getTopic } from '@/entities/topic/api';
import { getLanguagePair } from '@/entities/language-pair/api';
import { readRecentTopics } from '@/shared/preferences/recent-topics';
export type RecentTopicItem = { topicId: string; pairId: string; name: string; pairName: string };
export function useRecentTopics(userId?: string) {
  const [state, setState] = useState<{
    userId?: string;
    items: RecentTopicItem[];
    error: boolean;
    loaded: boolean;
  }>({ items: [], error: false, loaded: false });
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    if (!userId) return;
    let live = true,
      sequence = 0;
    const refresh = async () => {
      const request = ++sequence;
      const results = await Promise.allSettled(
        readRecentTopics(userId).map(async (item) => {
          const [topic, pair] = await Promise.all([
            getTopic(item.topicId),
            getLanguagePair(item.pairId),
          ]);
          if (topic.language_pair_id !== pair.id || pair.user_id !== userId) return null;
          return { ...item, name: topic.name, pairName: pair.name };
        }),
      );
      if (live && request === sequence)
        setState({
          userId,
          loaded: true,
          items: results.flatMap((r) => (r.status === 'fulfilled' && r.value ? [r.value] : [])),
          error: results.some((r) => r.status === 'rejected' && r.reason?.code !== 'PGRST116'),
        });
    };
    void refresh();
    const events = ['focus', 'storage', 'movanua:recent-topics'];
    events.forEach((e) => window.addEventListener(e, refresh));
    return () => {
      live = false;
      events.forEach((e) => window.removeEventListener(e, refresh));
    };
  }, [userId, revision]);
  return {
    ...(state.userId === userId ? state : { items: [], error: false, loaded: false }),
    retry: () => setRevision((v) => v + 1),
  };
}
