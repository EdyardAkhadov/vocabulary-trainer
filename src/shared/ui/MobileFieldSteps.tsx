import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { getQuickAddSteps } from '@/shared/i18n/quick-add-steps';
export function MobileFieldSteps({ fields, disabled, onSave, canSave }: {
 fields: { label: string; content: ReactNode }[]; disabled: boolean; onSave: () => void; canSave: boolean;
}) {
 const [page, setPage] = useState(0);
 const { language, t } = useAppLanguage();
 const index = Math.min(page, fields.length - 1);
 return <section className="space-y-3">
  <div className="flex items-center justify-between gap-2"><span className="text-sm font-medium">{fields[index].label}</span><span className="shrink-0 text-xs text-muted-foreground">{index + 1} / {fields.length}</span></div>
  <div className="min-h-24">{fields[index].content}</div>
  <div className="grid grid-cols-2 gap-2">
   <Button type="button" variant="outline" disabled={disabled || index === 0} onClick={() => setPage(index - 1)}>← {t.common.back}</Button>
   <Button type="button" variant="outline" disabled={disabled || index === fields.length - 1} onClick={() => setPage(index + 1)}>{getQuickAddSteps(language).next} →</Button>
  </div>
  <Button type="button" className="min-h-11 w-full" disabled={disabled || !canSave} onClick={onSave}>{t.words.addButton}</Button>
 </section>;
}
