export type RecentTopic = { pairId: string; topicId: string };
const key = (userId: string) => `movanua:recent-topics:${userId}`;
function valid(data: unknown): RecentTopic[] {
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
}
function cookie(name: string): unknown {
  try {
    const entry = document.cookie.split('; ').find((v) => v.startsWith(`${name}=`));
    return entry ? JSON.parse(decodeURIComponent(entry.slice(name.length + 1))) : null;
  } catch {
    return null;
  }
}
export function readRecentTopics(userId: string): RecentTopic[] {
  try {
    const rows = valid(JSON.parse(localStorage.getItem(key(userId)) ?? '[]'));
    if (rows.length) return rows;
  } catch {
    /* Cookie fallback. */
  }
  const rows = valid(cookie(`movanua-recent-topics-${encodeURIComponent(userId)}`));
  return rows.length ? rows : valid([cookie(`movanua-last-topic-${encodeURIComponent(userId)}`)]);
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
    /* Cookie backup. */
  }
  try {
    document.cookie = `movanua-recent-topics-${encodeURIComponent(userId)}=${encodeURIComponent(JSON.stringify(recent))}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
  } catch {
    /* Storage may be blocked. */
  }
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('movanua:recent-topics'));
}
