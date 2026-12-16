<!-- coinagerie:start -->

## 🪙 Coinagerie

The words this project uses, regenerated with this project's `coinagerie-check:write` Nx target.

- **affix**: A prefix or suffix that several words share, stored as a `morphemes` row whose `word_count` is its number of real splits; `discover-affixes` finds it, and `induce` discovers its senses from the words that bear it.
- **assay**: The three resumable phases that judge a survey's readings: embed the composed gloss, place it against the nearest existing word, then have the model rate it.
- **biphone**: An adjacent pair of segments in a syllable, with the edge markers `^` and `$` standing before the first and after the last; a PhonotacticBiphone row counts one.
- **checkpoint**: A row that recorded how many lines of a lexicon stream were committed; the table is dropped, and only old migrations name it.
- **coda**: The consonants that close a syllable after its nucleus, and one of the three slots a PhonotacticSegment position is in.
- **coinage**: One stored composed form, a row of `coinages`, as against the in-memory `Reading` composition forms first: a spelling built from morphemes, with its parts, score and flags. It may already be a word, which `word_id` and `new_sense` say, and once reviewed it carries the definition a person approved.
- **corpus**: The word counts a user supplies, loaded into `corpus_frequencies` for each base word's familiarity term in a reading's score.
- **cosine**: Similarity of two vectors by the angle between them, one for the same direction and zero for unrelated ones; it ranks every search here.
- **creatable**: Base entity of rows written once and never updated, so it carries a created time and no updated time.
- **db**: Suffix of the sempientor-db library, which owns the sempientor entities, migrations and data source.
- **ddb**: The last three hex digits of the generated primary key constraint name of the morphemes table, not a word.
- **decision**: A person's review of a coinage, approve or reject, stored as the review decision column of the Coinage.
- **dictionary**: The machine-readable English dictionary the ingestion reads, and the pronunciation dictionary that fills the transcriptions it lacks.
- **dimension**: The length of an embedding vector; the sense embedding column holds 4096, and the embed run refuses any other width.
- **er**: The suffix -er, the agent-forming Morpheme of the sense fixtures, whose induced senses the member tests assign occurrences to.
- **familiarity**: The 0 to 1 score of how well known a coinage's base word is, stored beside productivity, typicality and the judge rating on each Coinage.
- **fe**: The last two hex digits of the generated primary key constraint name of a table, not a word.
- **gap**: A form or meaning no word occupies, which a survey records: a sound sequence in `phonotactic_gaps`, or an empty cell of a reduced meaning space in `semantic_gaps`.
- **gloss**: The definition text of a Sense, such as "To represent in words.", kept apart from its example sentences.
- **halfvec**: The pgvector column type for 16-bit floating point vectors; senses store their embedding as halfvec(4096) so the index can cover them.
- **hnsw**: The graph index pgvector builds over the first 1024 dimensions of each embedding, searched before the full-vector re-rank.
- **hyphenation**: The syllable breaks of a Word's lemma, stored as an array of parts such as de, scribe, or null when the source gives none.
- **indexdef**: A column of the pg_indexes catalog view holding an index's full definition, which a test reads to check the HNSW index.
- **induce**: To discover a morpheme sense from the definitions of the words that bear it, rather than reading it from the dictionary; the induced columns record who wrote it.
- **infix**: The Morpheme kind for a piece that sits inside another morpheme, one of the six values of the morpheme kind enum.
- **ing**: The suffix -ing, a second suffix Morpheme in the member fixtures, used to show a sense cannot be assigned across morphemes.
- **ipa**: A pronunciation written in the International Phonetic Alphabet, the text a Pronunciation row stores.
- **judgment**: A model's rating of one coinage: the judge rating and meaning verdict columns of the Coinage, and the model that gave them.
- **lexicon**: The attested English entries ingested from the dictionary, and the Pronunciation source value naming transcriptions that came from it.
- **morpheme**: Entity holding one piece of words: a root, prefix, suffix, circumfix, infix or interfix, with its form, kind and language, unique by those three.
- **morphemization**: The act of recording a word's splits, which `morphemize` reads from etymology templates and `discover-affixes` extends from spellings; each split is a set of `word_morphemes` rows.
- **morphological**: The Survey kind that composes induced morpheme senses into forms English word formation permits, and the value of the survey_kind enum.
- **nucleus**: The vowel run, or syllabic consonant, that a syllable is built on; one of the three slots a PhonotacticSegment position is in.
- **occupancy**: The old table linking an attested Word to the candidate whose form it spells; dropped, and only old migrations name it.
- **occupy**: To be an attested word whose pronunciation is a phonotactic gap's sound sequence; the survey links the lowest-id such word to the gap as its `word_id`.
- **onset**: The consonants that open a syllable before its nucleus; one of the three slots a PhonotacticSegment position is in.
- **phonotactic**: Entities holding what the English pronunciations show of which sounds may sit where in a syllable: segment shares per position and shares of each segment's following one.
- **probability**: The share of a position's, or a preceding segment's, occurrences that one segment accounts for, stored beside the count so a reader needs no division.
- **productivity**: How readily a morpheme forms new words; a survey parameter that weights or filters morphemes by it, and a column of the Coinage.
- **pronunciation**: Entity holding one IPA transcription of a Word with its accent and its source, so a dictionary backfill is told apart from a lexicon entry.
- **reapply**: The test helper that runs the contract migration's `up` again in one transaction, to check that a reapplied migration leaves no pending queries.
- **sempientor**: Domain name of the project that ingests attested English words, senses and pronunciations from a lexicon stream, with pronunciations backfilled from a pronunciation dictionary, and the schema these tables live in.
- **sense**: Entity holding one definition of a Word, with its gloss, examples and zero-based position among the word's senses.
- **similarity**: The cosine closeness of a coinage's composed gloss to the nearest existing word's sense, stored as nearest_word_similarity.
- **smallint**: The two-byte Postgres integer type of a Sense position and a Word etymology number, whose values stay small.
- **stem**: What a word is left with once an affix is taken off, kept as letters; the migrations that built word affixes name it.
- **substr**: The Postgres function that takes part of a text from a position, which an old migration used to cut the stem of a prefixed lemma.
- **subvector**: The pgvector function that takes a range of a vector's dimensions; the index uses the first 1024 of each embedding.
- **survey**: One run of a kind of gap search under the parameters it recorded: a morphological survey composes readings, a phonotactic or semantic one records gaps.
- **syllable**: The unit a transcription is split into at its stress marks and dots, each holding one nucleus with its onset and coda.
- **typicality**: The 0 to 1 score of the chosen sense's share of its morpheme's members, stored on each Coinage.
- **updatable**: The PostgresqlUpdatableEntity base from @codebase/persistence, which gives each lexicon table its audit columns without soft deletion.
- **wiktionary**: The dictionary whose entries and etymologies mark a morpheme or a split as attested, recorded in the in_wiktionary column.

<!-- coinagerie:end -->
