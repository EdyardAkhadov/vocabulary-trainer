export type QuickAddStep = 'setup' | 'manual' | 'input' | 'review' | 'done';

export function getQuickAddStep({ started, requested, success, hasSuggestion, needsChoice }: {
  started: boolean;
  requested: string;
  success: boolean;
  hasSuggestion: boolean;
  needsChoice: boolean;
}): QuickAddStep {
  if (!started) return 'setup';
  if (success) return 'done';
  if (requested === 'review') return hasSuggestion && !needsChoice ? 'review' : 'input';
  return requested === 'manual' || requested === 'input' ? requested : 'setup';
}
