export function getLearningDictionaryKey(pair: {
  id: string;
  source_language_id: string | null;
  source_language_custom: string | null;
}) {
  if (pair.source_language_id) {
    return `id:${pair.source_language_id}`;
  }

  const customName = pair.source_language_custom?.trim();

  if (!customName) {
    return `pair:${pair.id}`;
  }

  return `custom:${customName.toLocaleLowerCase()}`;
}
