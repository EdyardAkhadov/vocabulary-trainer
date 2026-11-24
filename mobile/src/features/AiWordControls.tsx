import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getAiChoices } from '../../../src/shared/i18n/ai-choices';
import { pronunciationVariantTranslations } from '../../../src/shared/i18n/pronunciation-variant-translations';
import { getQuickAddSteps } from '../../../src/shared/i18n/quick-add-steps';
import type { EnglishPronunciationLocale } from '../../../src/shared/speech/pronunciation';
import type { WordEnrichmentSuggestion } from '../../../src/shared/word-list/word-enrichment';
import { translations, type AppLanguage } from '../i18n/translations';
import { wordFormTranslations } from '../i18n/word-form-translations';
import { Action, Choice } from './choice-test/TestControls';

type Props = {
  language: AppLanguage;
  canRequest: boolean;
  pending: boolean;
  disabled: boolean;
  error: string;
  suggestion: WordEnrichmentSuggestion | null;
  applied: boolean;
  accent: EnglishPronunciationLocale | null;
  onAccent: (accent: EnglishPronunciationLocale) => void;
  onRequest: () => void;
  onPart: (part: 'noun' | 'verb') => void;
  onSense: (sense: WordEnrichmentSuggestion['senses'][number]) => void;
  onManual: () => void;
};

export function AiWordControls({
  language,
  canRequest,
  pending,
  disabled,
  error,
  suggestion,
  applied,
  accent,
  onAccent,
  onRequest,
  onPart,
  onSense,
  onManual,
}: Props) {
  const copy = translations[language].smartAdd;
  const choices = getAiChoices(language);
  const steps = getQuickAddSteps(language);
  const parts =
    suggestion && suggestion.availableParts.length > 1 ? suggestion.availableParts : null;
  const senses = !parts && suggestion && suggestion.senses.length > 1 ? suggestion.senses : null;
  const accents = pronunciationVariantTranslations[language];
  const locked = pending || disabled;

  return (
    <View style={styles.section}>
      {!applied && <Text style={styles.muted}>{choices.inputHint}</Text>}
      {accent && (
        <View accessibilityRole="radiogroup" accessibilityLabel={accents.title} style={styles.row}>
          {(['en-GB', 'en-US'] as const).map((value) => (
            <View key={value} style={styles.item}>
              <Choice
                label={value === 'en-GB' ? accents.british : accents.american}
                disabled={locked || !!parts || !!senses}
                selected={accent === value}
                onPress={() => onAccent(value)}
              />
            </View>
          ))}
        </View>
      )}
      {!!error && (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      )}
      {parts ? (
        <View style={styles.section}>
          <Text style={styles.heading}>{steps.choosePart}</Text>
          <View style={styles.row}>
            {parts.map((part) => (
              <View key={part} style={styles.item}>
                <Action
                  label={wordFormTranslations[language].partOfSpeech[part]}
                  disabled={locked}
                  onPress={() => onPart(part)}
                />
              </View>
            ))}
          </View>
        </View>
      ) : senses ? (
        <View style={styles.section}>
          <Text style={styles.heading}>{choices.meaning}</Text>
          {senses.map((sense, index) => (
            <Pressable
              key={`${sense.translation}-${index}`}
              accessibilityRole="button"
              accessibilityState={{ disabled: locked }}
              disabled={locked}
              onPress={() => onSense(sense)}
              style={({ pressed }) => [styles.sense, (pressed || locked) && styles.dim]}
            >
              <Text style={styles.heading}>{sense.translation}</Text>
              {!!sense.description && <Text style={styles.muted}>{sense.description}</Text>}
            </Pressable>
          ))}
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: locked || !canRequest, busy: pending }}
          disabled={locked || !canRequest}
          onPress={onRequest}
          style={({ pressed }) => [styles.ai, (pressed || locked || !canRequest) && styles.dim]}
        >
          <Text style={styles.aiText}>
            ✦ {pending ? copy.aiWorking : applied ? copy.regenerate : copy.aiButton}
          </Text>
        </Pressable>
      )}
      {(parts || senses) &&
        (pending ? (
          <Text accessibilityLiveRegion="polite" style={styles.muted}>
            {copy.aiWorking}
          </Text>
        ) : (
          <Action label={steps.manual} disabled={disabled} onPress={onManual} />
        ))}
      {applied && !parts && !senses && (
        <Text accessibilityLiveRegion="polite" style={styles.heading}>
          {steps.review}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 8 },
  row: { flexDirection: 'row', gap: 8 },
  item: { flex: 1 },
  heading: { color: '#152b46', fontSize: 15, fontWeight: '700' },
  muted: { color: '#52657b', fontSize: 13, lineHeight: 18 },
  error: { color: '#b42336', fontSize: 14 },
  sense: {
    minHeight: 48,
    padding: 12,
    gap: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#d7c9fc',
    backgroundColor: '#faf8ff',
  },
  ai: {
    minHeight: 48,
    paddingHorizontal: 12,
    paddingVertical: 9,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#6338d9',
  },
  aiText: { color: '#fff', fontWeight: '700', fontSize: 15, textAlign: 'center' },
  dim: { opacity: 0.55 },
});
