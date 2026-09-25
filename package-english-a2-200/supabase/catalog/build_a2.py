"""Build an additive, repeatable expansion: 200 English entries, 15 translations each."""
import csv
import hashlib
import json
import unicodedata
from collections import Counter
from pathlib import Path
from uuid import UUID, uuid5

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "a2"
LANGUAGES = ["ar", "de", "es", "fr", "ga", "hi", "it", "ja", "ko", "pl", "pt", "ru", "tr", "uk", "zh"]
CATEGORIES = ["booking", "shopping", "health", "worklife", "studyplans", "feelings", "household", "technology", "experiences", "outdoors"]
NAMESPACE = UUID("c582f4ac-55b0-48d1-9fc3-360bd1e31d1e")
KEYS = ["pack", "source", "pos", "ipa", "meaning", "example"]

def build():
    lines = DATA.joinpath("entries.txt").read_text(encoding="utf-8").splitlines()
    assert len(lines) == 200
    signature = hashlib.sha256("\n".join("|".join(line.split("|")[:3]) for line in lines).encode()).hexdigest()
    assert signature == "4c6e139fc98612a20cd8bf168ad201f841e9542bee127e97a615509376803c95", "Word order changed: recheck every language map before changing this signature"
    rows = []
    for line in lines:
        fields = line.split("|")
        assert len(fields) == len(KEYS) and all(f.strip() == f and f for f in fields)
        rows.append(dict(zip(KEYS, fields, strict=True)))
    assert Counter(row["pack"] for row in rows) == Counter({key: 20 for key in CATEGORIES})
    old = list(csv.DictReader(ROOT.joinpath("a1-starter.tsv").open(encoding="utf-8"), delimiter="\t"))
    old_keys = {(row["source"].casefold(), row["pos"]) for row in old}
    old_keys |= {(r.split("|")[1].casefold(), r.split("|")[2])
                 for r in ROOT.joinpath("a1-expansion/entries.txt").read_text(encoding="utf-8").splitlines()}
    new_keys = {(row["source"].casefold(), row["pos"]) for row in rows}
    assert len(new_keys) == 200 and old_keys.isdisjoint(new_keys)
    translations_by_language = {}
    for lang in LANGUAGES:
        mapping = {}
        for line in DATA.joinpath(lang + ".txt").read_text(encoding="utf-8").splitlines():
            category, *words = line.split("|")
            assert category in CATEGORIES and category not in mapping
            assert len(words) == 20 and all(w.strip() for w in words)
            mapping[category] = [unicodedata.normalize("NFC", w.strip()) for w in words]
        assert set(mapping) == set(CATEGORIES)
        translations_by_language[lang] = mapping
    entries, translations, packs, members = [], [], [], []
    for category in CATEGORIES:
        pid = str(uuid5(NAMESPACE, "pack:a2:" + category))
        packs.append(dict(id=pid, slug="en-a2-" + category, source_code="en", level="A2",
                          title_key="a2_" + category, version=1, published=True))
        for i, row in enumerate(r for r in rows if r["pack"] == category):
            assert row["pos"] in {"noun", "verb", "adjective", "adverb"}
            assert row["ipa"].startswith("/") and row["ipa"].endswith("/")
            assert row["pos"] != "verb" or row["source"].startswith("to ")
            lemma = row["source"]
            for prefix in ("an ", "a ", "to ", "the "):
                if lemma.startswith(prefix):
                    lemma = lemma[len(prefix):]
                    break
            assert lemma.casefold() in row["example"].casefold(), row["source"]
            eid = str(uuid5(NAMESPACE, "a2:" + row["source"] + ":" + row["pos"] + ":a2-1"))
            entries.append(dict(id=eid, source_code="en", lemma=lemma, source_text=row["source"],
                sense_key="a2-1", part_of_speech=row["pos"], gloss=row["meaning"],
                transcription=row["ipa"], pronunciation_locale="en-GB", example_text=row["example"],
                level="A2", source_note="MovaNua original elementary expansion v1. Suggested A2 practice vocabulary, not an official CEFR list or a complete A2 syllabus. IPA is for the headword, without its article or infinitive marker. Examples and glosses are in English; example translations are not supplied in this expansion.",
                version=1, published=True))
            members.append(dict(pack_id=pid, entry_id=eid, position=i))
            for lang in LANGUAGES:
                translations.append(dict(entry_id=eid, language_code=lang,
                    target_text=translations_by_language[lang][category][i],
                    meaning=row["meaning"], example_translation=""))
    assert len(entries) == 200 and len(translations) == 3000
    sql = [
        "-- Original MovaNua material. Adds 10 A2 packs; existing catalog edits and private cards are preserved.",
        "-- New examples/definitions are English. Empty example_translation means not supplied, not a translation failure.",
        "begin;",
        "set local lock_timeout='5s';",
        """do $$ begin
 if not exists (select 1 from public.catalog_packs where slug='en-a1-study') then
  raise exception 'Install the English A1 300-word expansion first';
 end if;
 if to_regprocedure('public.search_catalog_words(uuid,text)') is null
 or to_regprocedure('public.list_catalog_translation_languages()') is null then
  raise exception 'Install catalog lookup and translation-language support first';
 end if;
end $$;""",
    ]
    for table, data in [("catalog_entries", entries), ("catalog_translations", translations),
                        ("catalog_packs", packs), ("catalog_pack_entries", members)]:
        payload = json.dumps(data, ensure_ascii=False)
        assert "$a2expansion$" not in payload
        sql.append(f"insert into public.{table} select * from jsonb_populate_recordset(null::public.{table}, " + "$a2expansion$" + payload + "$a2expansion$::jsonb) on conflict do nothing;")
    sql.append("commit;")
    return "\n".join(sql) + "\n"

if __name__ == "__main__":
    output = ROOT.parent / "migrations" / "20261009_catalog_a2.sql"
    output.write_text(build(), encoding="utf-8")
    print("Built 10 A2 packs, 200 words and 3,000 translations. Total with A1: 25 packs, 500 words, 7,500 translations.")
