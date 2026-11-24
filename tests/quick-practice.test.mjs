import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import ts from 'typescript';
import * as listening from '../src/shared/speech/listening-words.ts';
import * as quick from '../src/shared/study/quick-session.ts';

function load(path, modules = {}) {
  const file = new URL(path, import.meta.url);
  const compiled = ts.transpileModule(readFileSync(file, 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
  }).outputText;
  const exports = {};
  new Function('require', 'exports', compiled)((name) => {
    assert.ok(Object.hasOwn(modules, name), `Unexpected import ${name}`);
    return modules[name];
  }, exports);
  return exports;
}

const { planQuickPractice } = load('../mobile/src/features/quick-practice/plan.ts', {
  '../../../../src/shared/study/quick-session': quick,
  '../../../../src/shared/speech/listening-words': listening,
  '../choice-test/questions': load('../mobile/src/features/choice-test/questions.ts'),
});

function word(id, prompt = `prompt ${id}`, answer = `answer ${id}`) {
  return { id, source_text: prompt, target_text: answer };
}

function collection(words, { due = {}, difficult = [], known = [] } = {}) {
  const priorities = Object.fromEntries(
    words.map(({ id }) => [
      id,
      {
        is_due: Object.hasOwn(due, id),
        due_at: due[id] ?? null,
        is_new: !known.includes(id),
      },
    ]),
  );
  return { words, priorities, difficult: new Set(difficult) };
}

test('Quick practice keeps due dates and priorities in mixed format, with audio on choice questions only', () => {
  const words = ['plain', 'new', 'hard', 'due-later', 'due-first', 'new-2', 'new-3'].map((id) =>
    word(id),
  );
  const data = collection(words, {
    known: ['plain', 'hard'],
    due: { 'due-later': '2026-09-22', 'due-first': '2026-09-21' },
    difficult: ['hard'],
  });
  const plan = planQuickPractice(data, { size: 5, format: 'mixed', listening: true });
  assert.deepEqual(
    plan.questions.map(({ wordId }) => wordId),
    ['due-first', 'due-later', 'hard', 'new', 'new-2'],
  );
  assert.equal(plan.format, 'mixed');
  assert.deepEqual(plan.writtenIds, ['due-later', 'new']);
  assert.deepEqual([...plan.listeningIds], ['due-first', 'hard', 'new-2']);
  assert.deepEqual(plan.difficultIds, ['hard']);
});

test('A small collection falls back to written grading and a retry uses only current mistakes', () => {
  const data = collection([word('one'), word('two')]);
  const options = { size: 20, format: 'choice', listening: true };
  const plan = planQuickPractice(data, options);
  assert.equal(plan.format, 'written');
  assert.deepEqual(plan.writtenIds, ['one', 'two']);
  assert.equal(plan.audioSkipped, true);

  const retry = planQuickPractice(data, options, [
    { id: 'one', correct: false },
    { id: 'two', correct: true },
    { id: 'deleted', correct: false },
  ]);
  assert.deepEqual(retry.writtenIds, ['one']);
  assert.equal(retry.audioSkipped, false);
});

test('Ambiguous audio stays on screen and preserves the meaning when supplied', () => {
  const words = [
    { ...word('bank', 'bank', 'financial institution'), meaning: 'A business that holds money' },
    word('river', ' BANK ', 'river edge'),
    ...['a', 'b', 'c'].map((id) => word(id)),
  ];
  const plan = planQuickPractice(collection(words), { size: 5, format: 'choice', listening: true });
  assert.equal(plan.listeningIds.has('bank'), false);
  assert.equal(plan.listeningIds.has('river'), false);
  assert.equal(
    plan.questions.find(({ wordId }) => wordId === 'bank').clarification,
    'A business that holds money',
  );
  assert.equal(plan.listeningIds.size, 3);
});
