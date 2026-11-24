export type CollectionSort = 'newest' | 'oldest' | 'name-asc' | 'name-desc';

export function sortCollections<T extends { name: string; created_at: string }>(items: T[], sort: CollectionSort) {
  return [...items].sort((left, right) => {
    if (sort === 'name-asc' || sort === 'name-desc') {
      const order = left.name.localeCompare(right.name, undefined, { sensitivity: 'base' });
      return sort === 'name-asc' ? order : -order;
    }
    const order = Date.parse(left.created_at) - Date.parse(right.created_at);
    return sort === 'oldest' ? order : -order;
  });
}
