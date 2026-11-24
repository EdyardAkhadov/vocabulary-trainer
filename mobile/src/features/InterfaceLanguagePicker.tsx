import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { APP_LANGUAGE_OPTIONS } from '../../../src/shared/i18n/app-language-options';
import { translations, type AppLanguage } from '../i18n/translations';
import { useLanguagePreference } from '../i18n/language-context';

export function InterfaceLanguagePicker() {
  const { language, save } = useLanguagePreference(),
    t = translations[language];
  const [open, setOpen] = useState(false),
    [busy, setBusy] = useState(false),
    [failed, setFailed] = useState(false);
  const lock = useRef(false);
  async function choose(value: AppLanguage) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setFailed(false);
    try {
      await save(value);
      setOpen(false);
    } catch {
      setFailed(true);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <View style={styles.panel}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen((v) => !v)}
        style={styles.trigger}
      >
        <Text style={styles.title}>{t.auth.interfaceLanguage}</Text>
        <Text style={styles.label}>
          {APP_LANGUAGE_OPTIONS.find((item) => item.value === language)?.label} {open ? '▴' : '▾'}
        </Text>
      </Pressable>
      {open && (
        <View accessibilityRole="radiogroup" accessibilityLabel={t.auth.interfaceLanguage}>
          {APP_LANGUAGE_OPTIONS.map((item) => (
            <Pressable
              key={item.value}
              accessibilityRole="radio"
              accessibilityState={{ checked: item.value === language, disabled: busy }}
              onPress={() => void choose(item.value)}
              disabled={busy}
              style={styles.row}
            >
              <Text style={styles.label}>{item.label}</Text>
              {item.value === language && <Text>✓</Text>}
            </Pressable>
          ))}
        </View>
      )}
      {busy && <Text>{t.common.saving}</Text>}
      {failed && <Text accessibilityRole="alert">{t.errors.saveProgress}</Text>}
    </View>
  );
}
const styles = StyleSheet.create({
  panel: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 12,
  },
  trigger: {
    minHeight: 52,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { color: '#152b46', fontSize: 16, fontWeight: '700', flexShrink: 1 },
  label: { fontSize: 16, color: '#075bbf' },
  row: {
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'space-between',
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: '#dce6f2',
  },
});
