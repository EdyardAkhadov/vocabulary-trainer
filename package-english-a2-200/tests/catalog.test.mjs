import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import ts from 'typescript';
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
const { getCatalogCopy, getCatalogPackTitle, getCatalogLevelCopy } = load(
  '../src/shared/i18n/catalog.ts',
);
const copy = getCatalogCopy('en');
const flush = () => new Promise((resolve) => setImmediate(resolve));
test('All catalog UI strings and collection names are present in all sixteen languages', () => {
  for (const lang of [
    'en',
    'ru',
    'uk',
    'ga',
    'de',
    'fr',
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
    const row = getCatalogCopy(lang);
    assert.equal(Object.keys(row).length, 19);
    assert.ok(Object.values(row).every((text) => text.trim()));
  }
});
test('Starter material has 60 distinct entries, two translations, examples and UK phonetics', () => {
  const [header, ...lines] = readFileSync(
    new URL('../supabase/catalog/a1-starter.tsv', import.meta.url),
    'utf8',
  )
    .trim()
    .split('\n');
  const keys = header.split('\t');
  const rows = lines.map((line) => {
    const values = line.split('\t');
    assert.equal(values.length, keys.length);
    return Object.fromEntries(keys.map((key, i) => [key, values[i]]));
  });
  assert.equal(rows.length, 60);
  assert.equal(new Set(rows.map((r) => r.source)).size, 60);
  for (const pack of ['everyday', 'food', 'home'])
    assert.equal(rows.filter((r) => r.pack === pack).length, 20);
  for (const row of rows) {
    assert.ok(Object.values(row).every(Boolean));
    assert.match(row.ipa, /^\/.+\/$/);
    if (row.pos === 'verb') assert.ok(row.source.startsWith('to '));
  }
  for (const mass of ['water', 'bread', 'milk', 'rice', 'cheese', 'sugar', 'salt'])
    assert.ok(rows.some((r) => r.source === mass));
});
test('Catalog is part of the mobile library navigation', () => {
  const { activeSection } = load('../src/features/home/navigation.ts');
  assert.equal(activeSection('/app/catalog'), 'library');
});
for (const language of ['en', 'fr', 'ar', 'ga'])
  test(`UI (${language}) defaults to a supported locale, allows changes, previews and retries safely`, async () => {
    const states = [],
      refs = [],
      effects = [];
    let si = 0,
      ri = 0,
      ei = 0;
    let pending = [];
    let params = new URLSearchParams();
    const hooks = {
      useState(initial) {
        const i = si++;
        if (!(i in states)) states[i] = typeof initial === 'function' ? initial() : initial;
        return [
          states[i],
          (v) => {
            states[i] = typeof v === 'function' ? v(states[i]) : v;
          },
        ];
      },
      useRef(initial) {
        return refs[ri++] ?? (refs[ri - 1] = { current: initial });
      },
      useEffect(fn, deps) {
        const i = ei++;
        if (!effects[i] || deps.some((d, k) => d !== effects[i].deps[k])) {
          effects[i]?.cleanup?.();
          effects[i] = { deps };
          pending.push(() => {
            effects[i].cleanup = fn();
          });
        }
      },
    };
    const pack = {
      id: 'pack',
      slug: 'en-a1-home',
      title_key: 'home',
      source_code: 'en',
      level: 'A1',
      word_count: 1,
      version: 1,
    };
    const word = {
      id: 'entry',
      source_text: 'a house',
      target_text: 'будинок',
      part_of_speech: 'noun',
      meaning: 'A building',
      transcription: '/ə haʊs/',
      example_text: 'A house.',
      example_translation: 'Будинок.',
    };
    const imports = [];
    const { CatalogPage } = load('../src/pages/CatalogPage.tsx', {
      react: hooks,
      'react-router': {
        Link: 'a',
        useSearchParams: () => [
          params,
          (v) => {
            params = new URLSearchParams(v);
          },
        ],
      },
      '@/app/providers/LanguageProvider': {
        useAppLanguage: () => ({
          language,
          t: {
            common: { back: 'Back', loading: 'Loading' },
            errors: { loadData: 'Load failed', saveProgress: 'Save failed' },
            test: { tryAgain: 'Retry' },
            words: { title: 'Words', meaning: 'Meaning' },
            topics: { topicName: 'Name' },
            languagePairs: { pageTitle: 'Pairs', createTitle: 'Create pair' },
          },
        }),
      },
      '@/components/ui/button': { Button: 'button' },
      '@/components/ui/input': { Input: 'input' },
      '@/components/ui/select': Object.fromEntries(
        ['Select', 'SelectContent', 'SelectItem', 'SelectTrigger', 'SelectValue'].map((k) => [
          k,
          k,
        ]),
      ),
      '@/entities/language-pair/api': {
        getLanguagePairs: async () => [
          { id: 'pair', name: 'English', source_language_id: 'en', target_language_id: 'uk' },
        ],
      },
      '@/entities/language/api': {
        getLanguages: async () => [
          { id: 'en', code: 'en' },
          { id: 'uk', code: 'uk' },
        ],
      },
      '@/entities/topic/api': { getTopics: async () => [{ id: 'existing', name: 'Unit 1' }] },
      '@/shared/i18n/catalog': { getCatalogCopy, getCatalogPackTitle, getCatalogLevelCopy },
      '@/shared/i18n/language-names': { getLanguageName: (code) => code },
      '@/shared/i18n/word-form-translations': {
        wordFormTranslations: {
          [language]: { partOfSpeech: { noun: 'Noun' }, transcription: 'IPA' },
        },
      },
      '@/shared/text/HighlightedWordText': { HighlightedWordText: 'mark' },
      '@/features/catalog/api': {
        getCatalogTranslationLanguages: async () => ['ar', 'fr', 'ga', 'ru', 'uk'],
        listCatalog: async () => [
          pack,
          { ...pack, id: 'a2-pack', level: 'A2', title_key: 'a2_shopping' },
        ],
        getCatalogWords: async () => [word],
        importCatalog: async (input) => {
          imports.push(input);
          if (imports.length === 1) throw Error('response lost');
          return { pair_id: 'pair', topic_id: 'existing', added: 1, skipped: 0 };
        },
      },
    });
    const render = () => {
      si = ri = ei = 0;
      const tree = CatalogPage();
      const queue = pending;
      pending = [];
      queue.forEach((fn) => fn());
      return tree;
    };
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
    const first = render();
    const choice = nodes(first).find((n) => n.props?.id === 'catalog-target');
    assert.equal(choice.props.value, '');
    assert.equal(choice.props.placeholder, getCatalogCopy(language).chooseTranslation);
    assert.ok(text(first).includes(getCatalogCopy(language).availability));
    // Render the real Choice wrapper, verifying the dropdown does not lock the app shell.
    const choiceTree = choice.type(choice.props);
    assert.equal(nodes(choiceTree).find((n) => n.type === 'Select').props.modal, false);
    assert.equal(
      nodes(choiceTree).find((n) => n.type === 'SelectContent').props.alignItemWithTrigger,
      false,
    );
    await flush();
    const loadedChoice = nodes(render()).find((n) => n.props?.id === 'catalog-target');
    assert.equal(loadedChoice.props.value, language === 'en' ? '' : language);
    assert.deepEqual(
      loadedChoice.props.items.map((item) => item.value),
      ['ar', 'fr', 'ga', 'ru', 'uk'],
    );
    loadedChoice.props.onChange('uk');
    render();
    await flush();
    // Level controls filter actual cards, keep the selected level in the URL,
    // and preserve it when returning from a preview.
    const previews = () =>
      nodes(render()).filter(
        (n) => n.type === 'button' && text(n).includes(getCatalogCopy(language).preview),
      );
    assert.equal(previews().length, 1);
    assert.ok(text(previews()[0]).includes(getCatalogPackTitle('home', language)));
    nodes(render())
      .find((n) => n.type === 'button' && text(n) === 'A2')
      .props.onClick();
    assert.equal(params.get('level'), 'A2');
    assert.equal(previews().length, 1);
    assert.ok(text(previews()[0]).includes(getCatalogPackTitle('a2_shopping', language)));
    previews()[0].props.onClick();
    assert.equal(params.get('pack'), 'a2-pack');
    render();
    await flush();
    nodes(render())
      .find((n) => n.type === 'button' && text(n) === '← ' + getCatalogCopy(language).title)
      .props.onClick();
    assert.equal(params.get('level'), 'A2');
    assert.equal(params.has('pack'), false);
    nodes(render())
      .find((n) => n.type === 'button' && text(n) === 'A1')
      .props.onClick();
    nodes(render())
      .find((n) => n.type === 'button' && text(n).includes(getCatalogCopy(language).preview))
      .props.onClick();
    render();
    await flush();
    let tree = render();
    assert.ok(text(tree).includes(word.source_text));
    assert.equal(imports.length, 0);
    const submitButton = () =>
      nodes(render()).find((n) => n.type === 'button' && n.props.type === 'submit');
    assert.equal(submitButton().props.disabled, true);
    nodes(tree)
      .find((n) => n.props?.id === 'catalog-pair')
      .props.onChange('pair');
    render();
    await flush();
    tree = render();
    nodes(tree)
      .find((n) => n.props?.id === 'catalog-topic')
      .props.onChange('existing');
    assert.equal(submitButton().props.disabled, false);
    const submit = () =>
      nodes(render())
        .find((n) => n.type === 'form')
        .props.onSubmit({ preventDefault() {} });
    submit();
    assert.equal(submitButton().props.disabled, true);
    await flush();
    assert.ok(text(render()).includes('Save failed'));
    submit();
    await flush();
    assert.equal(imports.length, 2);
    assert.equal(imports[0].request, imports[1].request);
    assert.equal(imports[1].topic, 'existing');
    tree = render();
    assert.ok(text(tree).includes(getCatalogCopy(language).success));
    assert.ok(nodes(tree).some((n) => n.props?.to === '/app/pair/pair/topic/existing'));
    nodes(tree)
      .find((n) => n.props?.id === 'catalog-target')
      .props.onChange('ru');
    render();
    await flush();
    tree = render();
    assert.ok(text(tree).includes(getCatalogCopy(language).noPair));
    assert.ok(!text(tree).includes(getCatalogCopy(language).success));
    effects.forEach((e) => e?.cleanup?.());
  });

test('Expansion titles are localized for all 16 languages, with old titles and fallback preserved', () => {
  const categories = [
    'people',
    'body',
    'clothes',
    'animals',
    'town',
    'travel',
    'time',
    'weather',
    'descriptions',
    'actions1',
    'actions2',
    'study',
  ];
  for (const language of [
    'en',
    'ru',
    'uk',
    'ga',
    'de',
    'es',
    'fr',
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
    for (const category of categories) {
      const title = getCatalogPackTitle(category, language, 'MISSING');
      assert.ok(title.trim() && title !== 'MISSING');
    }
    assert.equal(getCatalogPackTitle('home', language), getCatalogCopy(language).home);
    assert.equal(getCatalogPackTitle('unknown', language, 'Fallback'), 'Fallback');
  }
});

test('All A2 titles and level controls are localized in every interface language', () => {
  const langs = [
    'en',
    'ru',
    'uk',
    'ga',
    'de',
    'es',
    'fr',
    'it',
    'pt',
    'pl',
    'tr',
    'zh',
    'ja',
    'ko',
    'ar',
    'hi',
  ];
  const categories = [
    'booking',
    'shopping',
    'health',
    'worklife',
    'studyplans',
    'feelings',
    'household',
    'technology',
    'experiences',
    'outdoors',
  ];
  for (const language of langs) {
    assert.ok(Object.values(getCatalogLevelCopy(language)).every((s) => s.trim()));
    for (const category of categories)
      assert.notEqual(getCatalogPackTitle('a2_' + category, language, 'MISSING'), 'MISSING');
  }
});
