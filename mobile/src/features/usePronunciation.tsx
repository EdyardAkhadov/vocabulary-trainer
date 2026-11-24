import { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text } from 'react-native';
import { selectPronunciationVoice } from '../../../src/shared/speech/pronunciation';
import { voiceUnavailable } from '../../../src/shared/speech/voice-message';
import * as Speech from 'expo-speech';
import { speechCopy } from '../i18n/speech';
import type { AppLanguage } from '../i18n/translations';

export function usePronunciation(locale: AppLanguage, language?: string, strict = false) {
  const [active, setActive] = useState<string | null>(null);
  const current = useRef<string | null>(null);
  const generation = useRef(0);
  const startupTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const copy = speechCopy[locale];

  function stop() {
    clearTimeout(startupTimer.current);
    generation.current++;
    current.current = null;
    setActive(null);
    void Speech.stop().catch(() => {});
  }

  useEffect(() => () => {
    clearTimeout(startupTimer.current);
    generation.current++;
    if (current.current !== null) void Speech.stop().catch(() => {});
  }, []);

  async function toggle(key: string, text: string, rate = 0.9) {
    if (current.current === key) { stop(); return; }
    const id = ++generation.current;
    clearTimeout(startupTimer.current);
    current.current = key;
    setActive(key);
    function finish() {
      if (generation.current !== id) return;
      clearTimeout(startupTimer.current);
      current.current = null;
      setActive(null);
    }
    function fail() {
      if (generation.current !== id) return;
      finish();
      generation.current++;
      Alert.alert(language ? copy.listen + ' · ' + language : copy.listen, voiceUnavailable[locale]);
    }
    startupTimer.current = setTimeout(() => {
      if (id !== generation.current) return;
      fail();
      void Speech.stop().catch(() => {});
    }, 10000);
    try {
      await Speech.stop();
      if (id !== generation.current) return;
      if (!language) { fail(); return; }
      const voices = await Speech.getAvailableVoicesAsync();
      if (id !== generation.current) return;
      const voice = selectPronunciationVoice(voices.filter(v => v.identifier && v.language), v => v.language, language, strict);
      if (!voice) { fail(); return; }
      Speech.speak(text.trim(), {
        language: voice.language, voice: voice.identifier, rate,
        onStart: () => { if (id === generation.current) clearTimeout(startupTimer.current); },
        onDone: finish, onStopped: finish, onError: fail,
      });
    } catch {
      fail();
    }
  }

  function button(key: string, text: string) {
    const playing = active === key;
    const label = playing ? copy.stop : copy.listen;
    return <Pressable accessibilityRole="button" accessibilityLabel={label + ': ' + text}
      onPress={() => void toggle(key, text)} style={styles.button}>
      <Text style={styles.text}>{playing ? '\u25a0' : '\u25b6'} {label}</Text>
    </Pressable>;
  }
  return { button, stop, toggle, active };
}

const styles = StyleSheet.create({
  button: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 },
  text: { color: '#1063cc', fontWeight: '600' },
});
