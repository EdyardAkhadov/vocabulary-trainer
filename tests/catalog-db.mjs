import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.REWARDS_PGLITE_PATH || '@electric-sql/pglite');
const db = new PGlite();
const sql = (name) =>
  readFileSync(new URL('../supabase/migrations/' + name, import.meta.url), 'utf8');
await db.exec(`create role anon;create role authenticated;create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
grant usage on schema auth to authenticated,anon;
create table languages(id uuid primary key,code text);
create table language_pairs(id uuid primary key,user_id uuid,source_language_id uuid,target_language_id uuid,name text);
create table topics(id uuid primary key default gen_random_uuid(),language_pair_id uuid,name text);
create table word_entries(id uuid primary key default gen_random_uuid(),topic_id uuid references topics(id) on delete cascade,source_text text not null,target_text text not null,meaning text,context_text text,encounter_source text,part_of_speech text,transcription text,pronunciation_locale text,example_text text,example_translation text,language_details jsonb default '[]');
create table study_progress(user_id uuid,word_entry_id uuid,times_wrong integer);
create table zoo_catalog(id text primary key,art text);create table zoo_pets(id uuid primary key,user_id uuid,species text,name text);
alter table word_entries enable row level security;
create policy own_words on word_entries to authenticated using(exists(select 1 from topics t join language_pairs p on p.id=t.language_pair_id where t.id=topic_id and p.user_id=auth.uid())) with check(exists(select 1 from topics t join language_pairs p on p.id=t.language_pair_id where t.id=topic_id and p.user_id=auth.uid()));
grant select on topics,language_pairs to authenticated;grant select,insert,update,delete on word_entries to authenticated;`);
for (const migration of [
  '20260912_rewards.sql',
  '20260922_pet_avatar_missions.sql',
  '20260923_achievements.sql',
  '20260924_achievement_stages.sql',
  '20260926_difficult_words.sql',
  '20260927_written_tests.sql',
  '20260930_mixed_sessions.sql',
])
  await db.exec(sql(migration));
await db.exec(sql('20261002_catalog.sql'));
await db.exec(sql('20261002_catalog.sql'));
await db.exec(sql('20261003_catalog_seed.sql'));
await db.exec(sql('20261003_catalog_seed.sql'));
await db.exec(sql('20261004_catalog_lookup.sql'));
await db.exec(sql('20261004_catalog_lookup.sql'));
if (process.env.CATALOG_OPTIMIZED === '1')
  await db.exec(sql('20261007_catalog_search_performance.sql'));
const u = crypto.randomUUID(),
  v = crypto.randomUUID(),
  en = crypto.randomUUID(),
  uk = crypto.randomUUID(),
  ru = crypto.randomUUID(),
  pair = crypto.randomUUID(),
  other = crypto.randomUUID(),
  rpair = crypto.randomUUID();
await db.query('insert into auth.users values($1),($2)', [u, v]);
await db.query("insert into languages values($1,'en'),($2,'uk'),($3,'ru')", [en, uk, ru]);
await db.query(
  "insert into language_pairs values($1,$2,$3,$4,'English'),($5,$6,$3,$4,'Other'),($7,$2,$3,$8,'Russian translation')",
  [pair, u, en, uk, other, v, rpair, ru],
);
const login = async (id) => {
  await db.exec('reset role');
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [id]);
  await db.exec('set role authenticated');
};
const rpc = async (query, args = []) => (await db.query(query, args)).rows[0].result;
const packs = (target) => rpc('select list_catalog_packs($1) result', [target]);
const get = () => rpc('select get_rewards() result');
const imp = (
  pack,
  topic = null,
  name = 'Starter',
  request = crypto.randomUUID(),
  p = pair,
  target = 'uk',
) =>
  rpc('select import_catalog_pack($1,$2,$3,$4,$5,$6) result', [
    pack,
    p,
    topic,
    name,
    target,
    request,
  ]);
const admin = async (fn) => {
  await db.exec('reset role');
  const value = await fn();
  await login(u);
  return value;
};
await login(u);
await db.query("select set_reward_profile('Learner',true)");
const list = await packs('uk');
assert.equal(list.length, 3);
assert.ok(list.every((p) => p.word_count === 20));
assert.equal((await packs('ru')).length, 3);
assert.equal((await packs('es')).length, 0);
const pack = list[0].id,
  second = list[1].id;
