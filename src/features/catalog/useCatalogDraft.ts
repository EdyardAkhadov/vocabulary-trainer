import { useRef, useState } from 'react';
import { createWordEntryWithInput, type WordEntryInput } from '@/entities/word-entry/api';

/** An edited catalog draft keeps its origin until a new word is started. */
export function useCatalogDraft() {
  const [entryId, setEntryId] = useState<string | null>(null);
  const receipt = useRef<{ key: string; requestId: string } | null>(null);
  function select(id: string | null) {
    setEntryId(id);
    receipt.current = null;
  }
  async function save(topic: string, input: WordEntryInput) {
    if (!entryId) return createWordEntryWithInput(topic, input);
    const key = JSON.stringify({ topic, entryId, input });
    if (receipt.current?.key !== key) receipt.current = { key, requestId: crypto.randomUUID() };
    return createWordEntryWithInput(topic, input, {
      entryId,
      requestId: receipt.current.requestId,
    });
  }
  return { entryId, select, save };
}
