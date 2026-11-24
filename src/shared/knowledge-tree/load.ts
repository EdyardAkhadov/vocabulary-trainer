import { getTopicColorKey } from './colors.ts';
import { makeLeaves, palette, type TreeWord, type TreeTopic } from './model.ts';

type TreePair = { id: string; name: string; color_key: number | null };
type TopicRow = { id: string; name: string; color_key: number | null };
type Query<Row> = PromiseLike<{ data: Row[] | null; error: unknown }> & {
  eq(column: string, value: string | boolean): Query<Row>;
  gt(column: string, value: string): Query<Row>;
  in(column: string, values: string[]): Query<Row>;
  order(column: string): Query<Row>;
  limit(count: number): Query<Row>;
  abortSignal(signal: AbortSignal): Query<Row>;
};
type TreeClient = {
  auth: { getUser(): Promise<{ data: { user: { id: string } | null }; error: unknown }> };
  from(table: 'topics' | 'word_entries' | 'study_progress'): { select(columns: string): unknown };
};

let seenOwner = '';
const seenTrees = new Map<string, Set<string>>();
export async function loadTreeData(supabase: TreeClient, pairs: TreePair[], signal: AbortSignal) {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError) throw authError;
  if (!user) throw new Error('Not authenticated');
  const topics: TreeTopic[] = [];
  const words: TreeWord[] = [];
  const learned = new Set<string>();
  for (const pair of pairs) {
    if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
    const pairTopics: TopicRow[] = [];
    let lastTopic = '';
    for (;;) {
      let query = (supabase.from('topics').select('id,name,color_key') as Query<TopicRow>)
        .eq('language_pair_id', pair.id)
        .order('id')
        .limit(400)
        .abortSignal(signal);
      if (lastTopic) query = query.gt('id', lastTopic);
      const { data, error } = await query;
      if (error) throw error;
      pairTopics.push(...(data ?? []));
      if (!data || data.length < 400) break;
      lastTopic = data[data.length - 1].id;
    }
    for (const topic of pairTopics)
      topics.push({
        id: topic.id,
        name: `${topic.name} · ${pair.name}`,
        color: palette[getTopicColorKey(topic, pair.color_key)],
      });
    // Small IN clauses and paginated rows avoid the API's default row limit.
    for (let start = 0; start < pairTopics.length; start += 40) {
      let lastId = '';
      for (;;) {
        if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
        let query = (
          supabase
            .from('word_entries')
            .select(
              'id,topic_id,source_text,target_text,meaning,part_of_speech,created_at',
            ) as Query<TreeWord>
        )
          .in(
            'topic_id',
            pairTopics.slice(start, start + 40).map((t) => t.id),
          )
          .order('id')
          .limit(400)
          .abortSignal(signal);
        if (lastId) query = query.gt('id', lastId);
        const { data, error } = await query;
        if (error) throw error;
        const page = data ?? [];
        words.push(...page);
        const progressRequests = [];
        for (let offset = 0; offset < page.length; offset += 100)
          progressRequests.push(
            (
              supabase.from('study_progress').select('word_entry_id') as Query<{
                word_entry_id: string;
              }>
            )
              .eq('user_id', user.id)
              .eq('is_learned', true)
              .in(
                'word_entry_id',
                page.slice(offset, offset + 100).map((w) => w.id),
              )
              .abortSignal(signal),
          );
        for (const result of await Promise.all(progressRequests)) {
          if (result.error) throw result.error;
          for (const row of result.data ?? []) learned.add(row.word_entry_id);
        }
        if (page.length < 400) break;
        lastId = page[page.length - 1].id;
      }
    }
  }
  if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
  const leaves = makeLeaves(words, topics, learned);
  if (seenOwner !== user.id) {
    seenTrees.clear();
    seenOwner = user.id;
  }
  const treeKey = pairs
    .map((p) => p.id)
    .sort()
    .join(',');
  const before = seenTrees.get(treeKey);
  const fresh = new Set(before ? leaves.filter((l) => !before.has(l.key)).map((l) => l.key) : []);
  seenTrees.set(treeKey, new Set(leaves.map((l) => l.key)));
  return { leaves, topics, fresh };
}
