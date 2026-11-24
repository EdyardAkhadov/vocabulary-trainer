import { getLanguageName } from '../i18n/language-names';
import { useRef, useState } from 'react';
import { FlatList, Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CollectionColorPicker, styles } from './CollectionColorPicker';
import { duplicateNameCopy } from '../i18n/duplicate-name-copy';
import { translations, type AppLanguage } from '../i18n/translations';
import { supabase } from '../lib/supabase';

import { pairSemantics } from '../i18n/pair-semantics';

type Language = { id: string; code: string; name: string; native_name: string };
type Choice = { id: string; custom: string };
const empty: Choice = { id: '', custom: '' };
const other = 'custom';

function LanguageField({ label, languages, value, onChange, locale, disabled }: {
  label: string; languages: Language[]; value: Choice; onChange: (value: Choice) => void;
  locale: AppLanguage; disabled: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState('');
  const insets = useSafeAreaInsets();
  const t = translations[locale];
  const copy = t.languagePairs;
  const selected = languages.find((item) => item.id === value.id);
  const display = (item: Language) => getLanguageName(item.code, locale, item.native_name || item.name);
  const selection = value.id === other ? copy.otherLanguage : selected ? display(selected) : copy.selectLanguage;
  const needle = comparable(query);
  const matches = languages.filter((item) =>
    comparable(display(item)).includes(needle) || comparable(item.code).includes(needle) || comparable(item.name).includes(needle) || comparable(item.native_name || '').includes(needle));

  function closePicker() {
    Keyboard.dismiss();
    setExpanded(false);
    setQuery('');
  }

  function choose(id: string) {
    if (id !== value.id) onChange({ id, custom: '' });
    closePicker();
  }

  return <>
    <Text style={styles.label}>{label}</Text>
    <Pressable accessibilityRole="button" disabled={disabled} accessibilityLabel={label + ', ' + selection}
      accessibilityState={{ expanded }} onPress={() => { Keyboard.dismiss(); setExpanded(true); }}
      style={[styles.input, picker.trigger]}>
      <Text style={picker.text}>{selection}</Text><Text accessibilityElementsHidden>{'\u2304'}</Text>
    </Pressable>
    {expanded && <Modal transparent animationType="fade" onRequestClose={closePicker}>
      <KeyboardAvoidingView style={picker.overlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable accessibilityRole="button" accessibilityLabel={t.common.cancel}
          style={StyleSheet.absoluteFill} onPress={closePicker} />
        <View accessibilityViewIsModal style={[picker.sheet, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          <View style={picker.heading}>
            <Text accessibilityRole="header" style={picker.title}>{label}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={t.common.cancel} onPress={closePicker} style={picker.close}>
              <Text style={picker.closeText}>{'\u00d7'}</Text>
            </Pressable>
          </View>
          <TextInput style={styles.input} accessibilityLabel={t.vocabulary.search} placeholder={t.vocabulary.search}
            value={query} onChangeText={setQuery} autoCapitalize="none" autoCorrect={false} returnKeyType="search" />
          <FlatList data={matches} keyExtractor={(item) => item.id} keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false} style={picker.list}
            ListEmptyComponent={<Text style={picker.empty}>{t.vocabulary.noResults}</Text>}
            renderItem={({ item }) => (
              <Pressable accessibilityRole="radio" accessibilityState={{ checked: item.id === value.id }}
                android_ripple={{ color: '#dceafe' }} onPress={() => choose(item.id)}
                style={[picker.row, item.id === value.id && picker.selected]}>
                <Text style={picker.text}>{display(item)}</Text>
                {item.id === value.id && <Text style={picker.mark}>{'\u2713'}</Text>}
              </Pressable>
            )} />
          <Pressable accessibilityRole="button" style={picker.custom} onPress={() => choose(other)}>
            <Text style={picker.mark}>{copy.otherLanguage}</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>}
    {value.id === other && <TextInput style={styles.input} accessibilityLabel={copy.customLanguage}
      placeholder={copy.customLanguagePlaceholder} value={value.custom} editable={!disabled}
      onChangeText={(custom) => onChange({ ...value, custom })} />}
  </>;
}

export type EditablePair = {
  id: string; name: string; color_key: number | null;
  source_language_id: string | null; target_language_id: string | null;
  source_language_custom: string | null; target_language_custom: string | null;
};

type Props = {
  userId: string;
  languages: Language[];
  locale: AppLanguage;
  colors: string[];
} & (
  | { pair?: undefined; onCreated: () => void }
  | { pair: EditablePair; onUpdated: (pair: EditablePair) => void; onCancel: () => void }
);

function comparable(value: string) {
  return value.trim().replace(/\s+/g, ' ').toLocaleLowerCase();
}

export function LanguagePairForm(props: Props) {
  const { userId, languages, locale, colors, pair } = props;
  const [source, setSource] = useState<Choice>({ id: pair?.source_language_custom ? other : pair?.source_language_id ?? '', custom: pair?.source_language_custom ?? '' });
  const [target, setTarget] = useState<Choice>({ id: pair?.target_language_custom ? other : pair?.target_language_id ?? '', custom: pair?.target_language_custom ?? '' });
  const semantics = pairSemantics[locale];
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(pair?.name ?? '');
  const [colorKey, setColorKey] = useState<number | null>(pair?.color_key ?? null);
  const [duplicate, setDuplicate] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const locked = useRef(false);
  const t = translations[locale];
  const copy = duplicateNameCopy[locale];

  function close() {
    Keyboard.dismiss();
    if (props.pair) { props.onCancel(); return; }
    setOpen(false);
    setSource(empty);
    setTarget(empty);
    setName('');
    setColorKey(null);
    setDuplicate(false);
    setError('');
  }

  async function save() {
    const trimmed = name.trim();
    if (!trimmed || locked.current) return;
    if (!source.id || !target.id || (source.id === other && !source.custom.trim()) || (target.id === other && !target.custom.trim())) {
      setError(t.validation.fillAllFields);
      return;
    }
    if (source.id === target.id && (source.id !== other || comparable(source.custom) === comparable(target.custom))) {
      setError(t.validation.differentLanguages);
      return;
    }
    locked.current = true;
    setSaving(true);
    setError('');
    try {
      const values = {
        name: trimmed, vocabulary_model_version: 2,
        source_language_id: source.id === other ? null : source.id,
        target_language_id: target.id === other ? null : target.id,
        source_language_custom: source.id === other ? source.custom.trim() : null,
        target_language_custom: target.id === other ? target.custom.trim() : null,
      };
      if (props.pair) {
        const { data, error } = await supabase.from('language_pairs')
          .update({ ...values, ...(colorKey === null ? {} : { color_key: colorKey }) })
          .eq('id', props.pair.id).eq('user_id', userId)
          .select('id,name,color_key,source_language_id,target_language_id,source_language_custom,target_language_custom').single();
        if (error) throw error;
        Keyboard.dismiss();
        props.onUpdated(data);
        return;
      }
      const { data, error: lookupError } = await supabase.from('language_pairs')
        .select('name,color_key').eq('user_id', userId);
      if (lookupError) throw lookupError;
      if (!duplicate && data.some((row) => comparable(row.name) === comparable(trimmed))) {
        setDuplicate(true);
        return;
      }
      const keys = colors.map((_, index) => index);
      const available = keys.filter((key) => !data.some((row) => row.color_key === key));
      const candidates = available.length ? available : keys;
      const { error: insertError } = await supabase.from('language_pairs').insert({
        user_id: userId, ...values,
        color_key: colorKey ?? candidates[Math.floor(Math.random() * candidates.length)],
      });
      if (insertError) throw insertError;
      close();
      props.onCreated();
    } catch {
      setError(pair ? t.errors.updatePair : t.errors.createPair);
    } finally {
      locked.current = false;
      setSaving(false);
    }
  }

  if (!open && !pair) return (
    <Pressable accessibilityRole="button" style={styles.primary} onPress={() => setOpen(true)}>
      <Text style={styles.primaryText}>+ {t.languagePairs.createTitle}</Text>
    </Pressable>
  );

  return <View style={styles.form}>
    <LanguageField label={semantics.learningLabel} languages={languages} value={source} onChange={setSource} locale={locale} disabled={saving} />
    <LanguageField label={semantics.translationLabel} languages={languages} value={target} onChange={setTarget} locale={locale} disabled={saving} />
    <Text style={styles.label}>{t.languagePairs.name}</Text>
    <TextInput editable={!saving} value={name} accessibilityLabel={t.languagePairs.name}
      placeholder={t.languagePairs.namePlaceholder} style={styles.input}
      onChangeText={(value) => { setName(value); setDuplicate(false); setError(''); }} />
    <CollectionColorPicker locale={locale} colors={colors} colorKey={colorKey} setColorKey={setColorKey} saving={saving} mode="automatic" />
    {duplicate && <Text accessibilityRole="alert">{copy.pairTitle}. {copy.pairDescription}</Text>}
    {!!error && <Text accessibilityRole="alert">{error}</Text>}
    <Pressable accessibilityRole="button" disabled={saving || !name.trim()} onPress={() => void save()}
      style={[styles.primary, (saving || !name.trim()) && styles.disabled]}>
      <Text style={styles.primaryText}>{pair ? (saving ? t.common.saving : t.common.saveChanges)
        : saving ? t.languagePairs.creating : duplicate ? copy.createAnyway : t.languagePairs.createButton}</Text>
    </Pressable>
    <Pressable accessibilityRole="button" style={styles.option} disabled={saving} onPress={close}>
      <Text>{t.common.cancel}</Text>
    </Pressable>
  </View>;
}

const picker = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(21,43,70,0.32)' },
  sheet: { height: '78%', backgroundColor: '#fff', borderTopLeftRadius: 22, borderTopRightRadius: 22, paddingHorizontal: 18 },
  heading: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  title: { flex: 1, fontSize: 19, color: '#152b46', fontWeight: '700' },
  close: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  closeText: { color: '#52657b', fontSize: 24 },
  list: { flex: 1, marginTop: 8 },
  trigger: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 48, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  text: { flex: 1, color: '#152b46', fontSize: 16 },
  selected: { backgroundColor: '#e7f1ff' },
  mark: { fontWeight: '600', color: '#1063cc' },
  empty: { padding: 12, color: '#52657b' },
  custom: { minHeight: 46, justifyContent: 'center', paddingHorizontal: 12, borderTopWidth: 1, borderColor: '#e1e9f2' },
});
