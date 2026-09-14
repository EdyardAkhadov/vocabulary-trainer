type LastTopic = { pairId: string; topicId: string };
const cookieName = (userId: string) => `movanua-last-topic-${encodeURIComponent(userId)}`;

export function readLastTopic(userId: string): LastTopic | null {
  try {
    const value = document.cookie.split('; ').find((item) => item.startsWith(`${cookieName(userId)}=`))?.split('=').slice(1).join('=');
    if (!value) return null;
    const parsed = JSON.parse(decodeURIComponent(value));
    return typeof parsed.pairId === 'string' && typeof parsed.topicId === 'string' ? parsed : null;
  } catch { return null; }
}

export function rememberLastTopic(userId: string, pairId: string, topicId: string) {
  try {
    const value = encodeURIComponent(JSON.stringify({ pairId, topicId }));
    document.cookie = `${cookieName(userId)}=${value}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
  } catch { /* Adding words still works when cookies are blocked. */ }
}