assert.equal((await rpc('select get_catalog_pack($1,$2) result', [pack, 'uk'])).length, 20);
const request = crypto.randomUUID();
const result = await imp(pack, null, 'Starter', request);
assert.equal(result.added, 20);
assert.equal(result.skipped, 0);
assert.deepEqual(await imp(pack, null, 'Starter', request), result);
await assert.rejects(() => imp(pack, null, 'Other name', request), /Request id reused/);
assert.equal((await get()).balance, 0);
assert.equal((await get()).leaders[0].words, 0);
assert.ok((await rpc('select get_daily_missions() result')).quests.every((q) => q.count === 0));
assert.ok(
  (await rpc('select get_achievements() result'))
    .filter((a) => a.kind === 'words' || a.kind === 'tests')
    .every((a) => a.count === 0),
);
await assert.rejects(
  () => db.query("select claim_daily_mission('words',(now() at time zone 'UTC')::date)"),
  /incomplete/,
);
const entries = (
  await db.query(
    'select id,source_text,target_text from word_entries where topic_id=$1 order by id',
    [result.topic_id],
  )
).rows;
assert.equal(entries.length, 20);
await db.query(
  "update word_entries set source_text='My edited card',meaning='My note' where id=$1",
  [entries[0].id],
);
const again = await imp(pack, result.topic_id);
assert.equal(again.added, 0);
assert.equal(again.skipped, 20);
assert.equal(
  (await db.query('select source_text from word_entries where id=$1', [entries[0].id])).rows[0]
    .source_text,
  'My edited card',
);
for (const query of [
  'delete from catalog_word_origins',
  'update catalog_entries set published=true',
  'delete from catalog_import_requests',
])
  await assert.rejects(() => db.query(query), /permission denied/);
await assert.rejects(() => imp(pack, null, 'Hack', undefined, other), /Pair not found/);
await assert.rejects(
  () => imp(pack, null, 'Wrong language', undefined, pair, 'ru'),
  /Language mismatch/,
);
await assert.rejects(() => imp(pack, crypto.randomUUID()), /Topic not found/);
assert.equal((await imp(pack, null, 'Russian', undefined, rpair, 'ru')).added, 20);
// Unsupported/unpublished content is not offered or imported; failure is atomic.
await admin(() => db.query('update catalog_packs set published=false where id=$1', [second]));
assert.equal((await packs('uk')).length, 2);
await assert.rejects(() => imp(second), /unavailable/);
await admin(() => db.query('update catalog_packs set published=true where id=$1', [second]));
const before = (await db.query('select count(*) n from topics')).rows[0].n;
await admin(() =>
  db.query(
    'update catalog_entries set published=false where id=(select entry_id from catalog_pack_entries where pack_id=$1 limit 1)',
    [second],
  ),
);
await assert.rejects(() => imp(second), /incomplete/);
assert.equal((await packs('uk')).length, 2);
assert.equal((await db.query('select count(*) n from topics')).rows[0].n, before);
await admin(() => db.query('update catalog_entries set published=true'));
// Force a failure part-way through a pack: neither a topic nor partial words survive.
await admin(() =>
  db.exec(`create function fail_catalog_import() returns trigger language plpgsql as $$begin if new.source_text='bread' then raise exception 'Injected import failure'; end if; return new; end$$;
create trigger fail_catalog before insert on word_entries for each row execute function fail_catalog_import();`),
);
const beforeFailure = await admin(() =>
  db.query(
    'select (select count(*) from topics) topics,(select count(*) from word_entries) words,(select count(*) from catalog_word_origins) origins',
  ),
);
await assert.rejects(() => imp(second), /Injected import failure/);
const afterFailure = await admin(() =>
  db.query(
    'select (select count(*) from topics) topics,(select count(*) from word_entries) words,(select count(*) from catalog_word_origins) origins',
  ),
);
assert.deepEqual(afterFailure.rows, beforeFailure.rows);
await admin(() =>
  db.exec('drop trigger fail_catalog on word_entries;drop function fail_catalog_import();'),
);
// All answer formats still check imported cards, without reward events.
async function run(ids, format = 'choice', written = []) {
  const q =
    format === 'written'
      ? "select start_reward_written_test($1,'source-to-target') result"
      : format === 'mixed'
        ? "select start_reward_mixed_test($1,'source-to-target',$2) result"
        : "select start_reward_test($1,'source-to-target') result";
  const session = await rpc(q, format === 'mixed' ? [ids, written] : [ids]);
  let earned = 0;
  for (const id of ids) {
    const answer = (await db.query('select target_text from word_entries where id=$1', [id]))
      .rows[0].target_text;
    const r = await rpc('select answer_reward_test($1,$2,$3) result', [session, id, answer]);
    assert.equal(r.correct, true);
    earned += r.earned;
  }
  assert.equal(
    (await rpc('select answer_reward_test($1,$2,$3) result', [session, ids[0], 'wrong'])).earned,
    0,
  );
  return earned;
}
const imported = entries.slice(0, 4).map((w) => w.id);
for (const mode of ['choice', 'written', 'mixed'])
  assert.equal(await run(imported, mode, [imported[0]]), 0);
