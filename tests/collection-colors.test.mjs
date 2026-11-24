import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import ts from 'typescript';
import * as colorKeys from '../src/shared/knowledge-tree/colors.ts';
const require = createRequire(import.meta.url);
function load(path, mocks = {}) {
  const code = ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const exports = {};
  new Function('require', 'exports', code)((name) => mocks[name] ?? require(name), exports);
  return exports;
}
const colors = load('../src/entities/language-pair/colors.ts', {
  '../../shared/knowledge-tree/colors': colorKeys,
});
const { collectionColors } = load('../src/shared/i18n/collection-colors.ts');

function apiFixture() {
  const rows = { topics: { id: 'topic', name: 'Unit 1', color_key: 4 }, language_pairs: { id: 'pair', name: 'English', color_key: 5 } };
  const calls = [];
  const supabase = {
    auth: { getUser: async () => ({ data: { user: { id: 'owner' } } }) },
    from(table) {
      const call = { table };
      calls.push(call);
      const query = {
        select(columns) { call.select = columns; return query; },
        eq() { return query; },
        order() { return query; },
        insert(value) { call.insert = value; Object.assign(rows[table], value); return query; },
        update(value) { call.update = value; Object.assign(rows[table], value); return query; },
        single: async () => ({ data: { ...rows[table] }, error: null }),
        then(resolve) { return Promise.resolve({ data: [{ ...rows[table] }], error: null }).then(resolve); },
      };
      return query;
    },
  };
  const mocks = { '@/lib/supabase': { supabase }, './colors': colors, '@/entities/language-pair/colors': colors };
  return { topics: load('../src/entities/topic/api.ts', mocks), pairs: load('../src/entities/language-pair/api.ts', mocks), calls };
}

test('Topic inheritance follows pair changes, while explicit blue (zero) stays blue', () => {
  assert.equal(colors.getTopicColorKey({ color_key: null }, 6), 6);
  assert.equal(colors.getTopicColorKey({ color_key: null }, 3), 3);
  assert.equal(colors.getTopicColorKey({ color_key: 0 }, 6), 0);
  assert.equal(colors.getTopicColorKey({ color_key: 4 }, 3), 4);
  assert.equal(colors.getTopicColorKey(undefined, undefined), 0);
});

test('Topic API persists a selected colour and null inheritance, and name-only edits retain it', async () => {
  const f = apiFixture();
  assert.equal((await f.topics.createTopic('pair', 'Unit 2', 0)).color_key, 0);
  assert.equal((await f.topics.updateTopic('topic', 'Renamed', 7)).color_key, 7);
  assert.equal((await f.topics.updateTopic('topic', 'Name only')).color_key, 7);
  assert.ok(!Object.hasOwn(f.calls.at(-1).update, 'color_key'));
  assert.equal((await f.topics.updateTopic('topic', 'Inherited', null)).color_key, null);
  assert.equal((await f.topics.createTopic('pair', 'Default')).color_key, null);
  await f.topics.getTopic('topic');
  assert.ok(f.calls.at(-1).select.includes('color_key'));
  await f.topics.getTopics('pair');
  assert.ok(f.calls.at(-1).select.includes('color_key'));
});

test('Pair API preserves explicit blue and preserves colours during older name-only edits', async () => {
  const f = apiFixture();
  const source = { languageId: 'en', customName: null }, target = { languageId: 'uk', customName: null };
  assert.equal((await f.pairs.createLanguagePair(source, target, 'New', 0)).color_key, 0);
  assert.equal((await f.pairs.updateLanguagePair('pair', source, target, 'Edit', 6)).color_key, 6);
  assert.equal((await f.pairs.updateLanguagePair('pair', source, target, 'Rename')).color_key, 6);
  assert.ok(!Object.hasOwn(f.calls.at(-1).update, 'color_key'));
  const automatic = await f.pairs.createLanguagePair(source, target, 'Automatic');
  assert.ok(automatic.color_key >= 0 && automatic.color_key <= 7);
  assert.notEqual(automatic.color_key, 6);
});

test('Invalid colours are rejected before database writes', async () => {
  const f = apiFixture();
  for (const key of [-1, 8, NaN, Infinity, 1.5]) {
    await assert.rejects(f.topics.createTopic('pair', 'Name', key));
    await assert.rejects(f.topics.updateTopic('topic', 'Name', key));
    await assert.rejects(f.pairs.updateLanguagePair('pair', {}, {}, 'Name', key));
  }
  assert.equal(f.calls.length, 0);
});

test('Picker has labelled radio controls and localised choices in all sixteen languages', () => {
  assert.equal(Object.keys(collectionColors).length, 16);
  function nodes(tree) {
    if (!tree || typeof tree !== 'object') return [];
    if (Array.isArray(tree)) return tree.flatMap(nodes);
    return [tree, ...nodes(tree.props?.children)];
  }
  for (const language of Object.keys(collectionColors)) {
    const copy = collectionColors[language];
    assert.equal(copy.names.length, 8);
    assert.ok([copy.title, copy.automatic, copy.inherit, copy.preview, ...copy.names].every(s => s.trim()));
    let chosen;
    const { ColorPalettePicker } = load('../src/features/collection-colors/ColorPalettePicker.tsx', {
      react: { useId: () => 'colours' },
      '@/app/providers/LanguageProvider': { useAppLanguage: () => ({ language }) },
      '@/entities/language-pair/colors': colors,
      '@/shared/i18n/collection-colors': { collectionColors },
      '@/lib/utils': { cn: (...values) => values.filter(Boolean).join(' ') },
    });
    const tree = ColorPalettePicker({ value: 0, onChange: value => { chosen = value; }, defaultOption: 'inherit', inheritedColor: 6 });
    const radios = nodes(tree).filter(n => n.type === 'input');
    assert.equal(radios.length, 9);
    assert.equal(radios.filter(n => n.props.checked).length, 1);
    assert.equal(radios[1].props['aria-label'], copy.names[0]);
    radios[8].props.onChange(); assert.equal(chosen, 7);
    radios[0].props.onChange(); assert.equal(chosen, null);
    assert.equal(ColorPalettePicker({ value: 0, onChange() {}, disabled: true }).props.disabled, true);
  }
});
