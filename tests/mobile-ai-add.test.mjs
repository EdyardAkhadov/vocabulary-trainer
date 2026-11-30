import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import ts from 'typescript';
import * as pronunciation from '../src/shared/speech/pronunciation.ts';
import * as languageDetails from '../src/shared/word-list/language-details.ts';

function load(path, modules) {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
  const exports = {};
  new Function('require', 'exports', compiled)((name) => {
    assert.ok(Object.hasOwn(modules, name), `Unexpected import ${name}`);
    return modules[name];
  }, exports);
  return exports;
}

const ai = load('../src/shared/word-list/word-enrichment.ts', {
  './language-details': languageDetails,
  '../i18n/word-form-translations': await import('../src/shared/i18n/word-form-translations.ts'),
});
const flush = () => new Promise((resolve) => setImmediate(resolve));

test('The mobile form carries the original word and both choices to Supabase before saving the reviewed suggestion', async () => {
  const requests = [],
    inserted = [],
    recent = [],
    operations = [],
    state = [],
    refs = [];
  const effectDeps = [];
  let stateIndex, refIndex, effectIndex, scheduled;
  const hooks = {
    useState(initial) {
      const i = stateIndex++;
      if (!(i in state)) state[i] = typeof initial === 'function' ? initial() : initial;
      return [
        state[i],
        (value) => {
          state[i] = typeof value === 'function' ? value(state[i]) : value;
        },
      ];
    },
    useRef(initial) {
      return (refs[refIndex++] ??= { current: initial });
    },
    useEffect(effect, deps) {
      const i = effectIndex++;
      if (!effectDeps[i] || deps.some((value, j) => !Object.is(value, effectDeps[i][j])))
        scheduled.push(effect);
      effectDeps[i] = deps;
    },
    useMemo: (compute) => compute(),
    useCallback: (callback) => callback,
  };
  const locale = {
    common: { back: 'Back', edit: 'Edit' },
    words: { addTitle: 'Add word', addButton: 'Add word' },
    languagePairs: { language1: 'Learning language', language2: 'Translation language' },
    placeholders: { sourceWord: 'Enter word', targetWord: 'Enter translation' },
    vocabulary: {},
    smartAdd: {},
  };
  const jsx = (type, props) => ({ type, props });
  const client = {
    functions: {
      async invoke(name, options) {
        assert.equal(name, 'enrich-word');
        assert.ok(options.signal instanceof AbortSignal);
        requests.push(options.body);
        const noun = { translation: 'банк', description: 'Фінансова установа' };
        const senseResult = {
          learningText: 'a bank',
          translation: 'банк',
          partOfSpeech: 'noun',
          availableParts: [],
          senses: [],
        };
        const suggestion =
          requests.length === 1
            ? { ...senseResult, availableParts: ['noun', 'verb'] }
            : requests.length === 2
              ? {
                  ...senseResult,
                  senses: [noun, { translation: 'берег', description: 'Край річки' }],
                }
              : {
                  ...senseResult,
                  example: 'The bank is open.',
                  transcription: '/bæŋk/',
                  languageDetails: [{ label: 'Plural', value: 'banks' }],
                };
        return { data: { suggestion }, error: null };
      },
    },
    from(table) {
      const data = {
        language_pairs: [
          { id: 'pair', name: 'English', source_language_id: 'en', target_language_id: 'uk' },
        ],
        topics: [{ id: 'topic', name: 'Lesson' }],
        languages: [
          { id: 'en', name: 'English', native_name: 'English', code: 'en' },
          { id: 'uk', name: 'Ukrainian', native_name: 'Українська', code: 'uk' },
        ],
        word_entries: [],
      }[table];
      return {
        select() {
          return this;
        },
        eq() {
          return this;
        },
        in() {
          return this;
        },
        ilike() {
          return this;
        },
        limit() {
          return this;
        },
        maybeSingle: async () => ({ data: data[0], error: null }),
        then: (resolve) => resolve({ data, error: null }),
        async insert(row) {
          inserted.push(row);
          return { error: null };
        },
      };
    },
  };
  const Component = load('../mobile/src/app/add-word.tsx', {
    react: hooks,
    'react/jsx-runtime': { jsx, jsxs: jsx, Fragment: 'Fragment' },
    'expo-router': {
      useLocalSearchParams: () => ({ quick: '1' }),
      router: { canGoBack: () => true, back: () => operations.push('back') },
    },
    'react-native': {
      StyleSheet: { create: (value) => value },
      Platform: { OS: 'android' },
      Keyboard: { dismiss() {} },
      View: 'View',
      Text: 'Text',
      Pressable: 'Pressable',
      TextInput: 'TextInput',
      Image: 'Image',
      ScrollView: 'ScrollView',
    },
    'react-native-safe-area-context': { SafeAreaView: 'Safe' },
    '../../assets/logo.png': 'logo',
    '../lib/supabase': { supabase: client },
    '../i18n/translations': { translations: { en: locale } },
    '../i18n/word-form-translations': {
      wordFormTranslations: { en: { additionalInfo: 'More' } },
      partOfSpeechValues: [],
    },
    '../i18n/language-context': { useAppLanguage: () => 'en' },
    '../lib/session': { useSessionUser: () => ({ id: 'user' }) },
    '../lib/recent-topic': {
      readRecentTopic: async () => ({ pairId: 'pair', topicId: 'topic' }),
      rememberRecentTopic: async (...args) => recent.push(args),
    },
    '../features/AddWordDestination': { AddWordDestination: 'Destination' },
    '../features/choice-test/TestKeyboardLayout': { TestKeyboardLayout: 'KeyboardLayout' },
    '../features/AiWordControls': { AiWordControls: 'AI' },
    '../../../src/shared/speech/pronunciation': pronunciation,
    '../../../src/shared/word-list/language-details': languageDetails,
    '../../../src/shared/word-list/word-enrichment': ai,
  }).default;
  function render() {
    stateIndex = refIndex = effectIndex = 0;
    scheduled = [];
    const root = Component();
    scheduled.forEach((effect) => effect());
    function all(value) {
      if (!value || typeof value !== 'object') return [];
      if (Array.isArray(value)) return value.flatMap(all);
      return [value, ...all(value.props?.children)];
    }
    return all(root);
  }
  const controls = () => render().find(({ type }) => type === 'AI').props;
  const saveButton = () =>
    render().find(({ props }) => props?.children?.props?.children === '+ Add word');
  render();
  await flush();
  render();
  await flush();
  render()
    .find(({ props }) => props?.placeholder === 'Enter word')
    .props.onChangeText(' bank ');
  controls().onAccent('en-US');
  render().find(({ props }) => props.accessibilityState?.busy === false && props.onPress).props.onPress();
  await flush();
  assert.equal(requests[0].sourceText, 'bank');
  assert.equal(requests[0].pronunciationLocale, 'en-US');
  assert.equal(saveButton(), undefined);
  controls().onPart('noun');
  await flush();
  assert.equal(requests[1].preferredPartOfSpeech, 'noun');
  controls().onSense(controls().suggestion.senses[0]);
  await flush();
  assert.equal(requests[2].preferredPartOfSpeech, 'noun');
  assert.equal(requests[2].preferredSense, 'банк: Фінансова установа');
  assert.equal(inserted.length, 0);
  const translation = render().find(({ props }) => props?.placeholder === 'Enter translation');
  assert.equal(translation.props.value, 'банк');
  translation.props.onChangeText('банк (установа)');
  saveButton().props.onPress();
  await flush();
  assert.equal(inserted[0].topic_id, 'topic');
  assert.equal(inserted[0].source_text, 'a bank');
  assert.equal(inserted[0].target_text, 'банк (установа)');
  assert.equal(inserted[0].ai_provider, 'gemini');
  assert.deepEqual(inserted[0].language_details, [{ label: 'Plural', value: 'banks' }]);
  assert.deepEqual(recent, [['user', 'pair', 'topic']]);
  assert.deepEqual(operations, ['back']);
});

test('The shared AI contract reports quota errors and rejects responses missing grammar choices', async () => {
  const input = { sourceText: 'bank', sourceLanguage: 'English', targetLanguage: 'Ukrainian' };
  await assert.rejects(
    ai.requestWordEnrichment(input, async () => ({
      data: null,
      error: { message: 'Denied', context: Response.json({ code: 'quota' }, { status: 429 }) },
    })),
    { name: 'AiEnrichmentError', code: 'quota' },
  );
  await assert.rejects(
    ai.requestWordEnrichment(input, async () => ({
      data: { suggestion: { translation: 'банк' } },
      error: null,
    })),
    { name: 'AiEnrichmentError', code: 'not_configured' },
  );
});