assert.equal((await get()).balance, 0);
assert.ok((await rpc('select get_daily_missions() result')).quests.every((q) => q.count === 0));
const manual = [];
for (let i = 0; i < 4; i++) {
  const id = crypto.randomUUID();
  manual.push(id);
  await db.query(
    'insert into word_entries(id,topic_id,source_text,target_text) values($1,$2,$3,$4)',
    [id, result.topic_id, 'manual' + i, 'answer' + i],
  );
}
assert.equal((await get()).balance, 4);
assert.equal(await run([...manual.slice(0, 3), ...imported]), 0);
assert.equal(await run([...manual, ...imported], 'mixed', [manual[0], imported[0]]), 5);
assert.equal(await run(manual, 'written'), 0); // imported fillers cannot change the rewarded set
assert.equal((await get()).balance, 9);
assert.equal((await get()).leaders[0].words, 4);
assert.equal(
  (await rpc('select get_daily_missions() result')).quests.find((q) => q.id === 'test').count,
  1,
);
// Moving an imported card and deleting its original topic does not erase provenance.
const dest = await imp(second);
await db.query('update word_entries set topic_id=$1 where id=any($2)', [dest.topic_id, imported]);
await admin(() => db.query('delete from topics where id=$1', [result.topic_id]));
assert.equal(await run(imported), 0);
await login(v);
await assert.rejects(() => imp(pack, dest.topic_id, 'Hack', undefined, other), /Topic not found/);
await assert.rejects(() => run(imported), /Invalid words/);
await db.exec('reset role;set role anon');
await assert.rejects(() => packs('uk'), /permission denied/);
await assert.rejects(() => imp(pack), /permission denied/);
await db.exec('reset role');
assert.equal((await db.query('select count(*) n from catalog_entries')).rows[0].n, 60);
assert.equal((await db.query('select count(*) n from catalog_translations')).rows[0].n, 120);
assert.equal(
  (
    await db.query(
      'select count(*) n from catalog_word_origins o left join word_entries w on w.id=o.word_id where w.id is null',
    )
  ).rows[0].n,
  0,
);
// Individual lookup and edited imports share the same protected origin as bulk imports.
await login(u);
const lookup = (query, p = pair) => rpc('select search_catalog_words($1,$2) result', [p, query]);
const apple = (await lookup('  AN   APPLE  ')).words[0];
assert.equal(apple.source_text, 'an apple');
assert.equal((await lookup('apple')).words[0].id, apple.id);
assert.equal((await lookup('яблуко')).words[0].id, apple.id);
assert.equal((await lookup('яблоко', rpair)).words[0].id, apple.id);
assert.equal((await lookup('to apple')).words.length, 0);
assert.equal((await lookup('a learn')).words.length, 0);
assert.equal((await lookup('to learn')).words[0].part_of_speech, 'verb');
assert.equal((await lookup('%')).words.length, 0);
assert.equal((await lookup('not-in-catalog')).supported, true);
assert.ok((await lookup('a')).words.length <= 12);
await assert.rejects(() => lookup('apple', other), /Pair not found/);
await assert.rejects(() => lookup('x'.repeat(121)), /Invalid query/);
const french = crypto.randomUUID(),
  frenchPair = crypto.randomUUID();
await admin(async () => {
  await db.query("insert into languages values($1,'fr')", [french]);
  await db.query("insert into language_pairs values($1,$2,$3,$4,'French')", [
    frenchPair,
    u,
    en,
    french,
  ]);
});
assert.deepEqual(await lookup('apple', frenchPair), { supported: false, words: [] });
const lookupTopic = crypto.randomUUID(),
  foreignTopic = crypto.randomUUID(),
  frenchTopic = crypto.randomUUID();
