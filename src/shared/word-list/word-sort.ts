export type WordSort = 'newest' | 'oldest' | 'source-asc' | 'source-desc' | 'translation-asc' | 'translation-desc';

export function compareText(left: string, right: string) {
  return left.localeCompare(right, undefined, { sensitivity: 'base', numeric: true });
}

export function sortWordEntries<T extends { created_at: string; source_text: string; target_text: string }>(words: T[], sort: WordSort) {
  return [...words].sort((left, right) => {
    switch (sort) {
      case 'oldest':
        return new Date(left.created_at).getTime() - new Date(right.created_at).getTime();
      case 'source-asc':
        return compareText(left.source_text, right.source_text);
      case 'source-desc':
        return compareText(right.source_text, left.source_text);
      case 'translation-asc':
        return compareText(left.target_text, right.target_text);
      case 'translation-desc':
        return compareText(right.target_text, left.target_text);
      case 'newest':
      default:
        return new Date(right.created_at).getTime() - new Date(left.created_at).getTime();
    }
  });
}
