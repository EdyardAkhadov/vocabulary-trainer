import { uuid } from 'expo';
import { router } from 'expo-router';
import { createContext, useContext, useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  getCatalogCopy,
  getCatalogLevelCopy,
  getCatalogPackTitle,
} from '../../../src/shared/i18n/catalog';
import { Action } from '../features/choice-test/TestControls';
import { getLanguageName } from '../i18n/language-names';
import { useAppLanguage } from '../i18n/language-context';
import { translations } from '../i18n/translations';
import { useSessionUser } from '../lib/session';
import { supabase } from '../lib/supabase';

type Pack = {
  id: string;
  slug: string;
  title_key: string;
  level: string;
  source_code: string;
  word_count: number;
};
type Word = {
  id: string;
  source_text: string;
  target_text: string;
  example_text: string;
  example_translation: string;
};
type Pair = {
  id: string;
  name: string;
  color_key: number | null;
  source: { code: string } | null;
  target: { code: string } | null;
};
type Option = { id: string; name: string };
type Result = { topic_id: string; pair_id: string; added: number; skipped: number };

const ImportState = createContext<{ busy: boolean; setBusy: (value: boolean) => void } | null>(
  null,
);

function useLoad<T>(load: () => Promise<T>) {
  const [state, setState] = useState<{ data?: T; error?: boolean }>({});
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let live = true;
    load().then(
      (data) => {
        if (live) setState({ data });
      },
      () => {
        if (live) setState({ error: true });
      },
    );
    return () => {
      live = false;
    };
  }, [load, revision]);
  return {
    ...state,
    retry: () => {
      setState({});
      setRevision((v) => v + 1);
    },
  };
}
function Status({ error, retry }: { error?: boolean; retry: () => void }) {
  const t = translations[useAppLanguage()];
  return error ? (
    <View style={s.card}>
      <Text accessibilityRole="alert">{t.errors.loadData}</Text>
      <Action label={t.test.tryAgain} onPress={retry} />
    </View>
  ) : (
    <Text style={s.muted}>{t.common.loading}</Text>
  );
}
function Choice({
  title,
  options,
  value,
  choose,
  disabled,
}: {
  title: string;
  options: Option[];
  value: string;
  choose: (v: string) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <View style={s.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open, disabled }}
        disabled={disabled}
        onPress={() => setOpen((v) => !v)}
        style={s.row}
      >
        <Text style={s.label}>{title}</Text>
        <Text style={s.link}>{options.find((o) => o.id === value)?.name} ▾</Text>
      </Pressable>
      {open &&
        options.map((o) => (
          <Pressable
            key={o.id}
            accessibilityRole="radio"
            accessibilityState={{ checked: value === o.id }}
            disabled={disabled}
            style={s.item}
            onPress={() => {
              choose(o.id);
              setOpen(false);
            }}
          >
            <Text style={s.link}>
              {o.name}
              {value === o.id ? ' ✓' : ''}
            </Text>
          </Pressable>
        ))}
    </View>
  );
}

