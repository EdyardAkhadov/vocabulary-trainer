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

test('Native playback waits for the selected voice, and cancelled audio cannot advance the runner', async () => {
  const utterances = [];
  let stops = 0;
  const voices = [
    { language: 'en-US', identifier: 'us' },
    { language: 'en-GB', identifier: 'gb' },
  ];
  const { createSpeechPlayer, dictationVoice, loadDictationVoices } = load(
    '../mobile/src/features/dictation/speech.ts',
    {
      'expo-speech': {
        getAvailableVoicesAsync: async () => voices,
        speak: (text, options) => utterances.push({ text, options }),
        stop: async () => {
          stops++;
        },
      },
      '../../../../src/shared/speech/pronunciation': pronunciation,
    },
  );
  const available = await loadDictationVoices();
  assert.equal(dictationVoice(available, 'en', undefined, 'en-GB').identifier, 'gb');
  assert.equal(dictationVoice(available.slice(0, 1), 'en', undefined, 'en-GB'), undefined);
  assert.equal(dictationVoice(available, 'uk'), undefined);

  const play = createSpeechPlayer();
  const speaker = (_index, done, failed) =>
    play('an apple', Promise.resolve(available[1]), done, failed);
  const runner = new model.DictationRunner(
    1,
    15,
    speaker,
    () => {},
    () => {},
  );
  const flush = () => new Promise((resolve) => setImmediate(resolve));
  try {
    runner.start();
    await flush();
    assert.equal(utterances[0].text, 'an apple');
    assert.equal(utterances[0].options.voice, 'gb');
    utterances[0].options.onStart();
    assert.equal(runner.snapshot().phase, 'speaking');
    runner.pause();
    utterances[0].options.onDone();
    assert.equal(runner.snapshot().phase, 'paused');
    assert.equal(stops, 1);

    runner.start();
    await flush();
    utterances[1].options.onDone();
    assert.equal(runner.snapshot().phase, 'writing');
  } finally {
    runner.dispose();
  }
});

test('A scoped mobile dictation excludes translations ambiguous in the full collection', () => {
  const word = { source_text: 'bank', target_text: 'financial institution' };
  const pool = [word, { source_text: ' BANK ', target_text: 'river edge' }];
  assert.deepEqual(model.eligibleDictation([word], 'source', 'translate', pool), []);
  assert.deepEqual(model.eligibleDictation([word], 'source', 'transcribe', pool), [word]);
});

