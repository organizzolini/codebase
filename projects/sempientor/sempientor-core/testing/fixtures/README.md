# Fixture lexicon

`english-lexicon.jsonl` is 36 genuine entries of the English Wiktionary extract, unmodified, one JSON object per line, in the extract's order.

- **Source**: [kaikki.org English dictionary](https://kaikki.org/dictionary/English/kaikki.org-dictionary-English.jsonl), the Wiktextract extract of English Wiktionary.
- **Fetched**: 2026-12-07, from the first 30 MB of the file (last modified 2026-10-30), keeping only whole lines.
- **Licence**: The extract is derived from Wiktionary, whose text is available under CC BY-SA 4.0 (see [Wiktionary:Copyrights](https://en.wiktionary.org/wiki/Wiktionary:Copyrights)). This share-alike licence travels with the fixture.

The entries were picked for what the ingestion integration test asserts: homographs with numbered etymologies (`pie`, `raptor`, `swop`), entries with and without a pronunciation, an etymology or a hyphenation, an entry with nested glosses (`abolitionist`), an entry with no gloss (`winter`), and two `tables` nouns that share one natural key.
