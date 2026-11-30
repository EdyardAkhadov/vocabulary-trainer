import { partOfSpeechValues, type PartOfSpeechValue } from '../i18n/word-form-translations';
import { normalizeLanguageDetails, type LanguageDetail } from './language-details';
import type { EnglishPronunciationLocale } from '../speech/pronunciation';

export type AiConfidence = 'high' | 'medium' | 'low';

export type WordEnrichmentSuggestion = {
  senses: { translation: string; description: string }[];
  availableParts: PartOfSpeechValue[];
  learningText: string;
  translation: string;
  meaning: string;
  partOfSpeech: string;
  transcription: string;
  example: string;
  exampleTranslation: string;
  languageDetails: LanguageDetail[];
  confidence: AiConfidence;
  notes: string;
};

export type EnrichWordInput = {
  sourceLanguageCode?: string | null;
  preferredPartOfSpeech?: string;
  preferredSense?: string;
  sourceText: string;
  sourceLanguage: string;
  targetLanguage: string;
  contextText?: string | null;
  pronunciationLocale?: EnglishPronunciationLocale | null;
  regenerate?: boolean;
};

export class AiEnrichmentError extends Error {
  code: 'quota' | 'not_configured' | 'unavailable' | 'invalid_card' | 'unknown';

  constructor(message: string, code: AiEnrichmentError['code'] = 'unknown') {
    super(message);
    this.name = 'AiEnrichmentError';
    this.code = code;
  }
}

export type WordEnrichmentTransport = (body: Record<string, unknown>) => Promise<{
  data: unknown;
  error: { message: string; context?: unknown } | null;
}>;

export async function requestWordEnrichment(
  input: EnrichWordInput,
  invoke: WordEnrichmentTransport,
): Promise<WordEnrichmentSuggestion> {
  const { data, error } = await invoke({
    sourceLanguageCode: input.sourceLanguageCode,
    preferredPartOfSpeech: input.preferredPartOfSpeech,
    preferredSense: input.preferredSense,
    sourceText: input.sourceText.trim(),
    sourceLanguage: input.sourceLanguage.trim(),
    targetLanguage: input.targetLanguage.trim(),
    contextText: input.contextText?.trim() || null,
    pronunciationLocale: input.pronunciationLocale ?? null,
    regenerate: input.regenerate === true,
  });

  if (error) {
    const context = error.context as Response | undefined;
    let code: AiEnrichmentError['code'] = 'unavailable';
    let message = error.message;

    if (context) {
      try {
        const payload = (await context.clone().json()) as { code?: string; error?: string };
        message = payload.error || message;

        if (payload.code === 'invalid_card') code = 'invalid_card';
        if (payload.code === 'quota') code = 'quota';
        if (payload.code === 'not_configured') code = 'not_configured';
      } catch {
        // Keep the generic invoke error when the response is not JSON.
      }
    }

    throw new AiEnrichmentError(message, code);
  }

  if (!data || typeof data !== 'object' || !('suggestion' in data)) {
    throw new AiEnrichmentError('Invalid AI response');
  }

  const rawSuggestion = (data as { suggestion?: unknown }).suggestion;

  if (!rawSuggestion || typeof rawSuggestion !== 'object') {
    throw new AiEnrichmentError('Invalid AI suggestion');
  }

  const raw = rawSuggestion as Record<string, unknown>;
  if (!Array.isArray(raw.availableParts) || !Array.isArray(raw.senses)) {
    throw new AiEnrichmentError(
      'Update the enrich-word function to enable grammatical choices',
      'not_configured',
    );
  }
  const asText = (value: unknown) => (typeof value === 'string' ? value.trim() : '');
  const rawConfidence = asText(raw.confidence);
  const confidence: AiConfidence =
    rawConfidence === 'high' || rawConfidence === 'medium' ? rawConfidence : 'low';

  const suggestion: WordEnrichmentSuggestion = {
    senses: Array.isArray(raw.senses)
      ? raw.senses
          .filter((s): s is { translation: string; description: string } =>
            Boolean(
              s &&
              typeof s === 'object' &&
              typeof s.translation === 'string' &&
              s.translation.trim() &&
              typeof s.description === 'string',
            ),
          )
          .slice(0, 8)
      : [],
    availableParts: Array.isArray(raw.availableParts)
      ? [
          ...new Set(
            raw.availableParts.filter(
              (part): part is PartOfSpeechValue => partOfSpeechValues.includes(part),
            ),
          ),
        ]
      : [],
    learningText: asText(raw.learningText) || input.sourceText.trim(),
    translation: asText(raw.translation),
    meaning: asText(raw.meaning),
    partOfSpeech: asText(raw.partOfSpeech),
    transcription: asText(raw.transcription),
    example: asText(raw.example),
    exampleTranslation: asText(raw.exampleTranslation),
    languageDetails: normalizeLanguageDetails(raw.languageDetails),
    confidence,
    notes: asText(raw.notes),
  };

  if (!suggestion.translation) {
    throw new AiEnrichmentError('AI returned an empty translation');
  }

  return suggestion;
}
