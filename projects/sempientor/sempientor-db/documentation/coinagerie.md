<!-- coinagerie:start -->

## 🪙 Coinagerie

The words this project uses, regenerated with this project's `coinagerie-check:write` Nx target.

- **affix**: A prefix or suffix form that several words share; since the contract step it is a Morpheme of kind prefix or suffix, and the word survives in old migrations and the sense text.
- **assay**: A deterministic test of a coinage, such as form blocking, whose verdict is stored on the Coinage as an assay verdict.
- **biphone**: An adjacent pair of segments in a syllable, with the edge markers `^` and `$` standing before the first and after the last; a PhonotacticBiphone row counts one.
- **checkpoint**: A row that recorded how many lines of a lexicon stream were committed; the table is dropped, and only old migrations name it.
- **coda**: The consonants that close a syllable after its nucleus, and one of the three slots a PhonotacticSegment position is in.
- **coinage**: One reading of a composed form: its parts, score, flags, definition and review decision. The Coinage entity in `coinages.entities.ts`, with its CoinagePart rows.
- **corpus**: The frequency table of words and occurrence counts a user supplies, derived data kept out of version control.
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
- **gap**: A form or meaning a survey found unoccupied, kept as a PhonotacticGap for a sound sequence or a SemanticGap for a cell of the reduced semantic space.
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
- **morphemization**: The old record of how one Word decomposes into ordered parts; replaced by WordMorpheme rows, one per morpheme of each split.
- **morphological**: The Survey kind that composes induced morpheme senses into forms English word formation permits, and the value of the survey_kind enum.
- **nucleus**: The vowel run, or syllabic consonant, that a syllable is built on; one of the three slots a PhonotacticSegment position is in.
- **occupancy**: The old table linking an attested Word to the candidate whose form it spells; dropped, and only old migrations name it.
- **occupy**: What an attested Word did to a candidate when its lemma spelled the candidate's form; the old occupancies table recorded it.
- **onset**: The consonants that open a syllable before its nucleus; one of the three slots a PhonotacticSegment position is in.
- **phonotactic**: Entities holding what the English pronunciations show of which sounds may sit where in a syllable: segment shares per position and shares of each segment's following one.
- **probability**: The share of a position's, or a preceding segment's, occurrences that one segment accounts for, stored beside the count so a reader needs no division.
- **productivity**: How readily a morpheme forms new words; a survey parameter that weights or filters morphemes by it, and a column of the Coinage.
- **pronunciation**: Entity holding one IPA transcription of a Word with its accent and its source, so a dictionary backfill is told apart from a lexicon entry.
- **reapply**:
- **sempientor**: Domain name of the project that ingests attested English words, senses and pronunciations from a lexicon stream, with pronunciations backfilled from a pronunciation dictionary, and the schema these tables live in.
- **sense**: Entity holding one definition of a Word, with its gloss, examples and zero-based position among the word's senses.
- **similarity**: The cosine closeness of a coinage's composed gloss to the nearest existing word's sense, stored as nearest_word_similarity.
- **smallint**: The two-byte Postgres integer type of a Sense position and a Word etymology number, whose values stay small.
- **stem**: What a word is left with once an affix is taken off, kept as letters; the migrations that built word affixes name it.
- **substr**: The Postgres function that takes part of a text from a position, which an old migration used to cut the stem of a prefixed lemma.
- **subvector**: The pgvector function that takes a range of a vector's dimensions; the index uses the first 1024 of each embedding.
- **survey**: Entity recording one run of a kind of gap search with its parameters, unique by kind and parameters, and owning the Coinages and gaps it found.
- **syllable**: The unit a transcription is split into at its stress marks and dots, each holding one nucleus with its onset and coda.
- **typicality**: The 0 to 1 score of the chosen sense's share of its morpheme's members, stored on each Coinage.
- **updatable**: The PostgresqlUpdatableEntity base from @codebase/persistence, which gives each lexicon table its audit columns without soft deletion.
- **wiktionary**: The dictionary whose entries and etymologies mark a morpheme or a split as attested, recorded in the in_wiktionary column.

<!-- coinagerie:end -->
