import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppLanguage } from '../i18n/language-context';
import { translations } from '../i18n/translations';

export function QuickAddButton({
  pairId,
  topicId,
  compact = false,
}: {
  pairId?: string;
  topicId?: string;
  compact?: boolean;
}) {
  const label = translations[useAppLanguage()].words.addTitle;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={4}
      onPress={() =>
        router.navigate({
          pathname: '/add-word',
          params: { quick: '1', ...(pairId ? { pairId } : {}), ...(topicId ? { topicId } : {}) },
        })
      }
      style={({ pressed }) => [styles.button, compact && styles.compact, pressed && styles.pressed]}
    >
      <View pointerEvents="none" style={styles.glow} />
      <Text accessible={false} style={styles.plus}>
        +
      </Text>
      <Text accessible={false} style={[styles.spark, compact && styles.compactSpark]}>
        ✦
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 56,
    height: 52,
    overflow: 'hidden',
    borderRadius: 17,
    backgroundColor: '#6338d9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  compact: { width: 48, height: 44, borderRadius: 14 },
  pressed: { opacity: 0.76, transform: [{ scale: 0.95 }] },
  glow: {
    position: 'absolute',
    width: 50,
    height: 46,
    borderRadius: 28,
    top: -19,
    right: -18,
    backgroundColor: '#8757f0',
  },
  plus: {
    color: '#fff',
    fontSize: 30,
    lineHeight: 34,
    fontWeight: '500',
    includeFontPadding: false,
  },
  spark: { position: 'absolute', top: 4, right: 7, color: '#f3eaff', fontSize: 14 },
  compactSpark: { top: 2, right: 5 },
});
