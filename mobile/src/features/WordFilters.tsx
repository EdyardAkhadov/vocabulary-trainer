import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getWordListCopy } from '../../../src/shared/i18n/word-list-translations';
import type { WordFieldPreferenceKey, WordFieldPreferences } from '../../../src/shared/preferences/word-field-model';
import type { WordSort } from '../../../src/shared/word-list/word-sort';
import { translations, type AppLanguage } from '../i18n/translations';
import { partOfSpeechValues, wordFormTranslations } from '../i18n/word-form-translations';

type Props = {
  locale: AppLanguage;
  sort: WordSort;
  part: string;
  onSort: (value: WordSort) => void;
  onPart: (value: string) => void;
  onReset: () => void;
  fields: WordFieldPreferences;
  onFieldsChange: (next: WordFieldPreferences) => void;
  count: number;
  total: number;
};

export function WordFilters({ locale, sort, part, onSort, onPart, onReset, fields, onFieldsChange, count, total }: Props) {
  const [section, setSection] = useState<string | null>(null);
  const copy = getWordListCopy(locale);
  const form = wordFormTranslations[locale];
  const t = translations[locale];
  const sorts: Record<WordSort, string> = { newest: copy.newest, oldest: copy.oldest, 'source-asc': copy.sourceAsc, 'source-desc': copy.sourceDesc, 'translation-asc': copy.translationAsc, 'translation-desc': copy.translationDesc };
  const labels: Record<WordFieldPreferenceKey, string> = { transcription: form.transcription, meaning: t.words.meaning, partOfSpeech: copy.partOfSpeech, examples: copy.examples, languageDetails: copy.languageDetails, encounterSource: t.vocabulary.encounterSource };
  function header(id: string, title: string) {
    return <Pressable style={styles.row} accessibilityRole="button" accessibilityState={{ expanded: section === id }} onPress={() => setSection(section === id ? null : id)}>
      <Text style={styles.title}>{title}</Text><Text>{section === id ? '−' : '+'}</Text>
    </Pressable>;
  }
  function choice(id: string, label: string, selected: boolean, onPress: () => void, multiple = false) {
    return <Pressable key={id} accessibilityRole={multiple ? 'checkbox' : 'radio'} accessibilityState={{ checked: selected }}
      style={[styles.row, styles.option, selected && styles.selected]} onPress={onPress}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.mark, !multiple && styles.radio, selected && styles.checked]}>
        {selected && <Text style={styles.tick}>✓</Text>}
      </View>
    </Pressable>;
  }
  return <View style={styles.panel}>
    <View style={styles.toolbar}>
      <Text style={styles.count}>{count} / {total}</Text>
      <Pressable accessibilityRole="button" onPress={onReset} style={styles.row}>
        <Text style={styles.reset}>{copy.reset}</Text>
      </Pressable>
    </View>
    {header('sort', copy.sortBy + ' · ' + sorts[sort])}
    {section === 'sort' && (Object.keys(sorts) as WordSort[]).map(id => choice(id, sorts[id], sort === id, () => { onSort(id); setSection(null); }))}
    {header('part', part === 'all' ? copy.allPartsOfSpeech : form.partOfSpeech[part as keyof typeof form.partOfSpeech])}
    {section === 'part' && ['all', ...partOfSpeechValues].map(id => choice(id, id === 'all' ? copy.allPartsOfSpeech : form.partOfSpeech[id as keyof typeof form.partOfSpeech], part === id, () => { onPart(id); setSection(null); }))}
    {header('fields', copy.customizeFields)}
    {section === 'fields' && fields && <>
      <Text style={styles.hint}>{copy.alwaysVisible}</Text>
      {(Object.keys(labels) as WordFieldPreferenceKey[]).map(key => choice(key, labels[key], fields[key], () => onFieldsChange({ ...fields, [key]: !fields[key] }), true))}
    </>}
  </View>;
}

const styles = StyleSheet.create({
  panel: { backgroundColor: '#fff', borderRadius: 16, padding: 12, gap: 8, borderColor: '#d4e1ee', borderWidth: 1 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingHorizontal: 10, minHeight: 44, borderRadius: 10 },
  option: { borderWidth: 1, borderColor: '#dce5ef', paddingVertical: 6 },
  selected: { backgroundColor: '#f1f7ff', borderColor: '#c7ddf7' },
  hint: { color: '#536579', paddingHorizontal: 10, marginBottom: 2 },
  mark: { width: 20, height: 20, borderRadius: 5, borderColor: '#8092a7', borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  radio: { borderRadius: 10 },
  checked: { backgroundColor: '#095cb9', borderColor: '#095cb9' },
  tick: { color: '#fff', fontSize: 13, fontWeight: '700' },
  title: { flexShrink: 1, fontWeight: '600', color: '#152b46' },
  label: { flexShrink: 1, color: '#152b46' },
  count: { color: '#64748b', margin: 8 },
  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: StyleSheet.hairlineWidth, borderColor: '#d4e1ee' },
  reset: { color: '#095cb9', fontWeight: '600' },
});
