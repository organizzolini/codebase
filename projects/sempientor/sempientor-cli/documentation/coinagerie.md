<!-- coinagerie:start -->

## 🪙 Coinagerie

The words this project uses, regenerated with this project's `coinagerie-check:write` Nx target.

- **backfill**: The command that reads a local pronunciation dictionary into pronunciations for the words the lexicon gave none, resuming after the last committed batch.
- **db**: Suffix of the sempientor-db library, which the command line imports for its database connection.
- **ingest**: The command that reads a local lexicon snapshot into the attested words, senses and pronunciations, resuming after the last committed batch.
- **lexicon**: The Wiktionary-derived dictionary of attested words that `ingest` reads and `backfill-pronunciations` fills the gaps of.
- **morphemization**: One reading of how an ingested word decomposes into ordered morphemes, which the `morphemize` command writes.
- **morphemize**: The command that reads a local lexicon snapshot into the morphemes composing each ingested word, resuming after the last committed batch.
- **pronunciation**: One IPA transcription of a word, from the lexicon or from a backfill.
- **sempientor**: Domain name of the project that ingests attested English words, senses and pronunciations from a lexicon stream, with pronunciations backfilled from a pronunciation dictionary, and the prefix of the sempientor-cli command application.
- **sense**: One definition of an attested word, with its examples.
- **unmorphemized**: Describes a word whose etymology templates state no decomposition, recorded by `morphemize` with no parts.

<!-- coinagerie:end -->
