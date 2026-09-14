/** Explicit learning notation wins over a previously selected part. */
export function explicitEnglishPart(text: string): 'noun' | 'verb' | null {
 if (/^to\s+\S/i.test(text.trim())) return 'verb';
 if (/^(?:a|an)\s+\S/i.test(text.trim())) return 'noun';
 return null;
}
