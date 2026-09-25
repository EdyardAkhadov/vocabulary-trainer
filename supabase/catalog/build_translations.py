"""Generate an additive migration; never overwrite translations or private cards."""
import csv
import hashlib
import json
import unicodedata
from pathlib import Path
from uuid import UUID, uuid5

root = Path(__file__).resolve().parent
with (root / 'a1-starter.tsv').open(encoding='utf-8') as f:
    entries = list(csv.DictReader(f, delimiter='\t'))
# Text files use the original 60-entry ordering. Fail on reordering or new entries
# instead of silently attaching a translation to another word.
signature = hashlib.sha256('\n'.join(e['source'] for e in entries).encode()).hexdigest()
assert signature == '9c0de7487e23251dbf805aa290453671de978f38513a6c1f4481c11b2039f236', 'Starter word order changed'
namespace = UUID('c582f4ac-55b0-48d1-9fc3-360bd1e31d1e')
languages = ['ar','de','es','fr','ga','hi','it','ja','ko','pl','pt','tr','zh']
translations = []
for language in languages:
    lines = (root / 'translations' / f'{language}.txt').read_text(encoding='utf-8').splitlines()
    assert len(lines) == len(entries), language
    for entry, line in zip(entries, lines, strict=True):
        fields = line.split('|')
        assert len(fields) == 2, (language, entry['source'])
        target, example = [unicodedata.normalize('NFC', s.strip()) for s in fields]
        assert target and example and len(target) <= 500 and len(example) <= 4000
        assert example != entry['example'], (language, entry['source'])
        translations.append(dict(entry_id=str(uuid5(namespace, entry['source'] + ':' + entry['pos'])),
            language_code=language,target_text=target,meaning=entry['meaning'],example_translation=example))
assert len(translations) == 780
data = json.dumps(translations, ensure_ascii=False, indent=2)
assert '$translations$' not in data
sql = '''-- 60 existing English A1 entries, 13 additional translation languages.
-- Word and example translations authored for MovaNua. English glosses retained.
-- Rerunnable: existing translations and users' private cards are preserved.
begin;
do $$ begin
 if (select count(*) from public.catalog_entries where id in (select entry_id from public.catalog_pack_entries)) < 60 then
  raise exception 'Install the starter catalog seed before these translations';
 end if;
end $$;
insert into public.catalog_translations
select * from jsonb_populate_recordset(null::public.catalog_translations,
$translations$''' + data + '''$translations$::jsonb)
on conflict(entry_id,language_code) do nothing;
commit;
'''
(root.parent / 'migrations' / '20261006_catalog_translations.sql').write_text(sql, encoding='utf-8')
print('Built 780 translations in 13 languages. Existing RU/UK translations are preserved.')