export default function CatalogRoute() {
  const user = useSessionUser(),
    language = useAppLanguage(),
    copy = getCatalogCopy(language);
  const [chosen, setChosen] = useState('');
  const [busy, setBusy] = useState(false);
  const available = useLoad(
    useCallback(async () => {
      const { data } = await supabase.rpc('list_catalog_translation_languages').throwOnError();
      return data as string[];
    }, []),
  );
  const target = chosen || (available.data?.includes(language) ? language : '');
  return (
    <ImportState.Provider value={{ busy, setBusy }}>
      <SafeAreaView edges={['left', 'right', 'bottom']} style={s.safe}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.page}>
          <Text accessibilityRole="header" style={s.title}>
            {copy.title}
          </Text>
          {!available.data ? (
            <Status {...available} />
          ) : available.data.length === 0 ? (
            <Text>{copy.empty}</Text>
          ) : (
            <>
              <Choice
                title={copy.translation}
                value={target}
                options={available.data.map((id) => ({ id, name: getLanguageName(id, language) }))}
                disabled={busy}
                choose={setChosen}
              />
              {!target && <Text style={s.muted}>{copy.chooseTranslation}</Text>}
              {target && user && (
                <Packs key={user.id + ':' + target} target={target} userId={user.id} />
              )}
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </ImportState.Provider>
  );
}
function Packs({ target, userId }: { target: string; userId: string }) {
  const language = useAppLanguage(),
    copy = getCatalogCopy(language),
    t = translations[language];
  const [level, setLevel] = useState('A1'),
    [pack, setPack] = useState<Pack | null>(null);
  const source = useLoad(
    useCallback(async () => {
      const [packs, pairs] = await Promise.all([
        supabase.rpc('list_catalog_packs', { p_target: target }).throwOnError(),
        supabase
          .from('language_pairs')
          .select(
            'id,name,color_key,source:languages!source_language_id(code),target:languages!target_language_id(code)',
          )
          .eq('user_id', userId)
          .order('name')
          .returns<Pair[]>()
          .throwOnError(),
      ]);
      return { packs: packs.data as Pack[], pairs: pairs.data };
    }, [target, userId]),
  );
  if (!source.data) return <Status {...source} />;
  if (pack)
    return (
      <Detail
        key={pack.id}
        pack={pack}
        target={target}
        pairs={source.data.pairs.filter(
          (p) =>
            p.source?.code.split('-')[0] === pack.source_code &&
            p.target?.code.split('-')[0] === target,
        )}
        back={() => setPack(null)}
      />
    );
  const packs = source.data.packs.filter((p) => p.level === level);
  return (
    <>
      <Choice
        title={getCatalogLevelCopy(language).level}
        options={['A1', 'A2'].map((id) => ({ id, name: id }))}
        value={level}
        choose={setLevel}
      />
      {!packs.length && <Text style={s.muted}>{copy.empty}</Text>}
      {packs.map((p) => (
        <Pressable accessibilityRole="button" key={p.id} style={s.card} onPress={() => setPack(p)}>
          <Text style={s.muted}>
            {getLanguageName(p.source_code, language)} · {p.level}
          </Text>
          <Text style={s.heading}>{getCatalogPackTitle(p.title_key, language, p.slug)}</Text>
          <Text style={s.link}>
            {copy.preview} · {t.words.title}: {p.word_count}
          </Text>
        </Pressable>
      ))}
    </>
  );
}
function Detail({
  pack,
  target,
  pairs,
  back,
}: {
  pack: Pack;
  target: string;
  pairs: Pair[];
  back: () => void;
}) {
  const language = useAppLanguage(),
    copy = getCatalogCopy(language),
    t = translations[language];
  const { busy } = useContext(ImportState)!;
  const title = getCatalogPackTitle(pack.title_key, language, pack.slug);
  const words = useLoad(
    useCallback(async () => {
      const { data } = await supabase
        .rpc('get_catalog_pack', { p_pack: pack.id, p_target: target })
        .throwOnError();
      return data as Word[];
    }, [pack.id, target]),
  );
  const [pairId, setPair] = useState(pairs[0]?.id ?? '');
  return (
    <>
      <Action label={t.common.back} disabled={busy} onPress={back} />
      <Text accessibilityRole="header" style={s.heading}>
        {title}
      </Text>
      <Text style={s.muted}>{copy.notice}</Text>
      {!words.data ? (
        <Status {...words} />
      ) : (
        <>
          {!pairs.length ? (
            <View style={s.card}>
              <Text>{copy.noPair}</Text>
              <Action
                label={t.languagePairs.createTitle}
                onPress={() => router.replace('/library')}
              />
            </View>
          ) : (
            <>
              <Choice
                title={t.languagePairs.pageTitle}
                options={pairs}
                value={pairId}
                disabled={busy}
                choose={setPair}
              />
              <Destination
                key={pairId}
                pair={pairs.find((p) => p.id === pairId)!}
                pack={pack}
                title={title}
                target={target}
                complete={words.data.length > 0 && words.data.length === pack.word_count}
              />
            </>
          )}
          <Text style={s.heading}>{copy.preview}</Text>
          {words.data.map((w) => (
            <View style={s.card} key={w.id}>
              <Text style={s.label}>{w.source_text}</Text>
              <Text>{w.target_text}</Text>
              {!!w.example_text && <Text style={s.muted}>{w.example_text}</Text>}
              {!!w.example_translation && <Text style={s.muted}>{w.example_translation}</Text>}
            </View>
          ))}
        </>
      )}
    </>
  );
}
function Destination({
  pair,
  pack,
  title,
  target,
  complete,
}: {
  pair: Pair;
  pack: Pack;
  title: string;
  target: string;
  complete: boolean;
}) {
  const language = useAppLanguage(),
    copy = getCatalogCopy(language),
    t = translations[language];
  const topics = useLoad(
    useCallback(async () => {
      const { data } = await supabase
        .from('topics')
        .select('id,name')
        .eq('language_pair_id', pair.id)
        .order('name')
        .throwOnError();
      return data;
    }, [pair.id]),
  );
  const { busy, setBusy } = useContext(ImportState)!;
  const [topic, setTopic] = useState('new'),
    [name, setName] = useState(title),
    [error, setError] = useState(false),
    [result, setResult] = useState<Result | null>(null);
  const lock = useRef(false),
    request = useRef<{ key: string; id: string } | null>(null);
  const valid =
    complete &&
    !!topics.data &&
    (topic === 'new' ? !!name.trim() : topics.data.some((v) => v.id === topic));
  async function add() {
    if (!valid || lock.current) return;
    lock.current = true;
    setBusy(true);
    setError(false);
    try {
      const params = {
        p_pack: pack.id,
        p_target: target,
        p_pair: pair.id,
        p_topic: topic === 'new' ? null : topic,
        p_name: name.trim(),
      };
      const key = JSON.stringify(params);
      if (request.current?.key !== key) request.current = { key, id: uuid.v4() };
      const { data } = await supabase
        .rpc('import_catalog_pack', { ...params, p_request: request.current.id })
        .throwOnError();
      setResult(data as Result);
    } catch {
      setError(true);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  if (!topics.data) return <Status {...topics} />;
  if (result)
    return (
      <View style={s.card}>
        <Text style={s.heading}>{copy.success}</Text>
        <Text>
          {copy.added}: {result.added} · {copy.skipped}: {result.skipped}
        </Text>
        <Action
          primary
          label={t.test.start}
          onPress={() =>
            router.push({
              pathname: '/quick-practice/session',
              params: { pairId: result.pair_id, topicId: result.topic_id },
            })
          }
        />
        <Action
          label={copy.open}
          onPress={() =>
            router.replace({
              pathname: '/pair/[pairId]/topic/[topicId]',
              params: {
                pairId: result.pair_id,
                topicId: result.topic_id,
                pairName: pair.name,
                pairColor: String(pair.color_key ?? 0),
                topicName:
                  topic === 'new'
                    ? name.trim()
                    : (topics.data?.find((v) => v.id === topic)?.name ?? ''),
              },
            })
          }
        />
      </View>
    );
  return (
    <>
      <Choice
        title={copy.destination}
        options={[{ id: 'new', name: copy.newTopic }, ...topics.data]}
        value={topic}
        choose={setTopic}
        disabled={busy}
      />
      {topic === 'new' && (
        <TextInput
          accessibilityLabel={t.topics.topicName}
          placeholder={t.topics.topicName}
          value={name}
          onChangeText={setName}
          maxLength={100}
          editable={!busy}
          style={s.input}
        />
      )}
      {error && <Text accessibilityRole="alert">{t.errors.saveProgress}</Text>}
      <Action
        primary
        label={busy ? t.common.loading : copy.import}
        disabled={busy || !valid}
        onPress={() => void add()}
      />
    </>
  );
}
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f5f9ff' },
  page: { padding: 16, gap: 12, paddingBottom: 32 },
  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 14,
    gap: 7,
    borderWidth: 1,
    borderColor: '#dce5ef',
  },
  title: { fontSize: 27, fontWeight: '800', color: '#193653' },
  heading: { fontSize: 20, fontWeight: '700', color: '#193653' },
  label: { flexShrink: 1, fontSize: 16, fontWeight: '600', color: '#193653' },
  muted: { color: '#54697b', fontSize: 14 },
  link: { flexShrink: 1, color: '#075bbf', fontSize: 15, fontWeight: '600' },
  row: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  item: {
    minHeight: 44,
    justifyContent: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: '#dae5ef',
  },
  input: {
    backgroundColor: 'white',
    padding: 12,
    borderWidth: 1,
    borderColor: '#c9d9e9',
    borderRadius: 12,
    fontSize: 16,
  },
});
