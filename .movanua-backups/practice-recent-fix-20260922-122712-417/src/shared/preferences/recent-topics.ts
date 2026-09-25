export type RecentTopic = { pairId: string; topicId: string };
const key = (userId: string) => `movanua:recent-topics:${userId}`;
export function readRecentTopics(userId: string): RecentTopic[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(key(userId)) ?? '[]');
    if (!Array.isArray(data)) return [];
    const seen = new Set<string>();
    return data
      .filter((item): item is RecentTopic => {
        if (
          !item ||
          typeof item.pairId !== 'string' ||
          typeof item.topicId !== 'string' ||
          !item.pairId ||
          !item.topicId ||
          seen.has(item.topicId)
        )
          return false;
        seen.add(item.topicId);
        return true;
      })
      .slice(0, 3);
  } catch {
    return [];
  }
}
export function rememberRecentTopic(userId: string, pairId: string, topicId: string) {
  if (!userId || !pairId || !topicId) return;
  const recent = [
    { pairId, topicId },
    ...readRecentTopics(userId).filter((t) => t.topicId !== topicId),
  ].slice(0, 3);
  try {
    localStorage.setItem(key(userId), JSON.stringify(recent));
  } catch {
    /* Navigation still works when storage is blocked. */
  }
}
