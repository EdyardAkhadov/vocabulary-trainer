import { StyleSheet, Text, View } from 'react-native';
import { getListeningCopy } from '../../../../src/shared/i18n/listening';
import { getMobilePracticeCopy } from '../../../../src/shared/i18n/mobile-practice';
import { getQuickCopy } from '../../../../src/shared/i18n/quick-session';
import { getWrittenCopy } from '../../../../src/shared/i18n/written-tests';
import { quickSessionSizes } from '../../../../src/shared/study/quick-session';
import type { AppLanguage } from '../../i18n/translations';
import { Choice } from '../choice-test/TestControls';
import type { QuickPracticeOptions as Options } from './plan';

export function QuickPracticeOptions({
  language,
  options,
  onChange,
  disabled,
}: {
  language: AppLanguage;
  options: Options;
  onChange: (options: Options) => void;
  disabled: boolean;
}) {
  const copy = getQuickCopy(language);
  const written = getWrittenCopy(language);
  return (
    <View style={styles.panel}>
      <Text style={styles.hint}>{copy.hint}</Text>
      <Text accessibilityRole="header" style={styles.heading}>
        {copy.size}
      </Text>
      <View accessibilityRole="radiogroup" style={styles.row}>
        {quickSessionSizes.map((size) => (
          <View key={size} style={styles.option}>
            <Choice
              label={String(size)}
              selected={options.size === size}
              disabled={disabled}
              onPress={() => onChange({ ...options, size })}
            />
          </View>
        ))}
      </View>
      <View accessibilityRole="radiogroup" style={styles.group}>
        {(
          [
            ['mixed', getMobilePracticeCopy(language).mixed],
            ['choice', written.choice],
            ['written', written.written],
          ] as const
        ).map(([format, label]) => (
          <Choice
            key={format}
            label={label}
            selected={options.format === format}
            disabled={disabled}
            onPress={() =>
              onChange({ ...options, format, listening: format !== 'written' && options.listening })
            }
          />
        ))}
      </View>
      {options.format !== 'written' && (
        <Choice
          role="checkbox"
          label={getListeningCopy(language).include}
          selected={options.listening}
          disabled={disabled}
          onPress={() => onChange({ ...options, listening: !options.listening })}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { backgroundColor: '#fff', borderRadius: 16, padding: 16, gap: 12 },
  hint: { color: '#52657b', fontSize: 14 },
  heading: { color: '#152b46', fontSize: 17, fontWeight: '700' },
  row: { flexDirection: 'row', gap: 8 },
  option: { flex: 1 },
  group: { gap: 8 },
});
