import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getWordListCopy } from '../../../src/shared/i18n/word-list-translations';
import type { CollectionSort } from '../../../src/shared/word-list/collection-sort';
import type { AppLanguage } from '../i18n/translations';

export function CollectionSortPicker({ locale, value, onChange }: {
  locale: AppLanguage;
  value: CollectionSort;
  onChange: (sort: CollectionSort) => void;
}) {
  const [open, setOpen] = useState(false);
  const copy = getWordListCopy(locale);
  const labels: Record<CollectionSort, string> = {
    newest: copy.newest, oldest: copy.oldest, 'name-asc': copy.nameAsc, 'name-desc': copy.nameDesc,
  };
  return <View style={styles.group}>
    <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }}
      style={styles.trigger} onPress={() => setOpen(!open)}>
      <Text style={styles.label}>{copy.sortBy} · {labels[value]}</Text>
      <Text style={styles.label}>{open ? '▴' : '▾'}</Text>
    </Pressable>
    {open && <View style={styles.panel}>
      {(Object.keys(labels) as CollectionSort[]).map(option =>
        <Pressable key={option} accessibilityRole="radio" accessibilityState={{ checked: value === option }}
          style={[styles.choice, value === option && styles.selected]}
          onPress={() => { onChange(option); setOpen(false); }}>
          <Text style={styles.label}>{labels[option]}</Text>
          {value === option && <Text style={styles.label}>✓</Text>}
        </Pressable>)}
    </View>}
  </View>;
}

const styles = StyleSheet.create({
  group: { gap: 6 },
  trigger: { flexDirection: 'row', gap: 8, alignItems: 'center', alignSelf: 'flex-end', maxWidth: '100%', minHeight: 44, borderRadius: 16, backgroundColor: '#fff', borderColor: '#d4e1ee', borderWidth: 1, paddingHorizontal: 14 },
  label: { color: '#095cb9', fontWeight: '600', flexShrink: 1 },
  panel: { padding: 6, gap: 4, borderRadius: 16, backgroundColor: '#fff' },
  choice: { minHeight: 44, paddingHorizontal: 12, borderRadius: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  selected: { backgroundColor: '#e7f1ff' },
});
