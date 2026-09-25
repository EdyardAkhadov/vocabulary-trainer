import { Link } from 'react-router';

import { useAppLanguage } from '@/app/providers/LanguageProvider';
import type { DictionaryGroup } from '@/entities/dictionary/api';
import type { Language } from '@/entities/language/api';
import { getPairColorStyles, getTopicColorKey } from '@/entities/language-pair/colors';
import { getPairLanguageName } from '@/entities/language-pair/display';
import { cn } from '@/lib/utils';
import { wordFormTranslations, type PartOfSpeechValue } from '@/shared/i18n/word-form-translations';
import { useWordFieldPreferences } from '@/shared/preferences/word-field-preferences';
import { PronunciationLocaleBadge } from '@/shared/speech/PronunciationVariantField';
import { HighlightedWordText } from '@/shared/text/HighlightedWordText';

type DictionaryWordListProps = {
  groups: DictionaryGroup[];
  languages: Language[];
  learnedWordIds: Set<string>;
};

export function DictionaryWordList({ groups, languages, learnedWordIds }: DictionaryWordListProps) {
  const { language: appLanguage, t } = useAppLanguage();
  const { preferences } = useWordFieldPreferences();
  const wordFormCopy = wordFormTranslations[appLanguage];

  if (groups.length === 0) {
    return (
      <div className="rounded-xl border border-dashed p-6 text-center sm:p-8">
        <p className="font-medium">{t.vocabulary.noResults}</p>
        <p className="mt-1 text-sm text-muted-foreground">{t.vocabulary.noResultsDescription}</p>
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      {groups.map((group) => {
        const learnedCount = group.occurrences.filter((occurrence) =>
          learnedWordIds.has(occurrence.wordEntry.id),
        ).length;
        const allLearned = learnedCount === group.occurrences.length;

        return (
          <article key={group.key} className="rounded-xl border bg-card p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="wrap-break-word text-xl font-bold text-emerald-800 dark:text-emerald-300">
                  {group.learningText}
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  {group.occurrences.length} {t.vocabulary.entries}
                </p>
              </div>

              <span
                className={
                  allLearned
                    ? 'inline-flex min-h-7 items-center rounded-full border border-green-600/30 bg-green-500/10 px-2.5 text-xs font-medium text-green-700 dark:text-green-400'
                    : 'inline-flex min-h-7 items-center rounded-full border bg-muted/40 px-2.5 text-xs font-medium text-muted-foreground'
                }
              >
                {allLearned ? `✓ ${t.words.learned}` : t.words.learning}
              </span>
            </div>

            <div className="mt-4 grid gap-3">
              {group.occurrences.map((occurrence) => {
                const translationLanguageName = getPairLanguageName(
                  occurrence.pair,
                  'target',
                  languages,
                  appLanguage,
                  t.languagePairs.language2,
                );
                const pairColor = getPairColorStyles(
                  getTopicColorKey(occurrence.topic, occurrence.pair.color_key),
                );
                const sourceLanguageCode = occurrence.pair.source_language_id
                  ? (languages.find(
                      (language) => language.id === occurrence.pair.source_language_id,
                    )?.code ?? null)
                  : null;
                const partOfSpeechLabel = occurrence.wordEntry.part_of_speech
                  ? (wordFormCopy.partOfSpeech[
                      occurrence.wordEntry.part_of_speech as PartOfSpeechValue
                    ] ?? occurrence.wordEntry.part_of_speech)
                  : null;

                return (
                  <div
                    key={occurrence.wordEntry.id}
                    className="group relative isolate rounded-lg border bg-background/60 p-3 transition-all hover:border-brand/25 hover:bg-background hover:shadow-sm"
                  >
                    <Link
                      to={`/app/word/${occurrence.wordEntry.id}`}
                      aria-label={`${group.learningText} — ${occurrence.wordEntry.target_text}`}
                      className="absolute inset-0 z-0 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-brand/35"
                    />

                    <div className="pointer-events-none relative z-10">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="min-w-0 wrap-break-word font-medium">
                          <span className="text-xs font-normal text-muted-foreground">
                            {translationLanguageName}:{' '}
                          </span>
                          {occurrence.wordEntry.target_text}
                        </p>
                        {learnedWordIds.has(occurrence.wordEntry.id) && (
                          <span className="text-xs font-medium text-green-700 dark:text-green-400">
                            ✓ {t.words.learned}
                          </span>
                        )}
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        {preferences.transcription && occurrence.wordEntry.transcription && (
                          <span className="text-xs font-medium text-muted-foreground">
                            {occurrence.wordEntry.transcription}
                            {sourceLanguageCode === 'en' && (
                              <PronunciationLocaleBadge
                                locale={occurrence.wordEntry.pronunciation_locale}
                                className="ml-1.5 align-middle"
                              />
                            )}
                          </span>
                        )}
                        {preferences.partOfSpeech && partOfSpeechLabel && (
                          <span className="rounded-full border bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                            {partOfSpeechLabel}
                          </span>
                        )}
                      </div>

                      {preferences.meaning && occurrence.wordEntry.meaning && (
                        <p className="mt-2 wrap-break-word text-sm text-muted-foreground">
                          <span className="font-medium text-foreground">{t.words.meaning}: </span>
                          {occurrence.wordEntry.meaning}
                        </p>
                      )}

                      {preferences.examples && occurrence.wordEntry.example_text && (
                        <div className="mt-2 rounded-lg bg-muted/35 p-2.5 text-sm">
                          <p>
                            <HighlightedWordText
                              text={occurrence.wordEntry.example_text}
                              word={occurrence.wordEntry.source_text}
                              languageCode={sourceLanguageCode}
                            />
                          </p>
                          {occurrence.wordEntry.example_translation && (
                            <p className="mt-1 wrap-break-word text-xs text-muted-foreground">
                              {occurrence.wordEntry.example_translation}
                            </p>
                          )}
                        </div>
                      )}

                      {preferences.languageDetails &&
                        occurrence.wordEntry.language_details.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {occurrence.wordEntry.language_details.map((detail, index) => (
                              <span
                                key={`${detail.label}-${index}`}
                                className="rounded-full border bg-background/70 px-2 py-0.5 text-[11px] text-muted-foreground"
                              >
                                <span className="font-semibold text-foreground">
                                  {detail.label}:
                                </span>{' '}
                                {detail.value}
                              </span>
                            ))}
                          </div>
                        )}

                      {preferences.encounterSource && occurrence.wordEntry.encounter_source && (
                        <p className="mt-2 wrap-break-word text-xs text-muted-foreground">
                          {t.vocabulary.encounterSource}: {occurrence.wordEntry.encounter_source}
                        </p>
                      )}

                      <div className="pointer-events-auto relative z-20 mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <Link
                          to={`/app/pair/${occurrence.pair.id}`}
                          className={cn(
                            'rounded-full border px-2.5 py-1 font-medium transition-colors hover:brightness-95',
                            pairColor.badge,
                          )}
                        >
                          {occurrence.pair.name}
                        </Link>
                        <Link
                          to={`/app/pair/${occurrence.pair.id}/topic/${occurrence.topic.id}`}
                          className="rounded-full border px-2.5 py-1 hover:text-foreground"
                        >
                          {occurrence.topic.name}
                        </Link>
                        <Link
                          to={`/app/word/${occurrence.wordEntry.id}`}
                          className="ml-auto inline-flex min-h-9 items-center rounded-lg px-2.5 font-semibold text-brand transition-colors hover:bg-brand/10"
                        >
                          {t.wordDetails.viewDetails} →
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </article>
        );
      })}
    </div>
  );
}
