import { useMobileLayout } from '@/shared/ui/use-mobile-layout';
import { useState } from 'react';
import { getQuickAddSteps } from '@/shared/i18n/quick-add-steps';
import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { Button } from '@/components/ui/button';
import { getAiChoices } from '@/shared/i18n/ai-choices';
import type { WordEnrichmentSuggestion } from './api';
export function SenseChoice({ senses, disabled, onChoose }: { senses: WordEnrichmentSuggestion['senses']; disabled: boolean; onChoose: (sense: string) => void }) {
 const size = useMobileLayout() ? 1 : 2;
 const [page, setPage] = useState(0);
 const { language, t } = useAppLanguage();
 return <fieldset className="my-3 space-y-2 rounded-xl border border-brand/25 bg-brand/5 p-3">
  <legend className="px-1 text-sm font-medium">{getAiChoices(language).meaning}</legend>
  {senses.slice(page * size, page * size + size).map((sense, index) => <Button key={index} type="button" variant="outline" disabled={disabled} className="h-auto min-h-12 w-full flex-col items-start whitespace-normal py-3 text-start" onClick={() => onChoose(`${sense.translation}: ${sense.description}`)}><span>{sense.translation}</span><span className="text-xs font-normal text-muted-foreground">{sense.description}</span></Button>)}
 {senses.length > size && <div className="flex items-center justify-between gap-2"><Button type="button" variant="ghost" disabled={disabled || page === 0} onClick={() => setPage(page - 1)}>← {t.common.back}</Button><span className="text-xs">{page + 1}/{Math.ceil(senses.length / size)}</span><Button type="button" variant="ghost" disabled={disabled || (page + 1) * size >= senses.length} onClick={() => setPage(page + 1)}>{getQuickAddSteps(language).next} →</Button></div>}
 </fieldset>;
}
