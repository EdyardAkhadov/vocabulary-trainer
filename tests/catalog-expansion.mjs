// Integration checks on the disposable database created by catalog-db.mjs.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

export async function runCatalogExpansion({ db, login, user, pair, otherPair }) {
  await db.exec('reset role');
  const oldEntries = (await db.query('select * from catalog_entries order by id')).rows;
  const oldTranslations = (
    await db.query('select * from catalog_translations order by entry_id,language_code')
  ).rows;
  const oldWords = (await db.query('select * from word_entries order by id')).rows;
  const migration = readFileSync(
    new URL('../supabase/migrations/20261008_catalog_a1_expansion.sql', import.meta.url),
    'utf8',
  );
  await db.exec(migration);
  await db.exec(migration);
  assert.equal((await db.query('select count(*)::int n from catalog_entries')).rows[0].n, 300);
  assert.equal(
    (await db.query('select count(*)::int n from catalog_translations')).rows[0].n,
    4500,
  );
  assert.equal((await db.query('select count(*)::int n from catalog_packs')).rows[0].n, 15);
  assert.deepEqual((await db.query('select * from word_entries order by id')).rows, oldWords);
  const oldIds = oldEntries.map((e) => e.id);
  assert.deepEqual(
    (await db.query('select * from catalog_entries where id=any($1::uuid[]) order by id', [oldIds]))
      .rows,
    oldEntries,
  );
  assert.deepEqual(
    (
      await db.query(
        'select * from catalog_translations where entry_id=any($1::uuid[]) order by entry_id,language_code',
        [oldIds],
      )
    ).rows,
    oldTranslations,
  );
  const entries = readFileSync(
    new URL('../supabase/catalog/a1-expansion/entries.txt', import.meta.url),
    'utf8',
  )
    .trim()
    .split('\n')
    .map((l) => l.split('|'));
  const categories = [...new Set(entries.map((r) => r[0]))];
  const languages = [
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
  await login(user);
  const rpc = async (q, args = []) => (await db.query(q, args)).rows[0].result;
  const before = await rpc('select get_rewards() result');
  const previewByPack = new Map();
  for (const lang of languages) {
    const packs = await rpc('select list_catalog_packs($1) result', [lang]);
    assert.equal(packs.length, 15, lang);
    const translations = new Map(
      readFileSync(
        new URL('../supabase/catalog/a1-expansion/' + lang + '.txt', import.meta.url),
        'utf8',
      )
        .trim()
        .split('\n')
        .map((l) => {
          const [key, ...words] = l.split('|');
          return [key, words.map((w) => w.normalize('NFC'))];
        }),
    );
    for (const pack of packs) {
      const words = await rpc('select get_catalog_pack($1,$2) result', [pack.id, lang]);
      assert.equal(words.length, 20, lang + ':' + pack.slug);
      if (!categories.includes(pack.title_key)) continue;
      const source = entries.filter((e) => e[0] === pack.title_key);
      words.forEach((w, i) => {
        assert.equal(w.source_text, source[i][1]);
        assert.equal(w.part_of_speech, source[i][2]);
        assert.equal(w.transcription, source[i][3]);
        assert.equal(w.meaning, source[i][4]);
        assert.equal(w.example_text, source[i][5]);
        assert.equal(w.target_text, translations.get(pack.title_key)[i]);
        assert.equal(w.example_translation, ''); // Explicitly not provided for the new material.
        assert.equal(w.pronunciation_locale, 'en-GB');
      });
      if (lang === 'uk') previewByPack.set(pack.id, { pack, words });
    }
  }
  for (const [id, { pack, words }] of previewByPack) {
    const request = crypto.randomUUID();
    const input = [id, pair, null, 'Expansion ' + pack.title_key, 'uk', request];
    const saved = await rpc('select import_catalog_pack($1,$2,$3,$4,$5,$6) result', input);
    assert.equal(saved.added, 20);
    assert.deepEqual(
      await rpc('select import_catalog_pack($1,$2,$3,$4,$5,$6) result', input),
      saved,
    );
    const repeated = await rpc('select import_catalog_pack($1,$2,$3,$4,$5,$6) result', [
      id,
      pair,
      saved.topic_id,
      'ignored',
      'uk',
      crypto.randomUUID(),
    ]);
    assert.equal(repeated.added, 0);
    assert.equal(repeated.skipped, 20);
    const copies = (
      await db.query('select * from word_entries where topic_id=$1', [saved.topic_id])
    ).rows;
    assert.equal(copies.length, 20);
    assert.ok(
      words.every((w) =>
        copies.some(
          (c) =>
            c.source_text === w.source_text &&
            c.target_text === w.target_text &&
            c.example_text === w.example_text,
        ),
      ),
    );
  }
  const search = async (q, p = pair) => rpc('select search_catalog_words($1,$2) result', [p, q]);
  assert.equal((await search('a bank')).words[0].source_text, 'a bank');
  assert.equal((await search('to bank')).words.length, 0); // No verb sense supplied in this starter expansion.
  assert.equal((await search('to clean')).words[0].part_of_speech, 'verb');
  assert.ok((await search('clean')).words.some((w) => w.part_of_speech === 'adjective'));
  assert.equal((await search('сонце')).words[0].source_text, 'the sun');
  assert.equal((await search('sun')).words[0].source_text, 'the sun');
  assert.equal((await search('an hour')).words[0].source_text, 'an hour');
  assert.ok((await search('a')).words.length <= 12);
  await assert.rejects(() => search('a bank', otherPair), /Pair not found/);
  assert.equal((await rpc('select get_rewards() result')).balance, before.balance);
  assert.deepEqual((await rpc('select get_rewards() result')).leaders, before.leaders);
  // Reapplying the seed must preserve a curator's correction and every private copy.
  await db.exec('reset role');
  const bank = (await db.query("select id from catalog_entries where source_text='a bank'")).rows[0]
    .id;
  await db.query(
    "update catalog_translations set target_text='банк (редакція)' where entry_id=$1 and language_code='uk'",
    [bank],
  );
  await db.exec(migration);
  await login(user);
  assert.equal((await search('a bank')).words[0].target_text, 'банк (редакція)');
  console.log(
    'PASS: expansion 300/4500/15; 225 pack previews; all new pack imports; retry/duplicates; literal POS lookup; prior data and curator edits preserved; no rewards.',
  );
}
