import { Pressable, StyleSheet, Text } from 'react-native';

const blue = '#076cf6';
const ink = '#152b46';

export function Action({
  label,
  onPress,
  disabled,
  primary,
  dimWhenDisabled = true,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  primary?: boolean;
  dimWhenDisabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        primary && styles.primary,
        (pressed || (disabled && dimWhenDisabled)) && styles.dimmed,
      ]}
    >
      <Text style={[styles.buttonText, primary && styles.primaryText]}>{label}</Text>
    </Pressable>
  );
}

export function Choice({
  label,
  selected,
  role = 'radio',
  onPress,
  disabled,
  tone,
  status,
}: {
  label: string;
  selected: boolean;
  role?: 'radio' | 'checkbox';
  onPress: () => void;
  disabled?: boolean;
  tone?: 'correct' | 'wrong';
  status?: string;
}) {
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityLabel={status ? `${label}, ${status}` : label}
      accessibilityState={{ checked: selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.choice,
        selected && styles.selected,
        tone === 'correct' && styles.correctChoice,
        tone === 'wrong' && styles.wrongChoice,
        pressed && styles.dimmed,
      ]}
    >
      <Text style={styles.choiceText}>{label}</Text>
      {tone && <Text accessible={false} style={[styles.mark, tone === 'correct' ? styles.correctMark : styles.wrongMark]}>
        {tone === 'correct' ? '✓' : '×'}
      </Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  choice: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#d5e2ef',
    borderRadius: 12,
  },
  selected: { backgroundColor: '#e8f3ff', borderColor: blue },
  choiceText: { flex: 1, color: ink, fontSize: 16, fontWeight: '600' },
  mark: { fontSize: 19, fontWeight: '700' },
  correctMark: { color: '#087a52' },
  wrongMark: { color: '#b42336' },
  correctChoice: { backgroundColor: '#ddf6ec', borderColor: '#16875e' },
  wrongChoice: { backgroundColor: '#fde5e8', borderColor: '#b42336' },
  button: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#c5dfff',
    borderRadius: 12,
    padding: 12,
  },
  buttonText: { color: blue, fontSize: 15, fontWeight: '700', textAlign: 'center' },
  primary: { backgroundColor: '#065fd8', borderColor: '#065fd8' },
  primaryText: { color: '#fff' },
  dimmed: { opacity: 0.65 },
});
