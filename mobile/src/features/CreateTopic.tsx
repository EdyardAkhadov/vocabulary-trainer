import { useRef, useState } from 'react';
import { Keyboard, Pressable, Text, TextInput, View } from 'react-native';
import { CollectionColorPicker, styles } from './CollectionColorPicker';
import { duplicateNameCopy } from '../i18n/duplicate-name-copy';
import { translations, type AppLanguage } from '../i18n/translations';
import { supabase } from '../lib/supabase';

type Props = {
  pairId: string;
  locale: AppLanguage;
  colors: string[];
} & (
  | { topic?: undefined; onCreated: () => void }
  | { topic: { id: string; name: string; color_key: number | null }; onUpdated: (topic: { id: string; name: string; color_key: number | null }) => void; onCancel: () => void }
);

function comparable(value: string) {
  return value.trim().replace(/\s+/g, ' ').toLocaleLowerCase();
}

export function TopicForm(props: Props) {
  const { pairId, locale, colors, topic } = props;
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(topic?.name ?? '');
  const [colorKey, setColorKey] = useState<number | null>(topic?.color_key ?? null);
  const [duplicate, setDuplicate] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const locked = useRef(false);
  const t = translations[locale];
  const copy = duplicateNameCopy[locale];

  function close() {
    Keyboard.dismiss();
    if (props.topic) { props.onCancel(); return; }
    setOpen(false);
    setName('');
    setColorKey(null);
    setDuplicate(false);
    setError('');
  }

  async function save() {
    const trimmed = name.trim();
    if (!trimmed || locked.current) return;
    locked.current = true;
    setSaving(true);
    setError('');
    try {
      if (props.topic) {
        const { data, error } = await supabase.from('topics').update({ name: trimmed, color_key: colorKey })
          .eq('id', props.topic.id).eq('language_pair_id', pairId).select('id,name,color_key').single();
        if (error) throw error;
        Keyboard.dismiss();
        props.onUpdated(data);
        return;
      }
      if (!duplicate) {
        const { data, error: lookupError } = await supabase.from('topics')
          .select('name').eq('language_pair_id', pairId);
        if (lookupError) throw lookupError;
        if (data?.some((topic) => comparable(topic.name) === comparable(trimmed))) {
          setDuplicate(true);
          return;
        }
      }
      const { error: insertError } = await supabase.from('topics').insert({
        language_pair_id: pairId, name: trimmed, color_key: colorKey,
      });
      if (insertError) throw insertError;
      close();
      props.onCreated();
    } catch {
      setError(topic ? t.errors.updateTopic : t.errors.createTopic);
    } finally {
      locked.current = false;
      setSaving(false);
    }
  }

  if (!open && !topic) return (
    <Pressable accessibilityRole="button" style={styles.primary} onPress={() => setOpen(true)}>
      <Text style={styles.primaryText}>+ {t.topics.createButton}</Text>
    </Pressable>
  );

  return <View style={styles.form}>
    <Text style={styles.label}>{t.topics.topicName}</Text>
    <TextInput autoFocus editable={!saving} value={name} accessibilityLabel={t.topics.topicName}
      placeholder={t.topics.placeholder} style={styles.input}
      onChangeText={(value) => { setName(value); setDuplicate(false); setError(''); }} />
    <CollectionColorPicker locale={locale} colors={colors} colorKey={colorKey} setColorKey={setColorKey} saving={saving} mode="inherit" />
    {duplicate && <Text accessibilityRole="alert">{copy.topicTitle}. {copy.topicDescription}</Text>}
    {!!error && <Text accessibilityRole="alert">{error}</Text>}
    <Pressable accessibilityRole="button" disabled={saving || !name.trim()} onPress={() => void save()}
      style={[styles.primary, (saving || !name.trim()) && styles.disabled]}>
      <Text style={styles.primaryText}>{topic ? (saving ? t.common.saving : t.common.saveChanges)
        : saving ? t.topics.creating : duplicate ? copy.createAnyway : t.topics.createButton}</Text>
    </Pressable>
    <Pressable accessibilityRole="button" style={styles.option} disabled={saving} onPress={close}>
      <Text>{t.common.cancel}</Text>
    </Pressable>
  </View>;
}
