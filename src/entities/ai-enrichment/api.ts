import { supabase } from '@/lib/supabase';
import { requestWordEnrichment, type EnrichWordInput } from '@/shared/word-list/word-enrichment';

export {
  AiEnrichmentError,
  type AiConfidence,
  type EnrichWordInput,
  type WordEnrichmentSuggestion,
} from '@/shared/word-list/word-enrichment';

export function enrichWord(input: EnrichWordInput) {
  return requestWordEnrichment(input, (body) => supabase.functions.invoke('enrich-word', { body }));
}
