import AsyncStorage from '@react-native-async-storage/async-storage';

type RecentTopic = { pairId: string; topicId: string };
const key = (userId: string) => `movanua:recent-topic:${userId}`;

async function storedTopics(userId: string): Promise<RecentTopic[]> {
  try {
    const stored = await AsyncStorage.getItem(key(userId));
    if (!stored) return [];
    const value = JSON.parse(stored);
    return (Array.isArray(value) ? value : [value])
      .filter((item) => typeof item?.pairId === 'string' && typeof item?.topicId === 'string')
      .slice(0, 3);
  } catch {
    return [];
  }
}

let writes = Promise.resolve();
export async function readRecentTopics(userId: string) {
  await writes;
  return storedTopics(userId);
}
export async function readRecentTopic(userId: string): Promise<RecentTopic | null> {
  return (await readRecentTopics(userId))[0] ?? null;
}
export function rememberRecentTopic(userId: string, pairId: string, topicId: string) {
  const write = writes.then(async () => {
    const previous = await storedTopics(userId);
    const next = [{ pairId, topicId }, ...previous.filter((item) => item.topicId !== topicId)];
    await AsyncStorage.setItem(key(userId), JSON.stringify(next.slice(0, 3)));
  });
  writes = write.catch(() => {});
  return write;
}
