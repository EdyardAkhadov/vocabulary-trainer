import { useRef, useState, type ReactNode } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { translations, type AppLanguage } from '../i18n/translations';
import { supabase } from '../lib/supabase';

type Props = {
  kind: 'pair' | 'topic';
  id: string;
  parentId: string;
  name: string;
  locale: AppLanguage;
  children: ReactNode;
  onEdit: () => void;
  onDeleted: () => void;
};

export function CollectionRow({ kind, id, parentId, name, locale, children, onEdit, onDeleted }: Props) {
  const t = translations[locale];
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const lock = useRef(false);
  async function remove() {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      const query = kind === 'pair'
        ? supabase.from('language_pairs').delete().eq('user_id', parentId)
        : supabase.from('topics').delete().eq('language_pair_id', parentId);
      const { error: failure } = await query.eq('id', id).select('id').single();
      if (failure) throw failure;
      onDeleted();
    } catch {
      setError(kind === 'pair' ? t.errors.deletePair : t.errors.deleteTopic);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  function confirmDelete() {
    Alert.alert(kind === 'pair' ? t.confirmations.deletePairTitle : t.confirmations.deleteTopicTitle,
      name + '\n\n' + (kind === 'pair' ? t.confirmations.deletePair : t.confirmations.deleteTopic),
      [{ text: t.common.cancel, style: 'cancel' }, { text: t.common.delete, style: 'destructive', onPress: () => void remove() }],
      { cancelable: true });
  }

  return <View style={styles.card}>
    <View style={styles.row}>
      <View style={styles.main} pointerEvents={busy ? 'none' : 'auto'}>{children}</View>
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" accessibilityLabel={t.common.edit + ', ' + name} disabled={busy} style={styles.button} onPress={onEdit}><Text style={styles.edit}>{t.common.edit}</Text></Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={t.common.delete + ', ' + name} disabled={busy} style={styles.button} onPress={confirmDelete}><Text style={styles.danger}>{t.common.delete}</Text></Pressable>
      </View>
    </View>
    {!!error && <Text accessibilityRole="alert" style={styles.danger}>{error}</Text>}
  </View>;
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, backgroundColor: '#fff' },
  row: { flexDirection: 'row', alignItems: 'center' },
  main: { flex: 1 },
  actions: { maxWidth: '42%' },
  button: { minHeight: 44, paddingHorizontal: 12, justifyContent: 'center' },
  edit: { fontWeight: '600', color: '#095cb9' },
  danger: { fontWeight: '600', color: '#a32235' },
});
