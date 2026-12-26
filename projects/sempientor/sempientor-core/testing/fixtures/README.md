# Fixture lexicon

`wiktionary/english-lexicon.jsonl` is 36 genuine entries of the English Wiktionary extract, unmodified, one JSON object per line, in the extract's order.

- **Source**: [kaikki.org English dictionary](https://kaikki.org/dictionary/English/kaikki.org-dictionary-English.jsonl), the Wiktextract extract of English Wiktionary.
- **Fetched**: 2026-12-07, from the first 30 MB of the file (last modified 2026-10-30), keeping only whole lines.
- **Licence**: The extract is derived from Wiktionary, whose text is available under CC BY-SA 4.0 (see [Wiktionary:Copyrights](https://en.wiktionary.org/wiki/Wiktionary:Copyrights)). This share-alike licence travels with the fixture.

The entries were picked for what the ingestion integration test asserts: homographs with numbered etymologies (`pie`, `raptor`, `swop`), entries with and without a pronunciation, an etymology or a hyphenation, an entry with nested glosses (`abolitionist`), an entry with no gloss (`winter`), and two `tables` nouns that share one natural key.

## Fixture pronunciation dictionary

`pronunciation-dictionary.dict` is 43 genuine lines of the CMU Pronouncing Dictionary (CMUdict), unmodified, in the file's order: the first five lines, then lines picked for the words of the fixture lexicon and for words it lacks.

- **Source**: [cmusphinx/cmudict `cmudict.dict`](https://raw.githubusercontent.com/cmusphinx/cmudict/master/cmudict.dict), the CMU Pronouncing Dictionary (commit `74790861f652b15e4ac49015a90074ad62a27690`).
- **Fetched**: 2026-12-07.
- **Licence**: the upstream [LICENSE](https://github.com/cmusphinx/cmudict/blob/master/LICENSE), "Copyright (C) 1993-2015 Carnegie Mellon University. All rights reserved.", a BSD-style licence that allows redistribution in source and binary forms provided the copyright notice, the conditions and the disclaimer are retained; the software is provided "AS IS". That notice travels with the fixture.

The upstream file has no `;;;` comment lines, so the integration test adds them to a stream instead. The picks cover words with apostrophes (`'bout`), alternate pronunciations (`august(2)`, `read(2)`), hyphenated words, and words with and without a counterpart in the fixture lexicon.

## Fixture morphemization lexicon

`wiktionary/morphemization-lexicon.jsonl` is 5 genuine entries of the same extract, unmodified, one JSON object per line: `undoable` (adjective, etymologies 1 and 2: `un-` + `doable` and `undo` + `-able`), `unhappy` (noun, a `prefix` template) and `blackboard` (noun, a `compound` template) and `anglophone` (noun, a `confix` template). With the suffixed `abolitionist` and the `affix` entry `sesquipedalianism` of the fixture lexicon, they cover a prefixed word, a suffixed word, a compound and, among the rest, undecomposed words.

- **Source**: [kaikki.org English dictionary](https://kaikki.org/dictionary/English/kaikki.org-dictionary-English.jsonl), the per-word JSONL pages under `/dictionary/English/meaning/`.
- **Fetched**: 2026-12-07.
- **Licence**: derived from Wiktionary, under CC BY-SA 4.0 (see [Wiktionary:Copyrights](https://en.wiktionary.org/wiki/Wiktionary:Copyrights)); the share-alike licence travels with the fixture.

## Fixture retrieval-quality sample

`retrieval-quality-sample.json` freezes a corpus of 525 senses and 29 queries for the retrieval-quality check, one JSON object: the `source`, the `senses` (an id, headword, part of speech and gloss each) and the `queries` (an id, the sense whose gloss is the query, and the ids of the senses headed by its listed synonyms). It is the output of `RetrievalQualityService.buildSample` over the first 300 entries of the same extract the lexicon fixture comes from, so it can be regenerated from that slice of the extract.

- **Source**: [kaikki.org English dictionary](https://kaikki.org/dictionary/English/kaikki.org-dictionary-English.jsonl), the Wiktextract extract of English Wiktionary, the first 30 MB of the file fetched 2026-12-07 (the first 300 entries).
- **Licence**: derived from Wiktionary, under CC BY-SA 4.0 (see [Wiktionary:Copyrights](https://en.wiktionary.org/wiki/Wiktionary:Copyrights)); the share-alike licence travels with the fixture.
- **Size**: small on purpose. The benchmark's 442 queries over 7,000 senses are not reproduced here; see the core README for that follow-up.

## Fixture affix sense lexicon

`wiktionary/affix-sense-lexicon.jsonl` is 9 genuine entries of the same extract, unmodified, one JSON object per line: seven with the prefix `un-` that Wiktionary labels negative (`unfair`, `unkind`, `unhappy`, adjectives) or reversive (the verbs `undo`, `unwrap`, `unfold`, `unclear`), and two with the suffix `-er`, a comparative (`newer`) and an agent (`singer`, etymology 2). They give the affix sense clustering test an affix with more than one sense.

- **Source**: [kaikki.org English dictionary](https://kaikki.org/dictionary/English/kaikki.org-dictionary-English.jsonl), the per-word JSONL pages under `/dictionary/English/meaning/`.
- **Fetched**: 2026-12-08.
- **Licence**: derived from Wiktionary, under CC BY-SA 4.0 (see [Wiktionary:Copyrights](https://en.wiktionary.org/wiki/Wiktionary:Copyrights)); the share-alike licence travels with the fixture.

## Fixture affix entry lexicon

`wiktionary/affix-entry-lexicon.jsonl` is 3 genuine entries of the same extract, unmodified, one JSON object per line: the dictionary's own entries for the prefix `un-`, one per etymology (negation, reversal and the numeral). They give the affix sense diff test the dictionary's side of the comparison for `un-`.

- **Source**: [kaikki.org English dictionary](https://kaikki.org/dictionary/English/kaikki.org-dictionary-English.jsonl), the per-word JSONL page `/dictionary/English/meaning/u/un/un-.jsonl`.
- **Fetched**: 2026-12-08.
- **Licence**: derived from Wiktionary, under CC BY-SA 4.0 (see [Wiktionary:Copyrights](https://en.wiktionary.org/wiki/Wiktionary:Copyrights)); the share-alike licence travels with the fixture.

## Fixture composition lexicon

`wiktionary/composition-lexicon.jsonl` is 5 genuine entries of the same extract, unmodified, one JSON object per line: the roots the affix sense lexicon's words are built on, in the part of speech each is used in (`fair`, `kind` and `new`, adjectives; `wrap` and `singe`, verbs). They give the candidate composition test attested bases for the `un-` and `-er` senses.

- **Source**: [kaikki.org English dictionary](https://kaikki.org/dictionary/English/kaikki.org-dictionary-English.jsonl), the per-word JSONL pages under `/dictionary/English/meaning/`, the first entry of each part of speech named.
- **Fetched**: 2026-12-08.
- **Licence**: derived from Wiktionary, under CC BY-SA 4.0 (see [Wiktionary:Copyrights](https://en.wiktionary.org/wiki/Wiktionary:Copyrights)); the share-alike licence travels with the fixture.

## Fixture corpus frequencies

`corpus-frequencies.tsv` is the count of every token in the glosses of `wiktionary/affix-sense-lexicon.jsonl`, one `word<TAB>count` line per distinct token (117 lines), most frequent first and alphabetical on a tie. A token is a run of ASCII letters, kept in the case the gloss spells it, so `Unseemly` and a lower-case twin would be two rows.

- **Source**: derived from the fixture lexicon above, which is unmodified Wiktionary data; no corpus was downloaded. The counts are genuine for that text but tiny: it is a stand-in for the large frequency corpus a user supplies, which is derived data left out of version control.
- **Licence**: derived from Wiktionary, under CC BY-SA 4.0 (see [Wiktionary:Copyrights](https://en.wiktionary.org/wiki/Wiktionary:Copyrights)); the share-alike licence travels with the fixture.
- **Used for**: the attestation test. It holds corpus-only words (`unfasten`, 2 occurrences; `Unseemly`, 1) that no fixture lemma spells, and `undo`, which a lemma also spells.
