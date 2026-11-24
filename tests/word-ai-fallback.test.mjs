import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import ts from 'typescript';
import * as schema from '../supabase/functions/enrich-word/card-schema.ts';
import * as grammar from '../supabase/functions/enrich-word/explicit-part.ts';
import * as form from '../supabase/functions/enrich-word/learning-form.ts';

const source = readFileSync(new URL('../supabase/functions/enrich-word/index.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: {
  module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
} }).outputText;
const card = JSON.stringify({ learningText: 'hola', translation: 'hello', senses: [], availableParts: [] });

async function simulate(outcomes, { user = 'tester', allowed = true } = {}) {
  const calls = [], logs = [], budgets = [];
  let handler, quotaCalls = 0;
  const env = { GROQ_TEST_USER_ID: 'tester', GEMINI_API_KEY: 'google', GROQ_API_KEY: 'groq',
    SUPABASE_URL: 'test', SUPABASE_ANON_KEY: 'test' };
  const modules = { './card-schema.ts': schema, './explicit-part.ts': grammar, './learning-form.ts': form,
    'https://esm.sh/@supabase/supabase-js@2': { createClient: () => ({
      auth: { getUser: async () => ({ data: { user: { id: user } } }) },
      rpc: async () => { quotaCalls++; return { data: { allowed, remaining: 1 } }; },
    }) } };
  const fetchProvider = async (url, opts) => {
    const groq = url.includes('api.groq.com');
    calls.push(groq ? 'groq' : 'gemini');
    assert.equal(opts.headers.get('Authorization'), groq ? 'Bearer groq' : null);
    const outcome = outcomes[calls.length - 1];
    if (outcome === 'timeout') return new Promise((_, reject) => opts.signal.addEventListener('abort', () => reject(opts.signal.reason)));
    if (outcome !== 200) return new Response(null, { status: outcome });
    return Response.json(groq ? { choices: [{ message: { content: card } }] }
      : { candidates: [{ content: { parts: [{ text: card }] } }] });
  };
  new Function('require', 'exports', 'Deno', 'fetch', 'console', 'AbortSignal', compiled)(
    name => modules[name], {}, { serve: fn => { handler = fn; }, env: { get: key => env[key] } },
    fetchProvider, { warn: s => logs.push(JSON.parse(s)), info: s => logs.push(JSON.parse(s)) },
    { timeout: ms => { budgets.push(ms); const c = new AbortController(); if (outcomes[budgets.length - 1] === 'timeout') queueMicrotask(() => c.abort()); return c.signal; } },
  );
  const response = await handler(new Request('https://test', { method: 'POST', headers: { Authorization: 'test' },
    body: JSON.stringify({ sourceText: 'hola', sourceLanguage: 'Spanish', targetLanguage: 'English' }) }));
  assert.equal(quotaCalls, 1);
  return { calls, logs, budgets, status: response.status, body: await response.json() };
}

for (const reason of [429, 503, 'timeout']) {
  test('Groq fallback after ' + reason, async () => {
    const run = await simulate([reason, 200]);
    assert.deepEqual(run.calls, ['groq', 'gemini']);
    assert.equal(run.status, 200);
    assert.equal(run.body.suggestion.translation, 'hello');
    assert.equal(run.logs[0].event, 'word_ai_fallback');
    assert.equal(run.logs.at(-1).provider, 'gemini');
    assert.equal(run.logs.at(-1).attempts, 2);
    assert.equal(run.budgets[0], 10000);
    assert.ok(run.budgets[1] <= 22000);
  });
}
test('Both providers unavailable makes at most two calls', async () => {
  const run = await simulate([503, 429]);
  assert.equal(run.status, 502);
  assert.deepEqual(run.calls, ['groq', 'gemini']);
});
test('Normal routing, invalid requests and local quota avoid extra model calls', async () => {
  assert.deepEqual((await simulate([200])).calls, ['groq']);
  assert.deepEqual((await simulate([200], { user: 'other' })).calls, ['gemini']);
  assert.deepEqual((await simulate([400])).calls, ['groq']);
  assert.deepEqual((await simulate([], { allowed: false })).calls, []);
});
