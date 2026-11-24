import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import ts from 'typescript';
import React from 'react';
import { getDictationCopy } from '../src/shared/i18n/dictation.ts';
import { getDictationOptions } from '../src/shared/i18n/dictation-options.ts';
import * as pronunciation from '../src/shared/speech/pronunciation.ts';
import * as listening from '../src/features/listening/model.ts';
const require = createRequire(import.meta.url);
function load(path, mocks = {}) {
  const output = ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
  const exports = {};
  new Function('require', 'exports', output)((name) => mocks[name] ?? require(name), exports);
  return exports;
}
const model = load('../src/shared/speech/dictation-runner.ts');
const copy = getDictationCopy('en'),
  options = getDictationOptions('en');
const word = { id: 'one', source_text: 'an apple', target_text: 'яблуко' };
function ui({ available = true, failPlayback = false } = {}) {
  const originalWindow = globalThis.window;
  const states = [],
    refs = [],
    sessions = [],
    speaks = [],
    submissions = [],
    progress = [];
  let si = 0,
    ri = 0,
    runner;
  const hooks = {
    ...React,
    useState: (initial) => {
      const i = si++;
      if (!(i in states)) states[i] = initial;
      return [
        states[i],
        (v) => {
          states[i] = v;
        },
      ];
    },
    useRef: (initial) => {
      const i = ri++;
      return refs[i] ?? (refs[i] = { current: initial });
    },
    useEffect: () => {},
  };
  class Runner extends model.DictationRunner {
    constructor(...args) {
      super(...args, { now: () => 0, later: () => 0, cancel: () => {} });
      runner = this;
    }
  }
  const Component = load('../src/features/dictation/DictationTest.tsx', {
    react: hooks,
    '@/app/providers/LanguageProvider': {
      useAppLanguage: () => ({
        language: 'en',
        t: {
          common: { back: 'Back', loading: 'Loading', cancel: 'Cancel' },
          errors: { saveProgress: 'Save failed' },
          words: { title: 'Words' },
          test: {
            start: 'Start',
            nextQuestion: 'Next',
            yourAnswer: 'Your answer',
            correctAnswer: 'Correct answer',
            correctCount: 'correct',
          },
        },
      }),
    },
    '@/components/ui/button': { Button: 'button' },
    '@/features/answer-keyboard/AnswerKeyboard': { AnswerKeyboard: 'keyboard' },
    '@/features/difficult-words/questions': { sampleTestWords: (w) => w },
    '@/features/listening/model': listening,
    '@/entities/rewards/api': {
      startRewardTest: async (ids, mode, format) => {
        sessions.push({ ids, mode, format });
        return `s${sessions.length}`;
      },
      answerRewardTest: async (session, id, answer) => {
        submissions.push({ session, id, answer });
        const expected =
          sessions.at(-1).mode === 'target-to-source' ? word.source_text : word.target_text;
        return { correct: answer === expected, earned: 0 };
      },
    },
    '@/entities/study-progress/api': {
      recordStudyResult: async (_id, correct) => {
        progress.push(correct);
      },
    },
    '@/entities/srs/api': { recordSrsReview: async () => {} },
    '@/shared/i18n/dictation': { getDictationCopy },
    '@/shared/i18n/dictation-options': { getDictationOptions },
    '@/shared/i18n/rewards': { getRewardsCopy: () => ({ points: 'coins' }) },
    '@/shared/speech/pronunciation': pronunciation,
    '@/shared/speech/dictation-runner': { ...model, DictationRunner: Runner },
    './speech': {
      waitForDictationVoices: async () => {},
      playDictation: (text, voice, done, failed) => {
        speaks.push({ text, voice });
        let stopped = false;
        queueMicrotask(() => {
          if (!stopped) (failPlayback ? failed : done)();
        });
        return () => {
          stopped = true;
        };
      },
    },
  }).DictationTest;
  globalThis.window = {
    speechSynthesis: { getVoices: () => (available ? [{ lang: 'en-US' }, { lang: 'uk-UA' }] : []) },
    SpeechSynthesisUtterance: class {},
  };
  const props = {
    words: [word],
    source: { name: 'English', code: 'en' },
    target: { name: 'Ukrainian', code: 'uk' },
    title: 'Topic',
    onBack: () => {},
  };
  const render = () => {
    si = ri = 0;
    return Component(props);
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
  const click = (label) => {
    const n = nodes(render()).find((n) => n.props?.onClick && text(n) === label);
    assert.ok(n, label);
    assert.ok(!n.props.disabled, label + ' enabled');
    n.props.onClick();
  };
  return {
    sessions,
    speaks,
    submissions,
    progress,
    render,
    nodes,
    text: () => text(render()),
    click,
    keyboard: () => nodes(render()).find((n) => n.type === 'keyboard'),
    submit: () =>
      nodes(render())
        .find((n) => n.type === 'form')
        .props.onSubmit({ preventDefault() {} }),
    cleanup: () => {
      runner?.dispose();
      if (originalWindow === undefined) delete globalThis.window;
      else globalThis.window = originalWindow;
    },
  };
}
const flush = () => new Promise((resolve) => setImmediate(resolve));
for (const side of ['source', 'target'])
  for (const mode of ['transcribe', 'translate']) {
    if (mode === 'transcribe' && side === 'target') continue;
    test(`${mode}, ${side}: spoken text, keyboard and expected answer use the correct fields`, async () => {
      const f = ui();
      try {
        if (mode === 'translate') f.click(options.translate);
        if (side === 'target') f.click('Ukrainian');
        f.click('Start');
        await flush();
        const answerSide = model.answerSide(side, mode);
        assert.equal(f.sessions[0].mode, model.dictationServerMode(answerSide));
        f.click(copy.play);
        await flush();
        assert.equal(f.speaks[0].text, model.dictatedText(word, side));
        assert.equal(f.keyboard().props.languageCode, answerSide === 'source' ? 'en' : 'uk');
        assert.ok(!f.text().includes(word.source_text));
        assert.ok(!f.text().includes(word.target_text));
        assert.equal(f.submissions.length, 0);
        f.keyboard().props.onChange('incorrect');
        f.submit();
        await flush();
        assert.ok(f.text().includes(`Correct answer: ${model.dictatedText(word, answerSide)}`));
        assert.deepEqual(f.progress, [false]);
      } finally {
        f.cleanup();
      }
    });
  }
test('Absent voice offers an opt-in text translation; never starts a session or reveals a prompt automatically', async () => {
  const f = ui({ available: false });
  try {
    f.click(options.translate);
    f.click('Ukrainian');
    f.click('Start');
    await flush();
    assert.equal(f.sessions.length, 0);
    assert.ok(f.text().includes(options.fallback));
    assert.ok(f.nodes(f.render()).some((n) => n.props?.open === true));
    f.click('Cancel');
    assert.ok(!f.nodes(f.render()).some((n) => n.props?.open === true));
    assert.equal(f.sessions.length, 0);
    f.click(options.fallback);
    assert.ok(f.nodes(f.render()).some((n) => n.props?.open === true));
    assert.ok(!f.text().includes(word.target_text));
    f.click(options.fallback);
    await flush();
    assert.equal(f.sessions[0].mode, 'target-to-source');
    assert.equal(f.sessions[0].format, 'written');
    f.click(options.visualReady);
    await flush();
    assert.equal(f.speaks.length, 0);
    assert.ok(f.text().includes(word.target_text));
    assert.ok(!f.text().includes(word.source_text));
    assert.equal(f.keyboard().props.languageCode, 'en');
    f.keyboard().props.onChange('an apple');
    f.submit();
    await flush();
    assert.deepEqual(f.progress, [true]);
    assert.ok(f.text().includes('100%'));
  } finally {
    f.cleanup();
  }
});
test('Transcription hides known-language selection and resets a previous translation direction', async () => {
  const f = ui();
  try {
    assert.ok(
      !f.nodes(f.render()).some((n) => n.props?.onClick && n.props.children === 'Ukrainian'),
    );
    f.click(options.translate);
    f.click('Ukrainian');
    f.click(options.transcribe);
    assert.ok(
      !f.nodes(f.render()).some((n) => n.props?.onClick && n.props.children === 'Ukrainian'),
    );
    f.click('Start');
    await flush();
    assert.equal(f.sessions[0].mode, 'target-to-source');
    f.click(copy.play);
    await flush();
    assert.equal(f.speaks[0].text, word.source_text);
    assert.equal(f.keyboard().props.languageCode, 'en');
  } finally {
    f.cleanup();
  }
});
test('Playback failure offers an explicit new attempt with the other answer language and a new server session', async () => {
  const f = ui({ failPlayback: true });
  try {
    f.click('Start');
    await flush();
    f.click(copy.play);
    await flush();
    assert.ok(f.text().includes(options.restartFallback));
    assert.equal(f.sessions.length, 1);
    assert.equal(f.submissions.length, 0);
    f.click(options.restartFallback);
    await flush();
    assert.equal(f.sessions.length, 2);
    assert.equal(f.sessions[1].mode, 'source-to-target');
    f.click(options.visualReady);
    await flush();
    assert.equal(f.speaks.length, 1);
    assert.equal(f.keyboard().props.languageCode, 'uk');
    assert.ok(f.text().includes(word.source_text));
    assert.ok(!f.text().includes(word.target_text));
    f.keyboard().props.onChange('яблуко');
    f.submit();
    await flush();
    assert.equal(f.submissions[0].session, 's2');
    assert.deepEqual(f.progress, [true]);
  } finally {
    f.cleanup();
  }
});
test('Ambiguity filtering works in both directions and leaves transcription intact', () => {
  const words = [
    { source_text: 'bank', target_text: 'банк' },
    { source_text: ' BANK ', target_text: 'берег' },
    { source_text: 'coast', target_text: 'берег' },
  ];
  assert.deepEqual(model.eligibleDictation(words, 'source', 'translate'), [words[2]]);
  assert.deepEqual(model.eligibleDictation(words, 'target', 'translate'), [words[0]]);
  assert.equal(model.eligibleDictation(words, 'source', 'transcribe').length, 3);
});
test('New controls and fallback descriptions are translated for all UI languages', () => {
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
    const row = getDictationOptions(language);
    assert.equal(Object.keys(row).length, 14);
    assert.ok(Object.values(row).every((s) => s.trim()));
  }
});
test('Asynchronously populated voices are awaited and the listener is removed', async () => {
  const originalWindow = globalThis.window;
  let voices = [],
    changed,
    removed = false;
  globalThis.window = {
    SpeechSynthesisUtterance: class {},
    speechSynthesis: {
      getVoices: () => voices,
      addEventListener: (_name, fn) => {
        changed = fn;
      },
      removeEventListener: (_name, fn) => {
        removed = fn === changed;
      },
    },
  };
  try {
    const { waitForDictationVoices } = load('../src/features/dictation/speech.ts', {
      '@/shared/speech/pronunciation': pronunciation,
    });
    const pending = waitForDictationVoices();
    voices = [{ lang: 'uk-UA' }];
    changed();
    await pending;
    assert.ok(removed);
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
  }
});