await admin(() =>
  db.query("insert into topics values($1,$2,'Single imports'),($3,$4,'Foreign'),($5,$6,'French')", [
    lookupTopic,
    pair,
    foreignTopic,
    other,
    frenchTopic,
    frenchPair,
  ]),
);
const input = {
  source_text: 'an apple',
  target_text: 'яблуко (моє уточнення)',
  meaning: 'Edited definition',
  part_of_speech: 'noun',
  transcription: apple.transcription,
  pronunciation_locale: 'en-GB',
  example_text: apple.example_text,
  example_translation: apple.example_translation,
  encounter_source: 'My book',
  language_details: [],
};
const single = (topic = lookupTopic, fields = input, req = crypto.randomUUID()) =>
  rpc('select create_catalog_word($1,$2,$3,$4) result', [topic, apple.id, fields, req]);
const rewardsBefore = await get();
const singleRequest = crypto.randomUUID();
const importedSingle = await single(lookupTopic, input, singleRequest);
assert.equal(importedSingle.target_text, input.target_text);
assert.equal(importedSingle.encounter_source, 'My book');
assert.deepEqual(await single(lookupTopic, input, singleRequest), importedSingle);
assert.notEqual((await single()).id, importedSingle.id);
await assert.rejects(
  () => single(lookupTopic, { ...input, meaning: 'Changed request' }, singleRequest),
  /Request id reused/,
);
await assert.rejects(() => single(foreignTopic), /Topic not found/);
await assert.rejects(() => single(frenchTopic), /Entry unavailable/);
await assert.rejects(
  () => single(lookupTopic, { ...input, source_text: '' }),
  /Both words required/,
);
await assert.rejects(() => single(lookupTopic, { ...input, user_id: u }), /Invalid field/);
await assert.rejects(
  () => single(lookupTopic, { ...input, language_details: [{ label: 4, value: 'x' }] }),
  /Invalid language details/,
);
assert.equal((await get()).balance, rewardsBefore.balance);
assert.deepEqual((await get()).leaders, rewardsBefore.leaders);
const marker = await admin(() =>
  db.query('select entry_id from catalog_word_origins where word_id=$1', [importedSingle.id]),
);
assert.equal(marker.rows[0].entry_id, apple.id);
await db.query("update word_entries set source_text='my apple' where id=$1", [importedSingle.id]);
assert.equal(
  (await db.query('select source_text from word_entries where id=$1', [importedSingle.id])).rows[0]
    .source_text,
  'my apple',
);
await admin(() => db.query('update catalog_entries set published=false where id=$1', [apple.id]));
assert.equal((await lookup('apple')).words.length, 0);
await assert.rejects(() => single(), /Entry unavailable/);
await admin(() => db.query('update catalog_entries set published=true where id=$1', [apple.id]));
await db.exec('reset role;set role anon');
await assert.rejects(() => lookup('apple'), /permission denied/);
await assert.rejects(() => single(), /permission denied/);
// Upgrade an existing two-language database without touching personal cards.
await db.exec('reset role');
for (let replay = 0; replay < 2; replay++) {
  await db.exec(sql('20261005_catalog_languages.sql'));
  await db.exec(sql('20261006_catalog_translations.sql'));
}
if (process.env.CATALOG_OPTIMIZED === '1')
  await db.exec(sql('20261007_catalog_search_performance.sql'));
