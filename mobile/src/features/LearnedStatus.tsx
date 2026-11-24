import { useRef, useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { translations, type AppLanguage } from '../i18n/translations';
import { setWordLearned } from '../lib/study';

export function LearnedStatus({ userId, wordId, name, learned, locale, onSaved }: {
  userId: string; wordId: string; name: string; learned: boolean; locale: AppLanguage;
  onSaved: (wordId: string, next: boolean) => void;
}) {
  const t = translations[locale];
  const [pending, setPending] = useState<boolean | null>(null);
  const [failed, setFailed] = useState(false);
  const lock = useRef(false);
  const checked = pending ?? learned;

  async function change(next: boolean) {
    if (lock.current) return;
    lock.current = true;
    setPending(next);
    setFailed(false);
    try {
      await setWordLearned(userId, wordId, next);
      onSaved(wordId, next);
    } catch {
      setFailed(true);
    } finally {
      lock.current = false;
      setPending(null);
    }
  }

  return <View>
    <View style={styles.row}>
      <Text style={[styles.badge, checked && styles.learned]}>{checked ? '\u2713 ' + t.words.learned : t.words.learning}</Text>
      <Switch accessibilityLabel={name + ', ' + t.words.learned} value={checked}
        trackColor={{ false: '#bac6d2', true: '#15815d' }} disabled={pending !== null}
        onValueChange={(next) => void change(next)} />
    </View>
    {failed && <Text accessibilityRole="alert" style={styles.error}>{t.errors.saveProgress}</Text>}
  </View>;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48, gap: 8 },
  badge: { flexShrink: 1, borderRadius: 16, borderWidth: 1, borderColor: '#c4cbce', paddingHorizontal: 9, paddingVertical: 4, backgroundColor: '#f7f8f8', color: '#505c62', fontWeight: '600' },
  learned: { borderColor: '#86cfaa', backgroundColor: '#def4e8', color: '#126047' },
  error: { color: '#a32235' },
});
