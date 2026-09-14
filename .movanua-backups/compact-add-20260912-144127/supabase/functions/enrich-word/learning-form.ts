export function formatEnglishLearningForm(raw: Record<string, unknown>): string {
  const base = typeof raw.baseForm === 'string' ? raw.baseForm.trim() : '';
  if (!base) throw new Error('Missing base form');
  if (raw.partOfSpeech === 'verb' || raw.partOfSpeech === 'phrasal verb') {
    if (raw.verbForm === 'infinitive') return `to ${base.replace(/^(?:to\s+)+/i, '')}`;
    if (raw.verbForm === 'modal') return base;
    throw new Error('Missing verb classification');
  }
  if (raw.partOfSpeech === 'noun') {
    if (raw.nounType === 'singular-countable') {
      if (raw.initialSound !== 'vowel' && raw.initialSound !== 'consonant') throw new Error('Missing initial sound');
      return `${raw.initialSound === 'vowel' ? 'an' : 'a'} ${base.replace(/^(?:(?:a|an|the)\s+)+/i, '')}`;
    }
    if (!['uncountable', 'plural', 'proper'].includes(String(raw.nounType))) throw new Error('Missing noun classification');
  }
  return base;
}
