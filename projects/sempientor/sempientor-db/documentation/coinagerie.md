<!-- coinagerie:start -->

## 🪙 Coinagerie

The words this project uses, regenerated with this project's `coinagerie-check:write` Nx target.

- **checkpoint**: The row that records how many lines of one lexicon stream are committed, so ingestion can resume.
- **db**: Suffix of the sempientor-db library, which owns the sempientor entities, migrations and data source.
- **dictionary**: The machine-readable English dictionary the ingestion reads, and the pronunciation dictionary that fills the transcriptions it lacks.
- **gloss**: The definition text of a Sense, such as "To represent in words.", kept apart from its example sentences.
- **hyphenation**: The syllable breaks of a Word's lemma, stored as an array of parts such as de, scribe, or null when the source gives none.
- **ipa**: A pronunciation written in the International Phonetic Alphabet, the text a Pronunciation row stores.
- **lexicon**: The attested English entries ingested from the dictionary, and the Pronunciation source value naming transcriptions that came from it.
- **pronunciation**: Entity holding one IPA transcription of a Word with its accent and its source, so a dictionary backfill is told apart from a lexicon entry.
- **sempientor**: Domain name of the project that ingests attested English words, senses and pronunciations from a lexicon stream, with pronunciations backfilled from a pronunciation dictionary, and the schema these tables live in.
- **sense**: Entity holding one definition of a Word, with its gloss, examples and zero-based position among the word's senses.
- **smallint**: The two-byte Postgres integer type of a Sense position and a Word etymology number, whose values stay small.
- **updatable**: The PostgresqlUpdatableEntity base from @codebase/persistence, which gives each lexicon table its audit columns without soft deletion.

<!-- coinagerie:end -->
