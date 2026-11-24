import { useRef, useState, type ComponentRef } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { editAnswer, extraKeyRows, keyboardLayout } from '../../../../src/shared/word-list/answer-keyboard';
import { getMobilePracticeCopy } from '../../../../src/shared/i18n/mobile-practice';
import { getWrittenCopy } from '../../../../src/shared/i18n/written-tests';
import type { AppLanguage } from '../../i18n/translations';

export function WrittenAnswer({ language, code, submit, device, setDevice, dictation }: {
  language: AppLanguage; code?: string; submit: (value: string) => void;
  device: boolean; setDevice: (value: boolean) => void;
  dictation?: { value: string; onChange: (value: string) => void; canAdvance: boolean; label: string };
}) {
  const [localValue, setLocalValue] = useState('');
  const value = dictation?.value ?? localValue;
  const setValue = dictation?.onChange ?? setLocalValue;
  const [shift, setShift] = useState(false);
  const [symbols, setSymbols] = useState(false);
  const [selection, setSelection] = useState({ start: 0, end: 0 });
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const layout = keyboardLayout(code);
  const system = device || !layout;
  const copy = getMobilePracticeCopy(language);
  const written = getWrittenCopy(language);
  const canSubmit = dictation?.canAdvance ?? !!value.trim();
  function insert(key: string) {
    const next = editAnswer(value, selection.start, selection.end, key);
    setValue(next.value);
    setSelection({ start: next.caret, end: next.caret });
  }
  function check() {
    if (canSubmit) {
      if (!dictation) Keyboard.dismiss();
      submit(value);
    }
  }
  function keyButton(label: string, action: () => void, accessibilityLabel = label) {
    return <Pressable key={label} accessibilityRole="button" accessibilityLabel={accessibilityLabel}
      onPress={action} style={styles.key}><Text style={styles.keyText}>{label}</Text></Pressable>;
  }
  const rows = symbols ? ['1234567890', "'-.,?!:;()/", '’“”–@&+%='] : [...layout?.rows ?? [], ...extraKeyRows(layout?.extra ?? '')];
  return <ScrollView keyboardShouldPersistTaps="handled" style={styles.dock} contentContainerStyle={styles.pad}>
    <TextInput ref={input} autoFocus={system} accessibilityLabel={written.prompt} placeholder={written.prompt}
      value={value} onChangeText={setValue} selection={system ? undefined : selection}
      onSelectionChange={e => setSelection(e.nativeEvent.selection)}
      showSoftInputOnFocus={system} maxLength={2000} autoCorrect={false} autoCapitalize="none"
      spellCheck={false} returnKeyType="done" onSubmitEditing={check} style={styles.input} />
    {!system && <>
      {rows.map((row, index) => <View key={index} style={styles.row}>{[...row].map(char => {
        const letter = shift ? char.toLocaleUpperCase(layout?.language) : char;
        return keyButton(letter, () => insert(letter));
      })}</View>)}
      <View style={styles.row}>
        {keyButton('⇧', () => setShift(!shift), copy.shift)}
        {keyButton(symbols ? 'ABC' : '123', () => setSymbols(!symbols), symbols ? copy.letters : copy.symbols)}
        {keyButton('␣', () => insert(' '), copy.space)}
        {keyButton('⌫', () => insert('Backspace'), copy.backspace)}
      </View>
    </>}
    <View style={styles.row}>
      {!!layout && <Pressable accessibilityRole="button" style={styles.key} onPress={() => {
        input.current?.blur(); setDevice(!device);
        if (!device) requestAnimationFrame(() => input.current?.focus());
      }}><Text style={styles.keyText}>{system ? copy.appKeyboard : copy.deviceKeyboard}</Text></Pressable>}
      <Pressable accessibilityRole="button" accessibilityState={{ disabled: !canSubmit }} disabled={!canSubmit} onPress={check}
        style={[styles.check, !canSubmit && styles.disabled]}><Text style={styles.checkText}>{dictation?.label ?? written.check}</Text></Pressable>
    </View>
  </ScrollView>;
}

const styles = StyleSheet.create({
  dock: { flexGrow: 0, maxHeight: '60%', backgroundColor: '#edf3fa' },
  pad: { paddingHorizontal: 8, paddingTop: 8, gap: 5 },
  input: { minHeight: 46, paddingHorizontal: 12, backgroundColor: 'white', borderRadius: 10, borderWidth: 1, borderColor: '#bacde2', fontSize: 17 },
  row: { flexDirection: 'row', gap: 3, direction: 'ltr' },
  key: { flex: 1, minHeight: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 6, backgroundColor: 'white' },
  keyText: { color: '#152b46', fontWeight: '500', textAlign: 'center' },
  check: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', backgroundColor: '#065fd8', borderRadius: 8 },
  checkText: { color: 'white', fontWeight: '700' },
  disabled: { opacity: 0.5 },
});
