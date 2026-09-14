import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { Button } from '@/components/ui/button';
import { getAiChoices } from '@/shared/i18n/ai-choices';
import type { WordEnrichmentSuggestion } from './api';
export function SenseChoice({ senses, disabled, onChoose }: { senses: WordEnrichmentSuggestion['senses']; disabled: boolean; onChoose: (sense: string) => void }) {
 const { language } = useAppLanguage();
 return <fieldset className="my-3 space-y-2 rounded-xl border border-brand/25 bg-brand/5 p-3">
  <legend className="px-1 text-sm font-medium">{getAiChoices(language).meaning}</legend>
  {senses.map((sense, index) => <Button key={index} type="button" variant="outline" disabled={disabled} className="h-auto min-h-12 w-full flex-col items-start whitespace-normal py-3 text-start" onClick={() => onChoose(`${sense.translation}: ${sense.description}`)}><span>{sense.translation}</span><span className="text-xs font-normal text-muted-foreground">{sense.description}</span></Button>)}
 </fieldset>;
}
