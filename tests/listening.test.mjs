import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import ts from 'typescript';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as model from '../src/features/listening/model.ts';
import * as pronunciation from '../src/shared/speech/pronunciation.ts';
import * as copy from '../src/shared/i18n/listening.ts';
import { buildQuestions } from '../src/features/difficult-words/questions.ts';

test('Explicit English accents require an exact voice; automatic mode stays within language', () => {
  const us = { lang: 'en-US' },
    gb = { lang: 'en_GB' },
    fr = { lang: 'fr-FR' };
  assert.equal(model.listeningVoice([us, gb], 'en-GB', true), gb);
  assert.equal(model.listeningVoice([us], 'en-GB', true), null);
  assert.equal(model.listeningVoice([gb], 'en-US', true), null);
  assert.equal(model.listeningVoice([gb], 'en-US', false), gb);
  assert.equal(model.listeningVoice([fr], 'en-US', false), null);
  assert.equal(model.listeningVoice([us], undefined, false), null);
  assert.equal(model.listeningVoice([], 'en-US', false), null);
});

test('Ambiguous written words are excluded using the full collection, not just the selected subset', () => {
  const bank = { source_text: 'bank', target_text: 'банк' };
  const river = { source_text: ' BANK ', target_text: 'берег' };
  const cat = { source_text: 'cat', target_text: 'кіт' };
  assert.deepEqual(model.listeningWords([bank, cat], [bank, river, cat]), [cat]);
  assert.deepEqual(
    model.listeningWords([cat, { source_text: ' CAT ', target_text: ' КІТ ' }]).length,
    2,
  );
  assert.deepEqual(model.listeningWords([{ source_text: ' ', target_text: 'x' }]), []);
});

test('Listening questions keep four choices and the correct answer', () => {
  const words = ['cat', 'dog', 'apple', 'house'].map((s, i) => ({
    id: `${i}`,
    source_text: s,
    target_text: `translation-${i}`,
  }));
  const questions = buildQuestions(model.listeningWords(words), 'source-to-target', words);
  assert.equal(questions.length, 4);
  for (const q of questions) {
    assert.equal(new Set(q.options).size, 4);
    assert.ok(q.options.includes(q.correctAnswer));
  }
  assert.deepEqual(buildQuestions(words.slice(0, 3), 'source-to-target'), []);
});

test('All sixteen UI languages contain every listening label', () => {
  for (const locale of [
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
    assert.equal(Object.values(copy.getListeningCopy(locale)).length, 7);
    assert.ok(
      Object.values(copy.getListeningCopy(locale)).every((s) => typeof s === 'string' && s.trim()),
    );
  }
});

const require = createRequire(import.meta.url);
const compiled = ts.transpileModule(
  readFileSync(new URL('../src/features/listening/ListeningPrompt.tsx', import.meta.url), 'utf8'),
  {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
      target: ts.ScriptTarget.ES2022,
    },
  },
).outputText;
function loadComponent(react = React) {
  const exports = {};
  const modules = {
    react,
    '@/app/providers/LanguageProvider': { useAppLanguage: () => ({ language: 'ru' }) },
    '@/components/ui/button': {
      Button: ({ children, variant: _variant, ...props }) =>
        React.createElement('button', props, children),
    },
    '@/shared/i18n/listening': copy,
    '@/shared/speech/pronunciation': pronunciation,
    './model': model,
    '@/shared/i18n/learning-tools-translations': {
      learningToolsTranslations: { ru: { stopListening: 'Остановить' } },
    },
  };
  new Function('require', 'exports', compiled)((name) => modules[name] ?? require(name), exports);
  return exports.ListeningPrompt;
}
const props = {
  text: 'secret-source-word',
  languageCode: 'en',
  preferredLocale: 'en-GB',
  reveal: false,
};
test('The spelling is absent from rendered markup before answering, including when audio is unsupported', () => {
  const Component = loadComponent();
  const hidden = renderToStaticMarkup(React.createElement(Component, props));
  assert.ok(!hidden.includes(props.text));
  assert.ok(hidden.includes(copy.getListeningCopy('ru').show));
  const revealed = renderToStaticMarkup(React.createElement(Component, { ...props, reveal: true }));
  assert.ok(revealed.includes(props.text));
});

test('Playback is user initiated, supports slow replay, resets errors, and cancels on stop/unmount', () => {
  const originalWindow = globalThis.window;
  let voices = [{ lang: 'en-US' }, { lang: 'en-GB' }],
    cancellations = 0;
  const spoken = [],
    states = [],
    refs = [],
    cleanups = [];
  let stateIndex = 0,
    refIndex = 0,
    mounted = false;
  const hooks = {
    ...React,
    useState: (initial) => {
      const i = stateIndex++;
      if (!(i in states)) states[i] = initial;
      return [
        states[i],
        (value) => {
          states[i] = value;
        },
      ];
    },
    useRef: (value) => refs[refIndex++] ?? (refs[refIndex - 1] = { current: value }),
    useEffect: (effect) => {
      if (!mounted) cleanups.push(effect());
    },
  };
  globalThis.window = {
    SpeechSynthesisUtterance: class {
      constructor(text) {
        this.text = text;
      }
    },
    speechSynthesis: {
      getVoices: () => voices,
      cancel: () => {
        cancellations++;
      },
      speak: (u) => spoken.push(u),
    },
  };
  const Component = loadComponent(hooks);
  function render() {
    stateIndex = refIndex = 0;
    const result = Component(props);
    mounted = true;
    return result;
  }
  function buttons(node) {
    if (!node || typeof node !== 'object') return [];
    if (Array.isArray(node)) return node.flatMap(buttons);
    return [
      ...(typeof node.props?.onClick === 'function' ? [node] : []),
      ...buttons(node.props?.children),
    ];
  }
  try {
    let controls = buttons(render());
    assert.equal(spoken.length, 0);
    controls[0].props.onClick();
    assert.equal(spoken[0].voice.lang, 'en-GB');
    assert.equal(spoken[0].text, props.text);
    assert.equal(spoken[0].rate, 0.9);
    controls[1].props.onClick();
    assert.equal(spoken[1].rate, 0.65);
    assert.equal(spoken[0].onerror, null);
    controls = buttons(render());
    controls.find((b) => b.props['aria-label'] === 'Остановить').props.onClick();
    assert.equal(spoken[1].onerror, null);
    assert.equal(states[0], false);
    voices = [{ lang: 'en-US' }];
    controls[0].props.onClick();
    assert.equal(spoken.length, 2);
    assert.equal(states[0], true);
    voices.push({ lang: 'en-GB' });
    controls[0].props.onClick();
    assert.equal(states[0], false);
    const beforeCleanup = cancellations;
    cleanups.forEach((cleanup) => cleanup?.());
    assert.equal(cancellations, beforeCleanup + 1);
    assert.equal(spoken.at(-1).onerror, null);
    assert.equal(spoken.at(-1).onend, null);
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
  }
});
