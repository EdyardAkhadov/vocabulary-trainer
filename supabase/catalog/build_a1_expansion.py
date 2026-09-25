"""Build an additive, repeatable expansion: 240 English entries, 15 translations each."""
import csv
import hashlib
import json
import unicodedata
from collections import Counter
from pathlib import Path
from uuid import UUID, uuid5

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "a1-expansion"
LANGUAGES = ["ar", "de", "es", "fr", "ga", "hi", "it", "ja", "ko", "pl", "pt", "ru", "tr", "uk", "zh"]
CATEGORIES = ["people", "body", "clothes", "animals", "town", "travel", "time", "weather", "descriptions", "actions1", "actions2", "study"]
NAMESPACE = UUID("c582f4ac-55b0-48d1-9fc3-360bd1e31d1e")
KEYS = ["pack", "source", "pos", "ipa", "meaning", "example"]

def build():
    lines = DATA.joinpath("entries.txt").read_text(encoding="utf-8").splitlines()
    assert len(lines) == 240
    signature = hashlib.sha256("\n".join("|".join(line.split("|")[:3]) for line in lines).encode()).hexdigest()
    assert signature == "834da4a3bffce57a5e8d9fc148fd07b7f223bf10de3999db06999633954f9c22", "Word order changed: recheck every language map before changing this signature"
    rows = []
    for line in lines:
        fields = line.split("|")
        assert len(fields) == len(KEYS) and all(f.strip() == f and f for f in fields)
        rows.append(dict(zip(KEYS, fields, strict=True)))
    assert Counter(row["pack"] for row in rows) == Counter({key: 20 for key in CATEGORIES})
    old = list(csv.DictReader(ROOT.joinpath("a1-starter.tsv").open(encoding="utf-8"), delimiter="\t"))
    old_keys = {(row["source"].casefold(), row["pos"]) for row in old}
    new_keys = {(row["source"].casefold(), row["pos"]) for row in rows}
    assert len(new_keys) == 240 and old_keys.isdisjoint(new_keys)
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
        pid = str(uuid5(NAMESPACE, "pack:" + category))
        packs.append(dict(id=pid, slug="en-a1-" + category, source_code="en", level="A1",
                          title_key=category, version=1, published=True))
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
            eid = str(uuid5(NAMESPACE, row["source"] + ":" + row["pos"]))
            entries.append(dict(id=eid, source_code="en", lemma=lemma, source_text=row["source"],
                sense_key="starter-1", part_of_speech=row["pos"], gloss=row["meaning"],
                transcription=row["ipa"], pronunciation_locale="en-GB", example_text=row["example"],
                level="A1", source_note="MovaNua original beginner expansion v1. Suggested A1 vocabulary, not an official CEFR list. IPA is for the headword, without its article or infinitive marker. Examples and glosses are in English; example translations are not supplied in this expansion.",
                version=1, published=True))
            members.append(dict(pack_id=pid, entry_id=eid, position=i))
            for lang in LANGUAGES:
                translations.append(dict(entry_id=eid, language_code=lang,
                    target_text=translations_by_language[lang][category][i],
                    meaning=row["meaning"], example_translation=""))
    assert len(entries) == 240 and len(translations) == 3600
    sql = [
        "-- Original MovaNua material. Adds 12 packs; existing catalog edits and private cards are preserved.",
        "-- New examples/definitions are English. Empty example_translation means not supplied, not a translation failure.",
        "begin;",
        "set local lock_timeout='5s';",
        """do $$ begin
 if to_regprocedure('public.search_catalog_words(uuid,text)') is null
 or to_regprocedure('public.list_catalog_translation_languages()') is null then
  raise exception 'Install catalog lookup and translation-language support first';
 end if;
end $$;""",
    ]
    for table, data in [("catalog_entries", entries), ("catalog_translations", translations),
                        ("catalog_packs", packs), ("catalog_pack_entries", members)]:
        payload = json.dumps(data, ensure_ascii=False)
        assert "$a1expansion$" not in payload
        sql.append(f"insert into public.{table} select * from jsonb_populate_recordset(null::public.{table}, " + "$a1expansion$" + payload + "$a1expansion$::jsonb) on conflict do nothing;")
    sql.append("commit;")
    return "\n".join(sql) + "\n"

if __name__ == "__main__":
    output = ROOT.parent / "migrations" / "20261008_catalog_a1_expansion.sql"
    output.write_text(build(), encoding="utf-8")
    print("Built 12 packs, 240 words and 3,600 translations. Total with starter: 15 packs, 300 words, 4,500 translations.")
