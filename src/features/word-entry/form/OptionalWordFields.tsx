import { useMemo, useState } from 'react';

import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { LanguageDetail } from '@/entities/word-entry/api';
import { learningToolsTranslations } from '@/shared/i18n/learning-tools-translations';
import { getWordListCopy } from '@/shared/i18n/word-list-translations';
import { partOfSpeechValues, wordFormTranslations } from '@/shared/i18n/word-form-translations';
import type { WordFieldPreferences } from '@/shared/preferences/word-field-preferences';

type OptionalWordFieldsProps = {
  initiallyExpanded?: boolean;
  idPrefix: string;
  disabled?: boolean;
  partOfSpeech: string;
  onPartOfSpeechChange: (value: string) => void;
  transcription: string;
  onTranscriptionChange: (value: string) => void;
  exampleText: string;
  onExampleTextChange: (value: string) => void;
  exampleTranslation: string;
  onExampleTranslationChange: (value: string) => void;
  languageDetails: LanguageDetail[];
  onLanguageDetailsChange: (value: LanguageDetail[]) => void;
  encounterSource: string;
  onEncounterSourceChange: (value: string) => void;
  preferences: WordFieldPreferences;
};

const NONE_VALUE = '__none__';

export function OptionalWordFields({
  initiallyExpanded = false,
  idPrefix,
  disabled = false,
  partOfSpeech,
  onPartOfSpeechChange,
  transcription,
  onTranscriptionChange,
  exampleText,
  onExampleTextChange,
  exampleTranslation,
  onExampleTranslationChange,
  languageDetails,
  onLanguageDetailsChange,
  encounterSource,
  onEncounterSourceChange,
  preferences,
}: OptionalWordFieldsProps) {
  const { language: appLanguage, t } = useAppLanguage();
  const copy = wordFormTranslations[appLanguage];
  const listCopy = getWordListCopy(appLanguage);
  const toolsCopy = learningToolsTranslations[appLanguage];
  const [isAdditionalOpen, setIsAdditionalOpen] = useState(initiallyExpanded);
  const [isContextOpen, setIsContextOpen] = useState(false);

  const partOfSpeechItems = useMemo(() => {
    const items = [
      { value: NONE_VALUE, label: `— ${copy.notSpecified}` },
      ...partOfSpeechValues.map((value) => ({ value, label: copy.partOfSpeech[value] })),
    ];

    if (typeof partOfSpeech === 'string' && partOfSpeech && !partOfSpeechValues.includes(partOfSpeech as (typeof partOfSpeechValues)[number])) {
      items.push({ value: partOfSpeech, label: partOfSpeech });
    }

    return items;
  }, [copy, partOfSpeech]);

  const hasText = (value: unknown) => typeof value === 'string' && value.trim().length > 0;
  const meaningfulLanguageDetails = languageDetails.filter((detail) => hasText(detail.label) || hasText(detail.value));
  const additionalFilledCount = [
    preferences.partOfSpeech ? partOfSpeech : '',
    preferences.transcription ? transcription : '',
    preferences.examples ? exampleText : '',
    preferences.examples ? exampleTranslation : '',
  ].filter(hasText).length + (preferences.languageDetails && meaningfulLanguageDetails.length > 0 ? 1 : 0);
  const encounterFilledCount = hasText(encounterSource) ? 1 : 0;
  const showAdditionalFields = preferences.partOfSpeech
    || preferences.transcription
    || preferences.examples
    || preferences.languageDetails;

  function updateLanguageDetail(index: number, field: keyof LanguageDetail, value: string) {
    onLanguageDetailsChange(languageDetails.map((detail, detailIndex) => (
      detailIndex === index ? { ...detail, [field]: value } : detail
    )));
  }

  function addLanguageDetail() {
    onLanguageDetailsChange([...languageDetails, { label: '', value: '' }]);
    setIsAdditionalOpen(true);
  }

  function removeLanguageDetail(index: number) {
    onLanguageDetailsChange(languageDetails.filter((_, detailIndex) => detailIndex !== index));
  }

  return (
    <div className="space-y-3">
      {showAdditionalFields && <div>
        <Button
          type="button"
          variant="outline"
          className="min-h-11 w-full justify-between border-brand/15 bg-brand/[0.035] px-4 hover:border-brand/30 hover:bg-brand/[0.07] aria-expanded:border-brand/30 aria-expanded:bg-brand/[0.08]"
          onClick={() => setIsAdditionalOpen((current) => !current)}
          disabled={disabled}
          aria-expanded={isAdditionalOpen}
        >
          <span>{isAdditionalOpen ? copy.hideAdditionalInfo : `+ ${copy.additionalInfo}`}</span>
          {additionalFilledCount > 0 && (
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
              {additionalFilledCount} {copy.filled}
            </span>
          )}
        </Button>

        {isAdditionalOpen && (
          <div className="vocab-form-section vocab-pop-in mt-3 space-y-4 rounded-xl border p-4">
            {preferences.partOfSpeech && <div className="space-y-2">
              <Label htmlFor={`${idPrefix}-pos`}>
                {t.smartAdd.partOfSpeech} <span className="text-muted-foreground">({t.common.optional})</span>
              </Label>
              <Select
                items={partOfSpeechItems}
                value={partOfSpeech || NONE_VALUE}
                onValueChange={(value) => onPartOfSpeechChange(!value || value === NONE_VALUE ? '' : value)}
                disabled={disabled}
              >
                <SelectTrigger id={`${idPrefix}-pos`} className="min-h-11 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {partOfSpeechItems.map((item) => (
                    <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>}

            {preferences.transcription && <div className="space-y-2">
              <Label htmlFor={`${idPrefix}-transcription`}>
                {copy.transcription} <span className="text-muted-foreground">({t.common.optional})</span>
              </Label>
              <Input
                id={`${idPrefix}-transcription`}
                value={transcription ?? ''}
                onChange={(event) => onTranscriptionChange(event.target.value)}
                placeholder="/ˈwɜːd/"
                disabled={disabled}
              />
            </div>}

            {preferences.examples && <div className="space-y-2">
              <Label htmlFor={`${idPrefix}-example`}>
                {t.smartAdd.example} <span className="text-muted-foreground">({t.common.optional})</span>
              </Label>
              <textarea
                id={`${idPrefix}-example`}
                value={exampleText ?? ''}
                onChange={(event) => onExampleTextChange(event.target.value)}
                disabled={disabled}
                rows={3}
                className="flex w-full rounded-lg border border-input bg-background/80 px-3 py-2 text-sm shadow-xs outline-none transition-all placeholder:text-muted-foreground hover:border-brand/30 focus-visible:border-brand focus-visible:ring-[3px] focus-visible:ring-brand/20 disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>}

            {preferences.examples && <div className="space-y-2">
              <Label htmlFor={`${idPrefix}-example-translation`}>
                {t.smartAdd.exampleTranslation} <span className="text-muted-foreground">({t.common.optional})</span>
              </Label>
              <textarea
                id={`${idPrefix}-example-translation`}
                value={exampleTranslation ?? ''}
                onChange={(event) => onExampleTranslationChange(event.target.value)}
                disabled={disabled}
                rows={2}
                className="flex w-full rounded-lg border border-input bg-background/80 px-3 py-2 text-sm shadow-xs outline-none transition-all placeholder:text-muted-foreground hover:border-brand/30 focus-visible:border-brand focus-visible:ring-[3px] focus-visible:ring-brand/20 disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>}

            {preferences.languageDetails && <div className="border-t pt-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm font-semibold">{toolsCopy.languageDetails}</p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">{toolsCopy.languageDetailsHint}</p>
                </div>
                <Button type="button" variant="outline" className="min-h-10 w-full sm:w-auto" onClick={addLanguageDetail} disabled={disabled}>
                  + {toolsCopy.addDetail}
                </Button>
              </div>

              {languageDetails.length > 0 && (
                <div className="mt-3 grid gap-3">
                  {languageDetails.map((detail, index) => (
                    <div key={`${idPrefix}-language-detail-${index}`} className="rounded-xl border bg-background/70 p-3">
                      <div className="grid gap-3 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)_auto] sm:items-end">
                        <div className="space-y-1.5">
                          <Label htmlFor={`${idPrefix}-detail-label-${index}`} className="text-xs">{toolsCopy.detailLabel}</Label>
                          <Input
                            id={`${idPrefix}-detail-label-${index}`}
                            value={detail.label ?? ''}
                            onChange={(event) => updateLanguageDetail(index, 'label', event.target.value)}
                            disabled={disabled}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor={`${idPrefix}-detail-value-${index}`} className="text-xs">{toolsCopy.detailValue}</Label>
                          <Input
                            id={`${idPrefix}-detail-value-${index}`}
                            value={detail.value ?? ''}
                            onChange={(event) => updateLanguageDetail(index, 'value', event.target.value)}
                            disabled={disabled}
                          />
                        </div>
                        <Button
                          type="button"
                          variant="destructive"
                          className="min-h-10 w-full sm:w-auto"
                          onClick={() => removeLanguageDetail(index)}
                          disabled={disabled}
                        >
                          {toolsCopy.removeDetail}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>}
          </div>
        )}
      </div>}

      {preferences.encounterSource && <div>
        <Button
          type="button"
          variant="outline"
          className="min-h-11 w-full justify-between border-brand/15 bg-brand/[0.035] px-4 hover:border-brand/30 hover:bg-brand/[0.07] aria-expanded:border-brand/30 aria-expanded:bg-brand/[0.08]"
          onClick={() => setIsContextOpen((current) => !current)}
          disabled={disabled}
          aria-expanded={isContextOpen}
        >
          <span>{isContextOpen ? listCopy.hideEncounterSource : `+ ${listCopy.showEncounterSource}`}</span>
          {encounterFilledCount > 0 && (
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
              {encounterFilledCount} {copy.filled}
            </span>
          )}
        </Button>

        {isContextOpen && (
          <div className="vocab-form-section vocab-pop-in mt-3 space-y-4 rounded-xl border p-4">
            <div className="space-y-2">
              <Label htmlFor={`${idPrefix}-encounter-source`}>
                {t.vocabulary.encounterSource} <span className="text-muted-foreground">({t.common.optional})</span>
              </Label>
              <Input
                id={`${idPrefix}-encounter-source`}
                value={encounterSource ?? ''}
                onChange={(event) => onEncounterSourceChange(event.target.value)}
                placeholder={t.vocabulary.encounterSourcePlaceholder}
                disabled={disabled}
              />
            </div>
          </div>
        )}
      </div>}
    </div>
  );
}
