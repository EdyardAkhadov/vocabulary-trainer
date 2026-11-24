import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { cardControlsTranslations } from '../i18n/card-controls-translations';
import { InterfaceLanguagePicker } from '../features/InterfaceLanguagePicker';
import { useAppLanguage } from '../i18n/language-context';
import { translations } from '../i18n/translations';
import { readCardControls, writeCardControls, type CardControls } from '../lib/card-controls';
import { useSessionUser } from '../lib/session';

const blue = '#076cf6';
const ink = '#152b46';

export default function SettingsScreen() {
  const user = useSessionUser();
  const language = useAppLanguage();
  const [controls, setControls] = useState<CardControls | null>(null);
  const [error, setError] = useState<'load' | 'save' | null>(null);
  const [retry, setRetry] = useState(0);
  const [saving, setSaving] = useState(false);
  const t = translations[language];
  const copy = cardControlsTranslations[language];


  useEffect(() => {
    let active = true;
    void readCardControls().then(
      (value) => {
        if (active) setControls(value);
      },
      () => {
        if (active) setError('load');
      },
    );
    return () => {
      active = false;
    };
  }, [retry]);

  async function selectControls(value: CardControls) {
    if (controls === value || saving) return;
    setSaving(true);
    setError(null);

    try {
      await writeCardControls(value);
      setControls(value);
    } catch {
      setError('save');
    } finally {
      setSaving(false);
    }
  }

  const options: { value: CardControls; label: string }[] = [
    { value: 'swipes-and-buttons', label: copy.swipesAndButtons },
    { value: 'buttons-only', label: copy.buttonsOnly },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={user ? ['left', 'right', 'bottom'] : ['top', 'left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        {!user && router.canGoBack() && <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.retry}>
          <Text style={styles.link}>{t.common.back}</Text>
        </Pressable>}
        <Text accessibilityRole="header" style={styles.title}>
          {copy.settings}
        </Text>
        <InterfaceLanguagePicker />
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel={copy.controls}
          style={styles.panel}
        >
          <Text style={styles.sectionTitle}>{copy.controls}</Text>
          {controls === null && !error && (
            <ActivityIndicator accessibilityLabel={t.common.loading} color={blue} />
          )}
          {controls !== null &&
            options.map(({ value, label }) => {
              const selected = controls === value;
              return (
                <Pressable
                  key={value}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected, disabled: saving }}
                  disabled={saving}
                  onPress={() => void selectControls(value)}
                  style={[styles.option, selected && styles.selected]}
                >
                  <View style={[styles.radio, selected && styles.radioSelected]}>
                    {selected && <View style={styles.dot} />}
                  </View>
                  <Text style={styles.optionLabel}>{label}</Text>
                </Pressable>
              );
            })}
          {saving && (
            <Text accessibilityLiveRegion="polite" style={styles.status}>
              {t.common.saving}
            </Text>
          )}
          {error && (
            <Text accessibilityRole="alert" style={styles.error}>
              {error === 'load' ? copy.loadError : copy.saveError}
            </Text>
          )}
          {error === 'load' && (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setError(null);
                setRetry((value) => value + 1);
              }}
              style={styles.retry}
            >
              <Text style={styles.link}>{t.test.tryAgain}</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f5f9ff' },
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: 18,
    paddingBottom: 24,
  },
  retry: { minHeight: 44, alignSelf: 'flex-start', justifyContent: 'center' },
  link: { color: blue, fontSize: 14, fontWeight: '600' },
  title: { color: ink, fontSize: 24, fontWeight: '800', marginTop: 8, marginBottom: 20 },
  panel: { backgroundColor: '#fff', borderRadius: 16, padding: 16, gap: 10 },
  sectionTitle: { color: ink, fontSize: 16, fontWeight: '700', marginBottom: 2 },
  option: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e1e9f2',
  },
  selected: { borderColor: blue, backgroundColor: '#e8f3ff' },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#64748b',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: { borderColor: blue },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: blue },
  optionLabel: { flex: 1, color: ink, fontSize: 15, fontWeight: '600' },
  status: { color: '#64748b', fontSize: 14 },
  error: { color: '#b42336', fontSize: 14 },
});
