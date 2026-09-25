"""Build deterministic, rerunnable SQL from MovaNua's original starter content."""
import csv
import json
from pathlib import Path
from uuid import UUID, uuid5

root = Path(__file__).resolve().parent
rows = list(csv.DictReader((root / 'a1-starter.tsv').open(encoding='utf-8'), delimiter='\t'))
namespace = UUID('c582f4ac-55b0-48d1-9fc3-360bd1e31d1e')
entries, translations, members, packs = [], [], [], []
for category in ['everyday', 'food', 'home']:
    pid = str(uuid5(namespace, 'pack:' + category))
    packs.append(dict(id=pid, slug='en-a1-' + category, source_code='en', level='A1', title_key=category, version=1, published=True))
    group = [r for r in rows if r['pack'] == category]
    assert len(group) == 20
    for position, row in enumerate(group):
        assert all(row.values()), row
        eid = str(uuid5(namespace, row['source'] + ':' + row['pos']))
        lemma = row['source']
        for prefix in ['an ', 'a ', 'to ']:
            if lemma.startswith(prefix):
                lemma = lemma[len(prefix):]
                break
        entries.append(dict(id=eid, source_code='en', lemma=lemma, source_text=row['source'], sense_key='starter-1', part_of_speech=row['pos'], gloss=row['meaning'], transcription=row['ipa'], pronunciation_locale='en-GB', example_text=row['example'], level='A1', source_note='MovaNua original starter content, v1. Suggested A1 vocabulary; not an official CEFR word list.', version=1, published=True))
        members.append(dict(pack_id=pid, entry_id=eid, position=position))
        for lang in ['uk', 'ru']:
            translations.append(dict(entry_id=eid, language_code=lang, target_text=row[lang], meaning=row['meaning'], example_translation=row['example_' + lang]))
assert len(set(e['id'] for e in entries)) == 60
sql = ['-- Original starter material; definitions and examples composed for MovaNua.', '-- Applying again preserves existing catalog edits; private copies are never updated.', 'begin;']
for table, data in [('catalog_entries', entries), ('catalog_translations', translations), ('catalog_packs', packs), ('catalog_pack_entries', members)]:
    value = json.dumps(data, ensure_ascii=False)
    assert '$catalog$' not in value
    sql.append(f'insert into public.{table} select * from jsonb_populate_recordset(null::public.{table}, $catalog${value}$catalog$::jsonb) on conflict do nothing;')
sql.append('commit;')
(root.parent / 'migrations' / '20261003_catalog_seed.sql').write_text('\n'.join(sql) + '\n', encoding='utf-8')
print('Built 3 packs, 60 entries and 120 translations.')
