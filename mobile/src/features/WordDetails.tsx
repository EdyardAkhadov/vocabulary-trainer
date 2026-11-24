import { EncounterHistory } from './EncounterHistory';
import { usePronunciation } from './usePronunciation';
import { normalizeEnglishPronunciationLocale } from '../../../src/shared/speech/pronunciation';
import { useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { translations, type AppLanguage } from '../i18n/translations';
import { partOfSpeechValues, wordFormTranslations, type PartOfSpeechValue } from '../i18n/word-form-translations';

export type TopicWord = {
  id: string;
  source_text: string;
  target_text: string;
  meaning: string | null;
  transcription: string | null;
  pronunciation_locale: string | null;
  context_text: string | null;
  encounter_source: string | null;
  part_of_speech: string | null;
  example_text: string | null;
  example_translation: string | null;
  language_details: { label: string; value: string }[] | null;
  created_at: string;
};

function Field({ label, value }: { label: string; value?: string | null }) {
  if (!value?.trim()) return null;
  return <View style={styles.field}>
    <Text style={styles.label}>{label}</Text>
    <Text selectable style={styles.value}>{value}</Text>
  </View>;
}

export function WordDetails({ word, locale, sourceLocale, close, onSaved, onDeleted }: { word: TopicWord; locale: AppLanguage; sourceLocale?: string; close: () => void; onSaved: (word: TopicWord) => void; onDeleted: (id: string) => void }) {
  const t = translations[locale];
  const form = wordFormTranslations[locale];
  const insets = useSafeAreaInsets();
  const isEnglish = sourceLocale?.split('-')[0] === 'en';
  const accent = isEnglish ? normalizeEnglishPronunciationLocale(word.pronunciation_locale) : null;
  const speech = usePronunciation(locale, accent ?? sourceLocale, !!accent);
  const part = word.part_of_speech;
  const [draft, setDraft] = useState<TopicWord | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const busy = useRef(false);
  const fields = [
    ['source_text', t.placeholders.sourceWord], ['target_text', t.placeholders.targetWord],
    ['meaning', t.words.meaning], ['transcription', form.transcription],
    ['example_text', t.smartAdd.example], ['example_translation', t.smartAdd.exampleTranslation],
    ['context_text', t.wordDetails.currentContext], ['encounter_source', t.vocabulary.encounterSource],
  ] as const;

  function dismiss() {
    if (busy.current) return;
    if (confirmDelete) { setConfirmDelete(false); setError(''); return; }
    if (!draft) { close(); return; }
    Keyboard.dismiss();
    setDraft(null);
    setError('');
  }

  async function deleteWord() {
    if (!confirmDelete || busy.current) return;
    busy.current = true;
    setSaving(true);
    setError('');
    try {
      const { error: failure } = await supabase.from('word_entries').delete().eq('id', word.id).select('id').single();
      if (failure) throw failure;
      onDeleted(word.id);
    } catch {
      setError(t.errors.deleteWord);
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  async function save() {
    if (!draft || busy.current || !draft.source_text.trim() || !draft.target_text.trim()) return;
    const changes: Record<string, unknown> = {};
    for (const key of [...fields.map(([key]) => key), 'part_of_speech', 'pronunciation_locale'] as const) {
      if (draft[key] !== word[key]) changes[key] = draft[key]?.trim() || null;
    }
    if (draft.language_details !== word.language_details) {
      changes.language_details = draft.language_details?.map(({ label, value }) => ({ label: label.trim(), value: value.trim() })) ?? [];
    }
    if (!Object.keys(changes).length) { dismiss(); return; }
    busy.current = true;
    setSaving(true);
    setError('');
    try {
      const { data, error: failure } = await supabase.from('word_entries').update(changes).eq('id', word.id).select().single();
      if (failure) throw failure;
      onSaved(data as TopicWord);
      Keyboard.dismiss();
      setDraft(null);
    } catch {
      setError(t.errors.updateWord);
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  const incomplete = !draft?.source_text.trim() || !draft.target_text.trim() ||
    draft.language_details?.some((item) => !item?.label?.trim() || !item?.value?.trim());

  return <Modal transparent animationType="fade" onRequestClose={dismiss}>
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[styles.overlay, { paddingTop: insets.top + 12 }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={t.common.cancel}
        onPress={dismiss} style={StyleSheet.absoluteFill} />
      <View accessibilityViewIsModal style={[styles.sheet, { paddingBottom: Math.max(12, insets.bottom) }]}>
        <View style={styles.header}>
          <Text accessibilityRole="header" style={styles.heading}>{draft ? t.words.editTitle : t.wordDetails.title}</Text>
          {!draft && !confirmDelete && <Pressable accessibilityRole="button" style={styles.edit} onPress={() => { speech.stop(); setDraft(word); }}>
            <Text style={styles.buttonText}>{t.common.edit}</Text>
          </Pressable>}
          {!draft && !confirmDelete && <Pressable accessibilityRole="button" style={[styles.deleteButton, { marginLeft: 6 }]}
            onPress={() => { speech.stop(); setConfirmDelete(true); }}>
            <Text style={styles.deleteText}>{t.common.delete}</Text>
          </Pressable>}
          <Pressable accessibilityRole="button" accessibilityLabel={t.common.cancel} onPress={dismiss} style={styles.close}>
            <Text style={styles.value}>{'\u00d7'}</Text>
          </Pressable>
        </View>
        <ScrollView key={confirmDelete ? 'delete' : draft ? 'edit' : 'read'} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          {confirmDelete ? <>
            <Text accessibilityRole="header" style={styles.word}>{t.confirmations.deleteWordTitle}</Text>
            <Text style={styles.value}>{word.source_text} {'\u2192'} {word.target_text}</Text>
            <Text>{t.confirmations.deleteWord}</Text>
            {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
            <Pressable accessibilityRole="button" disabled={saving} style={styles.chip} onPress={dismiss}>
              <Text>{t.common.cancel}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" disabled={saving} style={[styles.deleteButton, saving && styles.disabled]} onPress={() => void deleteWord()}>
              <Text style={styles.deleteText}>{t.common.delete}</Text>
            </Pressable>
          </> : draft ? <>
            {fields.map(([key, label]) => <View key={key} style={styles.field}>
              <Text style={styles.label}>{label}</Text>
              <TextInput accessibilityLabel={label} editable={!saving} style={styles.input} multiline
                value={draft[key] ?? ''} onChangeText={(value) => setDraft({ ...draft, [key]: value })} />
            </View>)}
            <Text style={styles.label}>{t.smartAdd.partOfSpeech}</Text>
            <View style={styles.wrap}>{partOfSpeechValues.map((id) => <Pressable key={id} disabled={saving}
              accessibilityRole="button" accessibilityState={{ selected: draft.part_of_speech === id }}
              style={[styles.chip, draft.part_of_speech === id && styles.active]}
              onPress={() => setDraft({ ...draft, part_of_speech: draft.part_of_speech === id ? null : id })}>
              <Text>{form.partOfSpeech[id]}</Text>
            </Pressable>)}</View>
            {isEnglish && <View style={styles.wrap}>{['en-GB', 'en-US'].map((id) => <Pressable key={id} disabled={saving}
              accessibilityRole="button" accessibilityState={{ selected: draft.pronunciation_locale === id }}
              style={[styles.chip, draft.pronunciation_locale === id && styles.active]}
              onPress={() => setDraft({ ...draft, pronunciation_locale: draft.pronunciation_locale === id ? null : id })}>
              <Text>{id === 'en-GB' ? 'UK' : 'US'}</Text>
            </Pressable>)}</View>}
            <Text style={styles.label}>{form.additionalInfo}</Text>
            {(draft.language_details ?? []).map((item, index, items) => <View key={index} style={styles.field}>
              {(['label', 'value'] as const).map((key) => <TextInput key={key} editable={!saving} style={styles.input}
                accessibilityLabel={key === 'label' ? t.languagePairs.name : t.words.meaning}
                placeholder={key === 'label' ? t.languagePairs.name : t.words.meaning} maxLength={key === 'label' ? 80 : 220}
                value={item[key]} onChangeText={(text) => setDraft({ ...draft, language_details: items.map((old, i) => i === index ? { ...old, [key]: text } : old) })} />)}
              <Pressable accessibilityRole="button" disabled={saving} style={styles.chip}
                onPress={() => setDraft({ ...draft, language_details: items.filter((_, i) => index !== i) })}><Text>{t.common.delete}</Text></Pressable>
            </View>)}
            {(draft.language_details?.length ?? 0) < 6 && <Pressable accessibilityRole="button" disabled={saving} style={styles.chip}
              onPress={() => setDraft({ ...draft, language_details: [...draft.language_details ?? [], { label: '', value: '' }] })}>
              <Text>+ {form.additionalInfo}</Text>
            </Pressable>}
            <Pressable accessibilityRole="button" disabled={saving} style={styles.chip} onPress={dismiss}><Text>{t.common.cancel}</Text></Pressable>
            {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
            <Pressable accessibilityRole="button" disabled={saving || incomplete} style={[styles.edit, (saving || incomplete) && styles.disabled]} onPress={() => void save()}>
              <Text style={styles.buttonText}>{saving ? t.common.saving : t.common.saveChanges}</Text>
            </Pressable>
          </> : <>
          <View style={styles.hero}>
          <Text selectable style={styles.word}>{word.source_text}</Text>
          {speech.button('word', word.source_text)}
          <Text selectable style={styles.translation}>{word.target_text}</Text>
          </View>
          <Field label={form.transcription} value={word.transcription && [word.transcription, accent].filter(Boolean).join('  ')} />
          <Field label={t.smartAdd.partOfSpeech} value={part && (form.partOfSpeech[part as PartOfSpeechValue] ?? part)} />
          <Field label={t.words.meaning} value={word.meaning} />
          {(word.example_text || word.example_translation) ? <View style={styles.example}>
          <Field label={t.smartAdd.example} value={word.example_text} />
          {word.example_text && speech.button('example', word.example_text)}
          <Field label={t.smartAdd.exampleTranslation} value={word.example_translation} />
          </View> : null}
          {(word.context_text || word.encounter_source) ? <View style={styles.context}>
          <Field label={t.wordDetails.currentContext} value={word.context_text} />
          <Field label={t.vocabulary.encounterSource} value={word.encounter_source} />
          </View> : null}
          {Array.isArray(word.language_details) && word.language_details.map((detail, index) =>
            typeof detail?.label === 'string' && typeof detail.value === 'string'
              ? <Field key={index} label={detail.label} value={detail.value} /> : null)}
          <EncounterHistory key={word.id} wordId={word.id} locale={locale} />
          <Field label={t.wordDetails.added} value={new Date(word.created_at).toLocaleDateString(locale)} />
          </>}
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  </Modal>;
}

const styles = StyleSheet.create({
  deleteButton: { minHeight: 44, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 12, borderRadius: 12, backgroundColor: '#fce5e7' },
  deleteText: { color: '#ad2336', fontWeight: '700' },
  hero: { backgroundColor: '#e8f5ef', padding: 16, borderRadius: 16, gap: 5 },
  example: { backgroundColor: '#eef4ff', borderRadius: 12, padding: 12, gap: 6 },
  context: { backgroundColor: '#fff5e5', borderRadius: 12, padding: 12, gap: 6 },
  input: { borderWidth: 1, borderColor: '#b7c9d9', borderRadius: 10, padding: 10, minHeight: 46, color: '#152b46' },
  edit: { minHeight: 44, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 14, borderRadius: 12, backgroundColor: '#1063cc' },
  buttonText: { fontWeight: '700', color: '#fff' },
  wrap: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  chip: { minHeight: 44, paddingHorizontal: 12, justifyContent: 'center', borderRadius: 12, backgroundColor: '#f2f5f9' },
  active: { backgroundColor: '#cde5ff' },
  disabled: { opacity: 0.5 },
  error: { color: '#a32235' },
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(21,43,70,0.32)' },
  sheet: { maxHeight: '90%', backgroundColor: '#fff', borderTopLeftRadius: 22, borderTopRightRadius: 22 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 6 },
  heading: { flex: 1, color: '#52657b', fontWeight: '600' },
  close: { minWidth: 44, minHeight: 44, justifyContent: 'center', alignItems: 'center' },
  content: { paddingHorizontal: 20, paddingBottom: 16, gap: 10 },
  word: { color: '#152b46', fontSize: 28, fontWeight: '800' },
  translation: { color: '#087752', fontSize: 20, fontWeight: '600' },
  field: { gap: 3, paddingTop: 4 },
  label: { color: '#52657b', fontSize: 13 },
  value: { color: '#152b46', fontSize: 17 },
});
