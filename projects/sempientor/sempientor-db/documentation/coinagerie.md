<!-- coinagerie:start -->

## 🪙 Coinagerie

The words this project uses, regenerated with this project's `coinagerie-check:write` Nx target.

- **able**: The suffix -able, the example suffix of a Morpheme row in the undoable test fixture.
- **checkpoint**: The row that records how many lines of one lexicon stream are committed, so ingestion can resume.
- **db**: Suffix of the sempientor-db library, which owns the sempientor entities, migrations and data source.
- **ddb**: The last three hex digits of the generated primary key constraint name of the morphemes table, not a word.
- **dictionary**: The machine-readable English dictionary the ingestion reads, and the pronunciation dictionary that fills the transcriptions it lacks.
- **doable**: The root of the undoable fixture, one of its two alternative Morphemization readings, next to the prefix un.
- **gloss**: The definition text of a Sense, such as "To represent in words.", kept apart from its example sentences.
- **happy**: The root of the unhappiness fixture, stored as a Morpheme of kind root.
- **hyphenation**: The syllable breaks of a Word's lemma, stored as an array of parts such as de, scribe, or null when the source gives none.
- **indexname**: The column of the Postgres pg_indexes view naming an index, which the morphemization test reads to confirm the part-to-morpheme index exists.
- **infix**: The Morpheme kind for a piece that sits inside another morpheme, one of the six values of the morpheme kind enum.
- **ipa**: A pronunciation written in the International Phonetic Alphabet, the text a Pronunciation row stores.
- **lexicon**: The attested English entries ingested from the dictionary, and the Pronunciation source value naming transcriptions that came from it.
- **morpheme**: Entity holding one atomic piece of words: its form, its kind of position and its language, unique by those three.
- **morphemization**: Entities recording how one Word decomposes: a Morphemization row per reading, with ordered parts, or a status of unmorphemized when the source has none.
- **ness**: The suffix -ness, which ends the unhappiness fixture as a Morpheme of kind suffix.
- **pronunciation**: Entity holding one IPA transcription of a Word with its accent and its source, so a dictionary backfill is told apart from a lexicon entry.
- **sempientor**: Domain name of the project that ingests attested English words, senses and pronunciations from a lexicon stream, with pronunciations backfilled from a pronunciation dictionary, and the schema these tables live in.
- **sense**: Entity holding one definition of a Word, with its gloss, examples and zero-based position among the word's senses.
- **smallint**: The two-byte Postgres integer type of a Sense position and a Word etymology number, whose values stay small.
- **un**: The prefix un-, which opens the unhappiness and undoable fixtures as a Morpheme of kind prefix.
- **unmorphemized**: The Morphemization status of a Word the source does not decompose, recorded with no parts rather than skipped.
- **updatable**: The PostgresqlUpdatableEntity base from @codebase/persistence, which gives each lexicon table its audit columns without soft deletion.

<!-- coinagerie:end -->
