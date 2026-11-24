import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import ts from 'typescript';
import * as languageDetails from '../src/shared/word-list/language-details.ts';
const require = createRequire(import.meta.url);
function load(path, mocks = {}) {
  const exports = {};
  const code = ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
  new Function('require', 'exports', code)((name) => mocks[name] ?? require(name), exports);
  return exports;
}
function hooks() {
  const states = [],
    refs = [];
  let si = 0,
    ri = 0;
  return {
    useState(initial) {
      const i = si++;
      if (!(i in states)) states[i] = typeof initial === 'function' ? initial() : initial;
      return [
        states[i],
        (value) => {
          states[i] = typeof value === 'function' ? value(states[i]) : value;
        },
      ];
    },
    useRef(initial) {
      return refs[ri++] ?? (refs[ri - 1] = { current: initial });
    },
    render(fn) {
      si = ri = 0;
      return fn();
    },
  };
}
const nodes = (tree) =>
  !tree || typeof tree !== 'object'
    ? []
    : Array.isArray(tree)
      ? tree.flatMap(nodes)
      : [tree, ...nodes(tree.props?.children)];
const text = (tree) =>
  tree == null || typeof tree === 'boolean'
    ? ''
    : typeof tree !== 'object'
      ? String(tree)
      : Array.isArray(tree)
        ? tree.map(text).join('')
        : text(tree.props?.children);
const flush = () => new Promise((resolve) => setImmediate(resolve));
const { getCatalogLookupCopy } = load('../src/shared/i18n/catalog-lookup.ts');
test('Lookup copy is complete for all 16 interface languages', () => {
  for (const lang of [
    'en',
    'ru',
    'uk',
    'ga',
    'fr',
    'de',
    'es',
    'it',
    'pt',
    'pl',
    'tr',
    'zh',
    'ja',
    'ko',
    'ar',
    'hi',
  ]) {
    const copy = getCatalogLookupCopy(lang);
    assert.equal(Object.keys(copy).length, 10);
    assert.ok(Object.values(copy).every((s) => s.trim()));
  }
});
test('Catalog draft keeps origin through edits and retries safely; reset restores manual creation', async () => {
  const state = hooks(),
    calls = [];
  const { useCatalogDraft } = load('../src/features/catalog/useCatalogDraft.ts', {
    react: state,
    '@/entities/word-entry/api': {
      createWordEntryWithInput: async (...args) => {
        calls.push(args);
        return { id: 'word' };
      },
    },
  });
  const render = () => state.render(useCatalogDraft);
  let draft = render();
  draft.select('catalog-entry');
  draft = render();
  const input = { sourceText: 'an apple', targetText: 'яблуко' };
  await draft.save('topic', input);
  await draft.save('topic', input);
  assert.equal(calls[0][2].entryId, 'catalog-entry');
  assert.equal(calls[0][2].requestId, calls[1][2].requestId);
  await draft.save('topic', { ...input, meaning: 'My own note' });
  assert.equal(calls[2][2].entryId, 'catalog-entry');
  assert.notEqual(calls[2][2].requestId, calls[1][2].requestId);
  draft.select(null);
  draft = render();
  await draft.save('topic', input);
  assert.equal(calls[3].length, 2);
});
test('Creation uses protected RPC for catalog words and normalizes edited fields', async () => {
  const calls = [];
  const row = { id: 'saved', language_details: [], pronunciation_locale: 'en-GB' };
  const { createWordEntryWithInput } = load('../src/entities/word-entry/api.ts', {
    '@/shared/word-list/language-details': languageDetails,
    '@/lib/supabase': {
      supabase: {
        rpc: async (...args) => {
          calls.push(args);
          return { data: row, error: null };
        },
        from: () => {
          throw Error('Direct insert must not run');
        },
      },
    },
    '@/shared/speech/pronunciation': {
      normalizeEnglishPronunciationLocale: (value) => value ?? null,
    },
  });
  assert.equal(
    (
      await createWordEntryWithInput(
        'topic',
        { sourceText: ' apple ', targetText: ' яблуко ', meaning: ' Note ' },
        { entryId: 'entry', requestId: 'retry' },
      )
    ).id,
    'saved',
  );
  assert.equal(calls[0][0], 'create_catalog_word');
  assert.equal(calls[0][1].p_input.source_text, 'apple');
  assert.equal(calls[0][1].p_input.meaning, 'Note');
  assert.equal(calls[0][1].p_entry, 'entry');
  assert.equal(calls[0][1].p_request, 'retry');
});
test('Mobile lookup hides stale responses, pages meanings, and allows retry without AI', async () => {
  const state = hooks(),
    requests = [],
    chosen = [],
    expanded = [];
  const copy = getCatalogLookupCopy('en');
  const { CatalogLookup } = load('../src/features/catalog/CatalogLookup.tsx', {
    react: state,
    '@/app/providers/LanguageProvider': {
      useAppLanguage: () => ({
        language: 'en',
        t: { common: { loading: 'Loading', cancel: 'Close' } },
      }),
    },
    '@/components/ui/button': { Button: 'button' },
    '@/shared/ui/use-mobile-layout': { useMobileLayout: () => true },
    '@/shared/i18n/catalog-lookup': { getCatalogLookupCopy },
    '@/shared/i18n/word-form-translations': {
      wordFormTranslations: { en: { partOfSpeech: { noun: 'Noun' } } },
    },
    './api': {
      searchCatalogWords: (pair, query) =>
        new Promise((resolve, reject) => requests.push({ pair, query, resolve, reject })),
    },
  });
  let query = 'apple',
    pairId = 'pair';
  const render = () =>
    state.render(() =>
      CatalogLookup({
        pairId,
        query,
        disabled: false,
        onChoose: (w) => chosen.push(w),
        onExpandedChange: (v) => expanded.push(v),
      }),
    );
  const search = () =>
    nodes(render())
      .find((n) => n.type === 'button' && text(n) === copy.search)
      .props.onClick();
  const word = (id) => ({
    id,
    source_text: id,
    target_text: 'translation',
    meaning: 'definition',
    part_of_speech: 'noun',
    pronunciation_locale: 'en-GB',
  });
  search();
  query = 'banana';
  search();
  requests[0].resolve({ supported: true, words: [word('stale apple')] });
  await flush();
  assert.ok(!text(render()).includes('stale apple'));
  requests[1].resolve({ supported: true, words: [word('banana'), word('second meaning')] });
  await flush();
  assert.ok(text(render()).includes('banana → translation'));
  assert.ok(!text(render()).includes('second meaning'));
  nodes(render())
    .find((n) => n.props?.['aria-label'] === copy.more)
    .props.onClick();
  const choice = nodes(render()).find(
    (n) => n.type === 'button' && text(n).includes('second meaning →'),
  );
  choice.props.onClick();
  assert.equal(chosen[0].id, 'second meaning');
  assert.equal(expanded.at(-1), false);
  query = 'missing';
  search();
  requests[2].reject(Error('network'));
  await flush();
  assert.ok(text(render()).includes(copy.error));
  search();
  requests[3].resolve({ supported: false, words: [] });
  await flush();
  assert.ok(text(render()).includes(copy.unavailable));
  pairId = 'other-pair';
  assert.ok(!text(render()).includes(copy.unavailable));
  search();
  requests[4].resolve({ supported: true, words: [] });
  await flush();
  assert.ok(text(render()).includes(copy.empty));
  nodes(render())
    .find((n) => n.props?.['aria-label'] === 'Close')
    .props.onClick();
  assert.ok(!text(render()).includes(copy.empty));
});