test('Browser speech uses the chosen voice, ends before the countdown callback, and detaches on cancellation', () => {
  const originalWindow = globalThis.window;
  const utterances = [];
  let done = 0,
    failed = 0,
    cancelled = 0;
  globalThis.window = {
    SpeechSynthesisUtterance: class {
      constructor(text) {
        this.text = text;
      }
    },
    speechSynthesis: {
      speak: (u) => utterances.push(u),
      cancel: () => {
        cancelled++;
      },
    },
  };
  try {
    const { playDictation } = load('../src/features/dictation/speech.ts', {
      '@/shared/speech/pronunciation': pronunciation,
    });
    const voice = { lang: 'en-GB' };
    const stop = playDictation(
      'an apple',
      voice,
      () => done++,
      () => failed++,
    );
    assert.equal(done, 0);
    assert.equal(utterances[0].voice, voice);
    assert.equal(utterances[0].text, 'an apple');
    utterances[0].onstart();
    utterances[0].onend();
    assert.equal(done, 1);
    assert.equal(failed, 0);
    stop();
    assert.equal(utterances[0].onerror, null);
    const stopError = playDictation(
      'a cat',
      voice,
      () => done++,
      () => failed++,
    );
    utterances[1].onerror();
    stopError();
    assert.equal(failed, 1);
    assert.equal(done, 1);
    assert.ok(cancelled >= 3);
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
  }
});
function fixture(count = 2, seconds = 5) {
  let now = 0,
    id = 0;
  const timers = new Map(),
    speeches = [],
    updates = [],
    completed = [];
  const clock = {
    now: () => now,
    later: (fn, ms) => {
      timers.set(++id, { at: now + ms, fn });
      return id;
    },
    cancel: (key) => timers.delete(key),
  };
  const runner = new model.DictationRunner(
    count,
    seconds,
    (index, done, failed) => {
      const speech = { index, done, failed, stopped: false };
      speeches.push(speech);
      return () => {
        speech.stopped = true;
      };
    },
    (state) => updates.push(state),
    (answers) => completed.push(answers),
    clock,
  );
  const advance = (ms) => {
    const end = now + ms;
    while (true) {
      const next = [...timers].sort((a, b) => a[1].at - b[1].at)[0];
      if (!next || next[1].at > end) break;
      now = next[1].at;
      timers.delete(next[0]);
      next[1].fn();
    }
    now = end;
  };
  return { runner, advance, speeches, updates, completed, timers };
}
test('Countdown starts after speech, automatically advances, and submits once only at the end', () => {
  const f = fixture();
  f.runner.start();
  f.advance(10000);
  assert.equal(f.runner.snapshot().index, 0);
  assert.equal(f.runner.snapshot().phase, 'speaking');
  f.speeches[0].done();
  f.runner.setAnswer('an apple');
  f.advance(4999);
  assert.equal(f.completed.length, 0);
  f.advance(1);
  assert.equal(f.speeches[1].index, 1);
  assert.equal(f.runner.snapshot().draft, '');
  assert.equal(f.completed.length, 0);
  f.speeches[1].done();
  f.advance(5000);
  assert.deepEqual(f.completed, [['an apple', '']]);
  f.runner.next();
  f.runner.start();
  f.advance(10000);
  assert.equal(f.completed.length, 1);
  assert.equal(f.runner.snapshot().phase, 'finished');
});
test('Pause preserves draft/time; background time does not skip words; late speech callbacks are ignored', () => {
  const f = fixture();
  f.runner.start();
  f.speeches[0].done();
  f.runner.setAnswer('a cat');
  f.advance(2000);
  f.runner.pause();
  f.advance(90000);
  f.speeches[0].done();
  assert.equal(f.runner.snapshot().phase, 'paused');
  assert.equal(f.runner.snapshot().secondsLeft, 3);
  assert.equal(f.runner.snapshot().draft, 'a cat');
  f.runner.start();
  f.speeches[1].done();
  f.advance(3000);
  assert.equal(f.runner.snapshot().index, 1);
  assert.equal(f.speeches[2].index, 1);
});
test('Replay does not reset the deadline and timeout cannot double-submit with Next', () => {
  const f = fixture(1);
  f.runner.start();
  f.speeches[0].done();
  f.advance(3000);
  f.runner.replay();
  f.speeches[1].done();
  f.advance(2000);
  f.runner.next();
  assert.deepEqual(f.completed, [['']]);
  assert.ok(f.speeches.every((s) => s.stopped));
});
test('Missing or failed audio pauses without revealing/consuming an answer; unmount cancels work', () => {
  const f = fixture();
  f.runner.start();
  f.speeches[0].failed();
  assert.equal(f.runner.snapshot().audioError, true);
  f.advance(100000);
  assert.equal(f.completed.length, 0);
  f.runner.start();
  f.speeches[1].done();
  f.runner.dispose();
  f.advance(10000);
  f.speeches[1].failed();
  assert.equal(f.completed.length, 0);
  assert.equal(f.timers.size, 0);
});
test('Input limits and duration validation match the server; either language checks the dictated field', () => {
  const f = fixture(1);
  f.runner.start();
  f.speeches[0].done();
  f.runner.setAnswer('x'.repeat(2500));
  assert.equal(f.runner.snapshot().draft.length, 2000);
  for (const s of [0, 4, 121, 5.5, NaN]) assert.throws(() => fixture(1, s));
  assert.equal(
    model.dictatedText({ source_text: 'to link', target_text: 'з’єднувати' }, 'source'),
    'to link',
  );
  assert.equal(
    model.dictatedText({ source_text: 'to link', target_text: 'з’єднувати' }, 'target'),
    'з’єднувати',
  );
  assert.equal(model.dictationServerMode('source'), 'target-to-source');
  assert.equal(model.dictationServerMode('target'), 'source-to-target');
});
test('All sixteen UI languages include the rules and dictation controls', () => {
  for (const l of [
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
    const copy = getDictationCopy(l);
    assert.equal(Object.keys(copy).length, 20);
    assert.ok(Object.values(copy).every((value) => value.trim()));
    assert.ok(copy.rules.includes('a/an/the') && copy.rules.includes('to'));
  }
});
test('Existing SQL written-answer normalizer retains articles, to, punctuation and accents', () => {
  const sql = readFileSync(
    new URL('../supabase/migrations/20260927_written_tests.sql', import.meta.url),
    'utf8',
  );
  const normalizer = sql
    .split('create or replace function public.normalize_test_answer')[1]
    .split('$$;')[0];
  assert.ok(normalizer.includes("'\\s+',' ','g'"));
  assert.ok(normalizer.includes("normalize(coalesce(p_text,''),NFC)"));
  assert.ok(!/unaccent|a\|an\|the|replace\([^\n]*'to '/.test(normalizer));
  // The SQL above folds case, whitespace and NFC only; this test is not a live DB execution.
  const normalize = (s) => s.normalize('NFC').replace(/\s+/g, ' ').trim().toLowerCase();
  assert.equal(normalize(' An  apple '), normalize('an apple'));
  assert.notEqual(normalize('apple'), normalize('an apple'));
  assert.notEqual(normalize('link'), normalize('to link'));
  assert.notEqual(normalize('cafe'), normalize('café'));
});

test('Full UI flow checks nothing until completion, preserves articles, and retries only unfinished checks', async () => {
  const originalWindow = globalThis.window;
  const states = [],
    refs = [],
    requests = [],
    progress = [];
  let si = 0,
    ri = 0,
    finish,
    stateChange,
    failSecond = true;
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
  class Runner {
    constructor(_n, _s, _speak, changed, complete) {
      stateChange = changed;
      finish = complete;
    }
    start() {
      stateChange({ index: 0, draft: '', phase: 'writing', secondsLeft: 15 });
    }
  }
  const copy = getDictationCopy('en');
  const t = {
    common: { back: 'Back', loading: 'Loading' },
    errors: { saveProgress: 'Save failed' },
    words: { title: 'Words' },
    test: {
      start: 'Start',
      question: 'Question',
      nextQuestion: 'Next',
      yourAnswer: 'Your answer',
      correctAnswer: 'Correct answer',
      correctCount: 'correct',
    },
  };
  const rewards = {
    startRewardTest: async (ids, mode, format) => {
      requests.push({ ids, mode, format });
      return 'session';
    },
    answerRewardTest: async (_id, word, answer) => {
      requests.push({ word, answer });
      if (word === 'two' && failSecond) throw Error('offline');
      return { correct: word === 'one', earned: 0 };
    },
  };
  const Component = load('../src/features/dictation/DictationTest.tsx', {
    react: hooks,
    '@/app/providers/LanguageProvider': { useAppLanguage: () => ({ language: 'en', t }) },
    '@/components/ui/button': { Button: 'button' },
    '@/features/answer-keyboard/AnswerKeyboard': { AnswerKeyboard: 'input' },
    '@/features/difficult-words/questions': { sampleTestWords: (words) => words },
    '@/features/listening/model': listening,
    '@/entities/rewards/api': rewards,
    '@/entities/study-progress/api': { recordStudyResult: async (id) => progress.push(id) },
    '@/entities/srs/api': { recordSrsReview: async () => {} },
    '@/shared/i18n/dictation': { getDictationCopy },
    '@/shared/i18n/dictation-options': { getDictationOptions },
    '@/shared/i18n/rewards': { getRewardsCopy: () => ({ points: 'coins' }) },
    '@/shared/speech/pronunciation': pronunciation,
    '@/shared/speech/dictation-runner': { ...model, DictationRunner: Runner },
    './speech': { playDictation: () => {}, waitForDictationVoices: async () => {} },
  }).DictationTest;
  globalThis.window = {
    speechSynthesis: { getVoices: () => [{ lang: 'en-US' }] },
    SpeechSynthesisUtterance: class {},
  };
  const props = {
    words: [
      { id: 'one', source_text: 'an apple', target_text: 'яблуко' },
      { id: 'two', source_text: 'to link', target_text: 'з’єднувати' },
    ],
    source: { name: 'English', code: 'en' },
    target: { name: 'Ukrainian', code: 'uk' },
    title: 'Topic',
    onBack() {},
  };
  function render() {
    si = ri = 0;
    return Component(props);
  }
  function nodes(tree) {
    if (!tree || typeof tree !== 'object') return [];
    if (Array.isArray(tree)) return tree.flatMap(nodes);
    return [tree, ...nodes(tree.props?.children)];
  }
  function text(tree) {
    if (tree == null || typeof tree === 'boolean') return '';
    if (typeof tree !== 'object') return String(tree);
    if (Array.isArray(tree)) return tree.map(text).join('');
    return text(tree.props?.children);
  }
  function click(label) {
    const node = nodes(render()).find((n) => n.props?.onClick && text(n) === label);
    assert.ok(node, label);
    node.props.onClick();
  }
  const flush = () => new Promise((resolve) => setImmediate(resolve));
  try {
    assert.ok(!text(render()).includes('an apple'));
    click('Start');
    await flush();
    assert.deepEqual(requests, [
      { ids: ['one', 'two'], mode: 'target-to-source', format: 'written' },
    ]);
    click(copy.play);
    assert.ok(!text(render()).includes('an apple'));
    assert.equal(requests.length, 1);
    stateChange({ index: 2, draft: '', phase: 'finished', secondsLeft: 15 });
    finish(['an apple', 'link']);
    await flush();
    assert.equal(requests.length, 3);
    assert.deepEqual(progress, ['one']);
    assert.ok(!text(render()).includes(copy.results));
    failSecond = false;
    click(copy.retry);
    await flush();
    assert.equal(requests.filter((r) => r.word === 'one').length, 1);
    assert.deepEqual(progress, ['one', 'two']);
    const result = text(render());
    assert.ok(result.includes('50%'));
    assert.ok(result.includes('to link'));
    assert.ok(result.includes('Your answer: link'));
    assert.equal(requests[1].answer, 'an apple');
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
  }
});