await login(u);
const languageCodes = [
  'ar',
  'de',
  'es',
  'fr',
  'ga',
  'hi',
  'it',
  'ja',
  'ko',
  'pl',
  'pt',
  'ru',
  'tr',
  'uk',
  'zh',
];
const translationLanguages = () => rpc('select list_catalog_translation_languages() result');
assert.deepEqual(await translationLanguages(), languageCodes);
assert.equal(
  (await admin(() => db.query('select count(*)::int n from catalog_translations'))).rows[0].n,
  900,
);
const beforeTranslations = await get();
for (const code of languageCodes) {
  const availablePacks = await packs(code);
  assert.equal(availablePacks.length, 3, code);
  for (const p of availablePacks) {
    const words = await rpc('select get_catalog_pack($1,$2) result', [p.id, code]);
    assert.equal(words.length, 20);
    assert.ok(
      words.every(
        (w) => w.target_text && w.example_translation && w.example_translation !== w.example_text,
      ),
    );
  }
  if (code === 'ru' || code === 'uk') continue;
  let translatedPair = frenchPair;
  if (code !== 'fr') {
    const langId = crypto.randomUUID();
    translatedPair = crypto.randomUUID();
    await admin(async () => {
      await db.query('insert into languages values($1,$2)', [langId, code]);
      await db.query("insert into language_pairs values($1,$2,$3,$4,'Translations')", [
        translatedPair,
        u,
        en,
        langId,
      ]);
    });
  }
  const found = await lookup('apple', translatedPair);
  assert.equal(found.supported, true);
  assert.equal(found.words[0].source_text, 'an apple');
  assert.ok(
    (await lookup(found.words[0].target_text, translatedPair)).words.some((w) => w.id === apple.id),
  );
  const requestId = crypto.randomUUID();
  const imported = await imp(availablePacks[0].id, null, code, requestId, translatedPair, code);
  assert.equal(imported.added, 20);
  assert.deepEqual(
    await imp(availablePacks[0].id, null, code, requestId, translatedPair, code),
    imported,
  );
  const preview = await rpc('select get_catalog_pack($1,$2) result', [availablePacks[0].id, code]);
  const personal = (
    await db.query(
      'select source_text,target_text,example_translation from word_entries where topic_id=$1',
      [imported.topic_id],
    )
  ).rows;
  assert.ok(
    preview.every((w) =>
      personal.some(
        (p) =>
          p.source_text === w.source_text &&
          p.target_text === w.target_text &&
          p.example_translation === w.example_translation,
      ),
    ),
  );
}
const frApple = (await lookup('pomme', frenchPair)).words[0];
const newSingle = await single(frenchTopic, {
  ...input,
  target_text: frApple.target_text,
  example_translation: frApple.example_translation,
});
assert.equal(newSingle.target_text, 'pomme');
assert.equal((await get()).balance, beforeTranslations.balance);
assert.deepEqual((await get()).leaders, beforeTranslations.leaders);
// Metadata includes future languages automatically, only for complete packs.
await admin(() =>
  db.query(
    `insert into catalog_translations select tr.entry_id,'xx',tr.target_text,tr.meaning,tr.example_translation from catalog_translations tr join catalog_pack_entries m on m.entry_id=tr.entry_id where m.pack_id=$1 and tr.language_code='fr'`,
    [pack],
  ),
);
assert.ok((await translationLanguages()).includes('xx'));
await admin(() =>
  db.exec(
    "delete from catalog_translations where language_code='xx' and entry_id=(select entry_id from catalog_translations where language_code='xx' limit 1)",
  ),
);
assert.ok(!(await translationLanguages()).includes('xx'));
await admin(() => db.exec("delete from catalog_translations where language_code='xx'"));
// Replays preserve corrected shared translations and previously imported cards.
await admin(async () => {
  await db.query(
    "update catalog_translations set target_text='pomme (edited)' where entry_id=$1 and language_code='fr'",
    [apple.id],
  );
  await db.exec(sql('20261006_catalog_translations.sql'));
});
assert.equal((await lookup('apple', frenchPair)).words[0].target_text, 'pomme (edited)');
assert.equal(
  (await db.query('select target_text from word_entries where id=$1', [newSingle.id])).rows[0]
    .target_text,
  'pomme',
);
await db.exec('reset role;set role anon');
await assert.rejects(() => translationLanguages(), /permission denied/);
if (process.env.CATALOG_EXPANSION === '1' || process.env.CATALOG_A2 === '1') {
  const { runCatalogExpansion } = await import('./catalog-expansion.mjs');
  await runCatalogExpansion({ db, login, user: u, pair, otherPair: other });
}
if (process.env.CATALOG_A2 === '1') {
  const { runCatalogA2 } = await import('./catalog-a2.mjs');
  await runCatalogA2({ db, login, user: u, pair, otherPair: other });
}
if (process.env.CATALOG_SCALE === '1') {
  const { runCatalogScale } = await import('./catalog-scale.mjs');
  await runCatalogScale({ db, login, user: u, pair, importPack: (id) => imp(id) });
}
await db.close();
console.log(
  'PASS: migrations/seed replay, import and retry, ownership, language matching, publication, preserved edits, immutable origins, all test formats, mixed reward accounting, missions and leaderboard.',
);
