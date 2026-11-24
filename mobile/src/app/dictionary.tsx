import { router, useIsFocused, useLocalSearchParams } from 'expo-router';
import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getLearningDictionaryKey } from '../../../src/shared/knowledge-tree/dictionary-key';
import { WordDetails } from '../features/WordDetails';
import { Action } from '../features/choice-test/TestControls';
import { useAppLanguage } from '../i18n/language-context';
import { getLanguageName } from '../i18n/language-names';
import { translations } from '../i18n/translations';
import { loadDictionary, dictionaryGroups, type DictionaryEntry } from '../lib/dictionary';
import { useStatusFilter } from '../lib/list-preferences';
import { useSessionUser } from '../lib/session';

export default function DictionaryRoute() {
  const user = useSessionUser(),
    { pairId } = useLocalSearchParams<{ pairId?: string }>();
  return user ? (
    <Dictionary key={user.id + ':' + (pairId ?? '')} userId={user.id} pairId={pairId} />
  ) : null;
}
function Dictionary({ userId, pairId }: { userId: string; pairId?: string }) {
  const locale = useAppLanguage(),
    t = translations[locale],
    copy = t.vocabulary,
    focused = useIsFocused();
  const [rows, setRows] = useState<DictionaryEntry[] | null>(null),
    [failed, setFailed] = useState(false),
    [retry, setRetry] = useState(0);
  const [search, setSearch] = useState(''),
    query = useDeferredValue(search),
    [language, setLanguage] = useState('');
  const [status, setStatus] = useStatusFilter(userId + '.dictionary.' + (pairId ?? 'all'));
  const [wordId, setWord] = useState(''),
    word = rows?.find((row) => row.id === wordId);
  useEffect(() => {
    if (!focused) return;
    const controller = new AbortController();
    void loadDictionary(userId, pairId, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setRows(data);
          setFailed(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [focused, userId, pairId, retry]);
  const languages = useMemo(() => {
    const result = new Map<string, string>();
    for (const row of rows ?? []) {
      const p = row.topics.language_pairs;
      result.set(
        getLearningDictionaryKey(p),
        p.source_language_custom ||
          (p.language && getLanguageName(p.language.code, locale, p.language.name)) ||
          p.name,
      );
    }
    return result;
  }, [rows, locale]);
  const groups = useMemo(
    () => dictionaryGroups(rows ?? [], query, languages.has(language) ? language : '', status),
    [rows, query, languages, language, status],
  );
  function chip(id: string, label: string, selected: boolean, press: () => void) {
    return (
      <Pressable
        key={id}
        accessibilityRole="button"
        accessibilityState={{ selected }}
        onPress={press}
        style={[s.chip, selected && s.active]}
      >
        <Text style={s.chipText}>{label}</Text>
      </Pressable>
    );
  }
  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={s.safe}>
      <View style={s.controls}>
        <Text accessibilityRole="header" style={s.title}>
          {pairId ? copy.pairDictionary : copy.dictionary}
        </Text>
        <TextInput
          accessibilityLabel={copy.search}
          placeholder={copy.searchPlaceholder}
          value={search}
          onChangeText={setSearch}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          style={s.input}
        />
        {!pairId && languages.size > 1 && (
          <ScrollView
            horizontal
            keyboardShouldPersistTaps="handled"
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.chips}
          >
            {chip('', copy.all, !languages.has(language), () => setLanguage(''))}
            {[...languages].map(([id, name]) =>
              chip(id, name, id === language, () => setLanguage(id)),
            )}
          </ScrollView>
        )}
        <View style={s.chips}>
          {(['all', 'learningOnly', 'learnedOnly'] as const).map((id) =>
            chip(id, copy[id], id === status, () => setStatus(id)),
          )}
        </View>
      </View>
      {failed && (
        <View style={s.controls}>
          <Text accessibilityRole="alert">{t.errors.loadData}</Text>
          <Action
            label={t.test.tryAgain}
            onPress={() => {
              setFailed(false);
              setRetry((v) => v + 1);
            }}
          />
        </View>
      )}
      <FlatList
        data={groups}
        keyExtractor={(item) => item[0]}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={s.list}
        ListEmptyComponent={
          failed ? undefined : (
            <Text style={s.muted}>
              {rows === null ? t.common.loading : rows.length ? copy.noResults : t.words.noWords}
            </Text>
          )
        }
        renderItem={({ item: [, entries] }) => (
          <View style={s.card}>
            <Pressable
              accessibilityRole="button"
              accessibilityHint={t.wordDetails.viewDetails}
              style={s.wordButton}
              onPress={() => {
                Keyboard.dismiss();
                setWord(entries[0].id);
              }}
            >
              <Text style={s.heading}>{entries[0].source_text}</Text>
            </Pressable>
            {entries.map((row) => (
              <View key={row.id} style={s.entry}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={row.source_text + ', ' + row.target_text}
                  accessibilityHint={t.wordDetails.viewDetails}
                  style={s.wordButton}
                  onPress={() => {
                    Keyboard.dismiss();
                    setWord(row.id);
                  }}
                >
                  <Text style={s.translation}>{row.target_text}</Text>
                  {!!row.meaning && (
                    <Text numberOfLines={2} style={s.muted}>
                      {row.meaning}
                    </Text>
                  )}
                </Pressable>
                <Pressable
                  accessibilityRole="link"
                  style={s.location}
                  onPress={() => {
                    const p = row.topics.language_pairs;
                    router.push({
                      pathname: '/pair/[pairId]/topic/[topicId]',
                      params: {
                        pairId: p.id,
                        pairName: p.name,
                        pairColor: String(p.color_key ?? 0),
                        topicId: row.topics.id,
                        topicName: row.topics.name,
                      },
                    });
                  }}
                >
                  <Text style={s.link}>
                    {row.topics.language_pairs.name} › {row.topics.name}
                  </Text>
                </Pressable>
              </View>
            ))}
          </View>
        )}
      />
      {word && (
        <WordDetails
          key={word.id}
          word={word}
          locale={locale}
          sourceLocale={word.topics.language_pairs.language?.code}
          close={() => setWord('')}
          onSaved={(updated) =>
            setRows(
              (previous) =>
                previous?.map((row) => (row.id === updated.id ? { ...row, ...updated } : row)) ??
                null,
            )
          }
          onDeleted={(id) => {
            setWord('');
            setRows((previous) => previous?.filter((row) => row.id !== id) ?? null);
          }}
        />
      )}
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f5f9ff' },
  controls: { paddingHorizontal: 16, paddingTop: 14, gap: 8 },
  title: { fontSize: 26, color: '#193653', fontWeight: '800' },
  input: {
    minHeight: 46,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#c9d9e9',
    backgroundColor: 'white',
  },
  chips: { flexDirection: 'row', gap: 7, flexWrap: 'wrap' },
  chip: {
    minHeight: 40,
    justifyContent: 'center',
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: '#ecf1f6',
  },
  active: { backgroundColor: '#cde5ff' },
  chipText: { color: '#294760', fontWeight: '600' },
  list: { padding: 16, gap: 10 },
  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#dce5ef',
  },
  heading: { fontSize: 21, color: '#193653', fontWeight: '700' },
  entry: { borderTopWidth: StyleSheet.hairlineWidth, borderColor: '#dce5ef', marginTop: 8 },
  wordButton: { minHeight: 44, justifyContent: 'center', gap: 3 },
  translation: { fontSize: 17, color: '#263d54' },
  muted: { fontSize: 14, color: '#54697b' },
  location: { minHeight: 44, justifyContent: 'center' },
  link: { color: '#075bbf', fontWeight: '600' },
});
