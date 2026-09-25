// Called only by catalog-db.mjs: all generated records live in its disposable PGlite database.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
export async function runCatalogScale({ db, login, user, pair, importPack }) {
  await db.exec('reset role');
  const starterSizes = (
    await db.query(
      "select relname,pg_total_relation_size(relid)::bigint bytes from pg_stat_user_tables where relname in ('catalog_entries','catalog_translations') order by relname",
    )
  ).rows;
  await db.exec(`
  insert into catalog_entries(id,source_code,lemma,source_text,sense_key,part_of_speech,gloss,example_text,level,source_note,published)
  select md5('audit-word-'||n)::uuid,'en','auditword'||lpad(n::text,5,'0'),'an auditword'||lpad(n::text,5,'0'),'audit','noun','Synthetic benchmark material, not teaching content.','This is synthetic benchmark material for a catalog query.','A1','Local test only',true from generate_series(1,20000) n;
  insert into catalog_translations
  select md5('audit-word-'||n)::uuid,code,'translation'||lpad(n::text,5,'0'),'Synthetic meaning','Synthetic translated example for load testing.'
  from generate_series(1,20000) n cross join unnest(array['ar','de','es','fr','ga','hi','it','ja','ko','pl','pt','ru','tr','uk','zh']) code;
  insert into catalog_packs(id,slug,source_code,level,title_key,published)
  select md5('audit-pack-'||n)::uuid,'audit-'||lpad(n::text,4,'0'),'en','A1','home',true from generate_series(1,1000) n;
  insert into catalog_pack_entries select md5('audit-pack-'||(((n-1)/20)+1))::uuid,md5('audit-word-'||n)::uuid,((n-1)%20)+1 from generate_series(1,20000) n;
  analyze catalog_entries; analyze catalog_translations; analyze catalog_packs; analyze catalog_pack_entries;
  `);
  await login(user);
  const queries = [
    'apple',
    'an apple',
    'to learn',
    'auditword19999',
    'translation19999',
    'absent-word',
    'auditword1',
    '%',
    '_',
    'яблуко',
  ];
  const rpc = async (q, args = []) => (await db.query(q, args)).rows[0].result;
  const snapshots = new Map();
  const report = {
    engine: (await db.query('select version() version')).rows[0].version,
    starter_sizes: starterSizes,
    synthetic_words: 20000,
    synthetic_translations: 300000,
    measurements: [],
  };
  async function measure(label, fn) {
    await fn();
    const times = [];
    let result;
    for (let i = 0; i < 5; i++) {
      const start = performance.now();
      result = await fn();
      times.push(performance.now() - start);
    }
    times.sort((a, b) => a - b);
    report.measurements.push({
      label,
      median_ms: +times[2].toFixed(2),
      max_ms: +times[4].toFixed(2),
      response_bytes: Buffer.byteLength(JSON.stringify(result)),
    });
    return result;
  }
  for (const q of queries)
    snapshots.set(
      q,
      await measure('before search ' + q, () =>
        rpc('select search_catalog_words($1,$2) result', [pair, q]),
      ),
    );
  const languagesBefore = await measure('before languages', () =>
    rpc('select list_catalog_translation_languages() result'),
  );
  const packsBefore = await measure('before packs', () =>
    rpc("select list_catalog_packs('uk') result"),
  );
  const auditPack = (await db.query("select md5('audit-pack-999')::uuid id")).rows[0].id;
  await measure('before preview', () =>
    rpc("select get_catalog_pack($1,'uk') result", [auditPack]),
  );
  const balanceBefore = await rpc('select get_rewards() result');
  const start = performance.now();
  const imported = await importPack(auditPack);
  report.measurements.push({
    label: 'before import 20',
    elapsed_ms: +(performance.now() - start).toFixed(2),
  });
  assert.equal(imported.added, 20);
  const migration = new URL(
    '../supabase/migrations/20261007_catalog_search_performance.sql',
    import.meta.url,
  );
  if (process.env.CATALOG_SCALE_BASELINE !== '1') {
    await db.exec('reset role');
    await db.exec(readFileSync(migration, 'utf8'));
    await db.exec(readFileSync(migration, 'utf8'));
    await db.exec('analyze catalog_entries;analyze catalog_translations');
    await login(user);
    for (const q of queries) {
      const result = await measure('after search ' + q, () =>
        rpc('select search_catalog_words($1,$2) result', [pair, q]),
      );
      assert.deepEqual(result, snapshots.get(q), q);
      assert.ok(result.words.length <= 12);
    }
    assert.deepEqual(
      await measure('after languages', () =>
        rpc('select list_catalog_translation_languages() result'),
      ),
      languagesBefore,
    );
    assert.deepEqual(
      await measure('after packs', () => rpc("select list_catalog_packs('uk') result")),
      packsBefore,
    );
    await measure('after preview', () =>
      rpc("select get_catalog_pack($1,'uk') result", [auditPack]),
    );
    const start = performance.now();
    const imported = await importPack(auditPack);
    report.measurements.push({
      label: 'after import 20',
      elapsed_ms: +(performance.now() - start).toFixed(2),
    });
    assert.equal(imported.added, 20);
    await db.exec('reset role');
    report.prefix_plan = (
      await db.query(
        "explain (analyze,buffers,format json) select id from catalog_entries where published and (source_code||':'||lower(lemma)) ^@ 'en:auditword19999'",
      )
    ).rows;
    await login(user);
  }
  assert.equal((await rpc('select get_rewards() result')).balance, balanceBefore.balance);
  await db.exec('reset role');
  const diagnostics = await db.exec(
    readFileSync(new URL('../supabase/diagnostics/catalog-audit.sql', import.meta.url), 'utf8'),
  );
  assert.ok(diagnostics.some((result) => result.rows?.some((row) => row.catalog_audit)));
  report.sizes = (
    await db.query(
      "select relname,pg_total_relation_size(relid)::bigint bytes from pg_stat_user_tables where relname like 'catalog_%' order by relname",
    )
  ).rows;
  writeFileSync(
    process.env.CATALOG_SCALE_REPORT || '/tmp/catalog-scale-report.json',
    JSON.stringify(report, null, 2),
  );
  console.log(JSON.stringify(report.measurements, null, 2));
}
