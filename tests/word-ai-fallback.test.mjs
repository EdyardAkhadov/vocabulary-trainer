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
const card = JSON.stringify({ learningText: 'hola', translation: 'hello', meaning: 'a greeting', example: 'Hola!', exampleTranslation: 'Hello!', partOfSpeech: 'interjection', confidence: 'high', senses: [], availableParts: [] });

async function simulate(outcomes, { user = 'tester', allowed = true, cache, body = {}, credentials = true, cardText = card } = {}) {
  const calls = [], logs = [], budgets = [];
  let handler, quotaCalls = 0;
  const env = { GROQ_TEST_USER_ID: 'tester', GEMINI_API_KEY: 'google', GROQ_API_KEY: 'groq',
    SUPABASE_URL: 'test', SUPABASE_ANON_KEY: 'test' };
  if (cache) env.SUPABASE_SERVICE_ROLE_KEY = 'service';
  if (!credentials) { delete env.GEMINI_API_KEY; delete env.GROQ_API_KEY; }
  const modules = { './card-schema.ts': schema, './explicit-part.ts': grammar, './learning-form.ts': form,
    'https://esm.sh/@supabase/supabase-js@2': { createClient: (_url, key, options) => key === 'service' ? {
      from: table => {
        assert.equal(table, 'word_enrichment_cache');
        assert.equal(options.global, undefined);
        return {
          select: () => ({ eq: (_field, hash) => ({ maybeSingle: async () => ({ data: cache.get(hash) }) }) }),
          upsert: async (row, settings) => {
            assert.equal(settings.ignoreDuplicates, true);
            if (!cache.has(row.cache_key)) cache.set(row.cache_key, row);
            return {};
          },
        };
      },
    } : ({
      auth: { getUser: async () => ({ data: { user: { id: user } } }) },
      rpc: async () => { quotaCalls++; return { data: { allowed, remaining: 1 } }; },
    }) } };
  const fetchProvider = async (url, opts) => {
    const groq = url.includes('api.groq.com');
    calls.push(groq ? 'groq' : 'gemini');
    assert.equal(opts.headers.get('Authorization'), groq ? 'Bearer groq' : null);
    const outcome = outcomes[calls.length - 1];
    if (outcome === 'transport') throw new TypeError('fetch failed');
    if (outcome === 'empty') return Response.json({});
    if (outcome === 'timeout') return new Promise((_, reject) => opts.signal.addEventListener('abort', () => reject(opts.signal.reason)));
    if (outcome !== 200) return new Response(null, { status: outcome });
    return Response.json(groq ? { choices: [{ message: { content: cardText } }] }
      : { candidates: [{ content: { parts: [{ text: cardText }] } }] });
  };
  new Function('require', 'exports', 'Deno', 'fetch', 'console', 'AbortSignal', compiled)(
    name => modules[name], {}, { serve: fn => { handler = fn; }, env: { get: key => env[key] } },
    fetchProvider, { warn: s => logs.push(JSON.parse(s)), info: s => logs.push(JSON.parse(s)) },
    { timeout: ms => { budgets.push(ms); const c = new AbortController(); if (outcomes[budgets.length - 1] === 'timeout') queueMicrotask(() => c.abort()); return c.signal; } },
  );
  const response = await handler(new Request('https://test', { method: 'POST', headers: { Authorization: 'test' },
    body: JSON.stringify({ sourceText: 'hola', sourceLanguage: 'Spanish', targetLanguage: 'English', ...body }) }));
  if (!cache) assert.equal(quotaCalls, 1);
  return { calls, logs, budgets, quotaCalls, status: response.status, body: await response.json() };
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
for (const transient of ['empty', 'transport']) {
  test('One user request recovers from ' + transient, async () => {
    const run = await simulate([transient, 200], { user: 'other' });
    assert.equal(run.status, 200);
    assert.deepEqual(run.calls, ['gemini', 'gemini']);
    assert.equal(run.quotaCalls, 1);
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

test('Another account gets the stored card before quota and provider configuration', async () => {
  const cache = new Map();
  const first = await simulate([200], { cache });
  assert.equal(first.body.source, 'ai');
  assert.equal(cache.size, 1);
  const hit = await simulate([], { cache, user: 'other', allowed: false, credentials: false, body: {sourceText:' hola '} });
  assert.deepEqual(hit.body.suggestion, first.body.suggestion);
  assert.equal(hit.body.source, 'cache');
  assert.equal(hit.quotaCalls, 0);
  assert.deepEqual(hit.calls, []);
});

test('Keys separate languages, case, accents, grammatical choices and meanings', async () => {
  const cache = new Map();
  await simulate([200], {cache});
  for (const body of [{sourceLanguage:'Italian'}, {targetLanguage:'Irish'}, {sourceText:'Hola'},
    {sourceText:'holá'}, {pronunciationLocale:'en-US'}, {preferredPartOfSpeech:'interjection'},
    {preferredPartOfSpeech:'interjection', preferredSense:'informal greeting'}]) {
    const miss = await simulate([], {cache, body, allowed:false});
    assert.equal(miss.status, 429);
    assert.equal(miss.quotaCalls, 1);
  }
});

test('Private context and regeneration bypass reads and writes; errors and weak cards do not seed the cache', async () => {
  const cache = new Map();
  await simulate([200], {cache});
  for (const body of [{contextText:'private example'}, {regenerate:true}]) {
    const fresh = await simulate([200], {cache, body, cardText:card.replace('a greeting','a new example')});
    assert.equal(fresh.body.suggestion.meaning, 'a new example');
    assert.equal(fresh.quotaCalls, 1);
    assert.equal(cache.size, 1);
  }
  assert.equal((await simulate([], {cache})).body.suggestion.meaning, 'a greeting');
  cache.clear();
  await simulate([200], {cache,cardText:'bad JSON'});
  await simulate([200], {cache,cardText:card.replace('"high"', '"low"')});
  assert.equal(cache.size,0);
});

test('A cache outage leaves quota and provider fallback working', async () => {
  const cache = {
    get() { throw new Error('read unavailable'); },
    has() { throw new Error('write unavailable'); },
  };
  const run = await simulate([503, 200], { cache });
  assert.equal(run.status, 200);
  assert.equal(run.quotaCalls, 1);
  assert.deepEqual(run.calls, ['groq', 'gemini']);
  assert.ok(run.logs.some(log => log.event === 'word_ai_cache_read_error'));
  assert.ok(run.logs.some(log => log.event === 'word_ai_cache_write_error'));
});

test('Inherited keeps its form through part selection and a cache hit', async () => {
  const cache = new Map();
  const body = { sourceText: 'inherited', sourceLanguage: 'English', targetLanguage: 'Russian' };
  const draft = { ...JSON.parse(card), inputInLearningLanguage: true, baseForm: 'inherited',
    partOfSpeech: 'adjective', translation: 'наследственный', availableParts: ['adjective', 'verb'] };
  const first = await simulate([200], { body, cache, cardText: JSON.stringify(draft) });
  assert.deepEqual(first.body.suggestion.availableParts, ['adjective', 'verb']);
  const selected = { ...body, preferredPartOfSpeech: 'adjective' };
  const result = await simulate([200], { body: selected, cache, cardText: JSON.stringify(draft) });
  assert.equal(result.body.suggestion.learningText, 'inherited');
  assert.equal(result.body.suggestion.translation, draft.translation);
  assert.deepEqual(result.body.suggestion.availableParts, []);
  const hit = await simulate([], { body: selected, cache });
  assert.equal(hit.body.source, 'cache');
  const verb = await simulate([200], { body: { ...body, preferredPartOfSpeech: 'verb' },
    cardText: JSON.stringify({ ...draft, partOfSpeech: 'verb', verbForm: 'inflected', translation: 'унаследовал' }) });
  assert.equal(verb.body.suggestion.learningText, 'inherited');
  cache.clear();
  const wrong = await simulate([200, 200], { body, cache, cardText: JSON.stringify({ ...draft, baseForm: 'inherit' }) });
  assert.equal(wrong.status, 502);
  assert.equal(wrong.body.code, 'invalid_card');
  assert.equal(cache.size, 0);
});

test('Reference-language input can translate to a different English headword', async () => {
  const result = await simulate([200], {
    body: { sourceText: 'наследственный', sourceLanguage: 'English', targetLanguage: 'Russian' },
    cardText: JSON.stringify({ ...JSON.parse(card), inputInLearningLanguage: false,
      partOfSpeech: 'adjective', baseForm: 'hereditary', translation: 'наследственный' }),
  });
  assert.equal(result.body.suggestion.learningText, 'hereditary');
  assert.equal(result.calls.length, 1);
});
