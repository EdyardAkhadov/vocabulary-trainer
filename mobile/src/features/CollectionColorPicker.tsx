import { Pressable, StyleSheet, Text, View } from 'react-native';
import { collectionColors } from '../i18n/collection-colors';
import type { AppLanguage } from '../i18n/translations';

type Props = {
  locale: AppLanguage;
  colors: string[];
  colorKey: number | null;
  setColorKey: (value: number | null) => void;
  saving: boolean;
  mode: 'automatic' | 'inherit';
};

export function CollectionColorPicker({ locale, colors, colorKey, setColorKey, saving, mode }: Props) {
  const palette = collectionColors[locale];
  return <>
    <Text style={styles.label}>{palette.title}</Text>
    <View accessibilityRole="radiogroup" style={styles.options}>
      <Pressable accessibilityRole="radio" accessibilityState={{ checked: colorKey === null }}
        disabled={saving} style={[styles.option, colorKey === null && styles.selected]} onPress={() => setColorKey(null)}>
        <Text>{palette[mode]}</Text>
      </Pressable>
      {colors.map((color, index) => (
        <Pressable key={index} accessibilityRole="radio" accessibilityLabel={palette.names[index]}
          accessibilityState={{ checked: colorKey === index }} disabled={saving}
          style={[styles.option, colorKey === index && styles.selected]} onPress={() => setColorKey(index)}>
          <View style={[styles.dot, { backgroundColor: color }]} />
        </Pressable>
      ))}
    </View>
  </>;
}

export const styles = StyleSheet.create({
  form: { backgroundColor: '#fff', borderRadius: 16, padding: 16, gap: 10 },
  label: { fontWeight: '600', color: '#152b46' },
  input: { minHeight: 46, borderRadius: 10, borderWidth: 1, borderColor: '#cedae5', paddingHorizontal: 12 },
  options: { flexDirection: 'row', gap: 4, flexWrap: 'wrap' },
  option: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8, borderRadius: 10 },
  selected: { backgroundColor: '#e7f1ff', borderWidth: 1, borderColor: '#076cf6' },
  dot: { width: 24, height: 24, borderRadius: 12 },
  primary: { minHeight: 46, backgroundColor: '#1063cc', borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  primaryText: { color: '#fff', fontWeight: '700' },
  disabled: { opacity: 0.5 },
});
