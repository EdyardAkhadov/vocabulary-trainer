import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { useAuth } from '@/app/providers/AuthProvider';
import { getTopic } from '@/entities/topic/api';
import { getLanguagePair } from '@/entities/language-pair/api';
import { rememberRecentTopic } from '@/shared/preferences/recent-topics';
export function RecentTopicTracker() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const userId = user?.id;
  useEffect(() => {
    const match = pathname.match(/^\/app\/pair\/([^/]+)\/topic\/([^/]+)(?:\/(?:test|cards))?\/?$/);
    if (!userId || !match) return;
    let live = true;
    const [, pairId, topicId] = match;
    Promise.all([getTopic(topicId), getLanguagePair(pairId)])
      .then(([topic, pair]) => {
        if (live && topic.language_pair_id === pairId && pair.user_id === userId)
          rememberRecentTopic(userId, pairId, topicId);
      })
      .catch(() => {
        /* The page reports its own loading errors. */
      });
    return () => {
      live = false;
    };
  }, [pathname, userId]);
  return null;
}
