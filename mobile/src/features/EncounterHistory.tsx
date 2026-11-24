import { useEffect, useRef, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { translations, type AppLanguage } from '../i18n/translations';
import { supabase } from '../lib/supabase';

const fields = 'id,context_text,encounter_source,encountered_at,is_initial';
type Encounter = {
  id: string;
  context_text: string | null;
  encounter_source: string | null;
  encountered_at: string;
  is_initial: boolean;
};

export function EncounterHistory({ wordId, locale }: { wordId: string; locale: AppLanguage }) {
  const t = translations[locale];
  const copy = t.wordDetails;
  const [expanded, setExpanded] = useState(false);
  const [entries, setEntries] = useState<Encounter[] | null>(null);
  const [retry, setRetry] = useState(0);
  const [loadError, setLoadError] = useState(false);
  const [editing, setEditing] = useState(false);
  const [source, setSource] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const lock = useRef(false);

  useEffect(() => {
    if (!expanded || entries !== null) return;
    let live = true;
    async function load() {
      try {
        const { data, error } = await supabase.from('word_encounters').select(fields)
          .eq('word_entry_id', wordId).order('encountered_at', { ascending: false });
        if (error) throw error;
        if (live) setEntries(data ?? []);
      } catch {
        if (live) setLoadError(true);
      }
    }
    void load();
    return () => { live = false; };
  }, [wordId, expanded, entries, retry]);

  async function save() {
    if (lock.current || entries === null) return;
    lock.current = true;
    setSaving(true);
    setSaveError('');
    try {
      const { data, error } = await supabase.from('word_encounters').insert({
        word_entry_id: wordId, encounter_source: source.trim() || null, context_text: null, is_initial: false,
      }).select(fields).single();
      if (error) throw error;
      setEntries((previous) => [data, ...(previous ?? [])]);
      Keyboard.dismiss();
      setSource('');
      setEditing(false);
    } catch (error) {
      setSaveError(error && typeof error === 'object' && 'message' in error ? String(error.message) : copy.saveEncounter);
    } finally {
      lock.current = false;
      setSaving(false);
    }
  }

  return <View style={styles.section}>
    <Pressable accessibilityRole="button" accessibilityState={{ expanded }}
      onPress={() => setExpanded(!expanded)} style={styles.row}>
      <Text style={styles.title}>{copy.encounterHistory}{entries ? ' (' + entries.length + ')' : ''}</Text>
      <Text>{expanded ? '\u2212' : '+'}</Text>
    </Pressable>
    {expanded && (entries === null ? (
      loadError ? <Pressable accessibilityRole="button" style={styles.action}
        onPress={() => { setLoadError(false); setRetry((value) => value + 1); }}><Text>{t.test.tryAgain}</Text></Pressable>
        : <Text>{t.common.loading}</Text>
    ) : <>
      {editing ? <>
        <Text>{t.vocabulary.encounterSource} ({t.common.optional})</Text>
        <TextInput style={styles.input} accessibilityLabel={t.vocabulary.encounterSource}
          editable={!saving} value={source} onChangeText={setSource} placeholder={t.vocabulary.encounterSourcePlaceholder} />
        {!!saveError && <Text accessibilityRole="alert">{saveError}</Text>}
        <Pressable accessibilityRole="button" disabled={saving} style={styles.action} onPress={() => void save()}>
          <Text style={styles.link}>{saving ? copy.savingEncounter : copy.saveEncounter}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" style={styles.action} disabled={saving}
          onPress={() => { setEditing(false); setSource(''); setSaveError(''); }}><Text>{t.common.cancel}</Text></Pressable>
      </> : <Pressable accessibilityRole="button" style={styles.action} onPress={() => setEditing(true)}>
        <Text style={styles.link}>+ {copy.sawAgain}</Text>
      </Pressable>}
      {entries.map((entry) => <View key={entry.id} style={styles.entry}>
        <Text style={styles.title}>{entry.is_initial ? copy.firstEncounter : copy.laterEncounter}</Text>
        <Text>{new Date(entry.encountered_at).toLocaleDateString(locale)}</Text>
        {!!entry.encounter_source && <Text selectable>{entry.encounter_source}</Text>}
        {!!entry.context_text && <Text selectable>{entry.context_text}</Text>}
      </View>)}
    </>)}
  </View>;
}

const styles = StyleSheet.create({
  section: { backgroundColor: '#f2f5fa', borderRadius: 12, paddingHorizontal: 14, paddingBottom: 6, gap: 6 },
  row: { minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { color: '#152b46', fontWeight: '600', flexShrink: 1 },
  action: { minHeight: 44, justifyContent: 'center' },
  link: { color: '#1063cc', fontWeight: '600' },
  input: { backgroundColor: '#fff', borderRadius: 10, minHeight: 46, paddingHorizontal: 10 },
  entry: { borderTopWidth: StyleSheet.hairlineWidth, borderColor: '#bdcad8', paddingVertical: 8, gap: 4 },
});
