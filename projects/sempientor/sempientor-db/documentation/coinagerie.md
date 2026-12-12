<!-- coinagerie:start -->

## 🪙 Coinagerie

The words this project uses, regenerated with this project's `coinagerie-check:write` Nx target.

- **able**: The suffix -able of the undoable fixture, a suffix Affix row that the word's decomposition part references.
- **affix**: A prefix or suffix form that several words of a language share, one row of the Affix entity in `affixes.entities.ts`, unique by language, form and kind; the word_count column counts the lemmas bearing it and attested says an etymology or Wiktionary entry declares it. It replaces the older prefix and suffix Morpheme rows.
- **al**: The suffix -al, which composes the describal candidate fixture as an Affix of kind suffix.
- **assay**: A deterministic test of a candidate, such as form blocking, whose verdict is stored on the candidate.
- **biphone**: An adjacent pair of segments in a syllable, with the edge markers `^` and `$` standing before the first and after the last; a PhonotacticBiphone row counts one.
- **checkpoint**: The row that records how many lines of one lexicon stream are committed, so ingestion can resume.
- **coda**: The consonants that close a syllable after its nucleus, and one of the three slots a PhonotacticSegment position is in.
- **coinage**: A definition, written by a person or drafted by the model, recorded for an approved candidate, and nothing else; one per candidate, and its candidate cannot be deleted. The Coinage entity in `coinages.entities.ts`.
- **coordinate**: A position along a named axis of a reduced semantic space; a SemanticCell lists the bin and bounds it spans on each axis.
- **corpus**: The frequency table of words and occurrence counts a user supplies, derived data kept out of version control.
- **cosine**: Similarity of two vectors by the angle between them, one for the same direction and zero for unrelated ones; it ranks every search here.
- **creatable**: Base entity of rows written once and never updated, so it carries a created time and no updated time.
- **db**: Suffix of the sempientor-db library, which owns the sempientor entities, migrations and data source.
- **ddb**: The last three hex digits of the generated primary key constraint name of the morphemes table, not a word.
- **decision**: A person's approval or rejection of a candidate, kept once per candidate beside the machine's verdicts.
- **dictionary**: The machine-readable English dictionary the ingestion reads, and the pronunciation dictionary that fills the transcriptions it lacks.
- **dimension**: The length of an embedding vector; the sense embedding column holds 4096, and the embed run refuses any other width.
- **doable**: The root of the undoable fixture, one of its two alternative Morphemization readings, next to the prefix un.
- **er**: The suffix -er, the agent-forming Affix of the baker fixture whose induced senses the member tests assign occurrences to.
- **familiarity**: The 0 to 1 score of how well known a coinage's base word is, stored beside productivity, typicality and the judge rating on each CoinageReading.
- **fe**: The last two hex digits of the generated primary key constraint name of a table, not a word.
- **gap**: A form or meaning a survey found unoccupied, kept as a PhonotacticGap for a sound sequence or a SemanticGap for a cell of the reduced semantic space.
- **gloss**: The definition text of a Sense, such as "To represent in words.", kept apart from its example sentences.
- **halfvec**: The pgvector column type for 16-bit floating point vectors; senses store their embedding as halfvec(4096) so the index can cover them.
- **happy**: The root of the unhappiness fixture, stored as a Morpheme of kind root.
- **hnsw**: The graph index pgvector builds over the first 1024 dimensions of each embedding, searched before the full-vector re-rank.
- **hyphenation**: The syllable breaks of a Word's lemma, stored as an array of parts such as de, scribe, or null when the source gives none.
- **indexdef**: A column of the pg_indexes catalog view holding an index's full definition, which a test reads to check the HNSW index.
- **indexname**: The column of the Postgres pg_indexes view naming an index, which the morphemization test reads to confirm the part-to-morpheme index exists.
- **induce**: To discover an affix sense from the definitions of the words that bear it, rather than reading it from the dictionary; the induced columns record who wrote it.
- **infix**: The Morpheme kind for a piece that sits inside another morpheme, one of the six values of the morpheme kind enum.
- **ing**: The suffix -ing, a second suffix Affix in the member fixtures, used to show a sense cannot be assigned across affixes.
- **ipa**: A pronunciation written in the International Phonetic Alphabet, the text a Pronunciation row stores.
- **judgment**: A model's verdict on one candidate for one input, kept with the model and version that gave it; a new version adds another.
- **kindness**: A fixture word that bears the suffix ness with the stem kind, used to test a WordAffix row, its stem word and its cascades.
- **lexicon**: The attested English entries ingested from the dictionary, and the Pronunciation source value naming transcriptions that came from it.
- **morpheme**: Entity holding one atomic piece of words that is not a discovered affix: a root, circumfix, infix or interfix, with its form, kind and language, unique by those three. Prefixes and suffixes are Affix rows instead.
- **morphemization**: Entities recording how one Word decomposes: a Morphemization row per reading, with ordered parts, or a status of unmorphemized when the source has none.
- **morphological**: The Survey kind that composes discovered affix senses and attested roots into forms English word formation permits, and the value of the survey_kind enum.
- **ness**: The suffix -ness, which ends the unhappiness and kindness fixtures as an Affix of kind suffix.
- **nucleus**: The vowel run, or syllabic consonant, that a syllable is built on; one of the three slots a PhonotacticSegment position is in.
- **occupancy**: Entity linking an attested Word to the Candidate whose form it spells, unique by candidate and word, so both are kept.
- **occupy**: What an attested Word does to a Candidate when its lemma spells the candidate's form; an Occupancy records it.
- **onset**: The consonants that open a syllable before its nucleus; one of the three slots a PhonotacticSegment position is in.
- **phonotactic**: Entities holding what the English pronunciations show of which sounds may sit where in a syllable: segment shares per position and shares of each segment's following one.
- **piece**: One part of a candidate form at its place in word order, either a root Morpheme or an Affix with the sense applied, never both; a CandidatePart row holds one.
- **probability**: The share of a position's, or a preceding segment's, occurrences that one segment accounts for, stored beside the count so a reader needs no division.
- **productivity**: How readily an affix forms new words; a survey parameter that weights or filters affixes by it.
- **pronunciation**: Entity holding one IPA transcription of a Word with its accent and its source, so a dictionary backfill is told apart from a lexicon entry.
- **sempientor**: Domain name of the project that ingests attested English words, senses and pronunciations from a lexicon stream, with pronunciations backfilled from a pronunciation dictionary, and the schema these tables live in.
- **sense**: Entity holding one definition of a Word, with its gloss, examples and zero-based position among the word's senses.
- **similarity**: The cosine closeness of a coinage reading's composed gloss to the nearest existing word's sense, stored as nearest_word_similarity.
- **smallint**: The two-byte Postgres integer type of a Sense position and a Word etymology number, whose values stay small.
- **stem**: What a word is left with once an affix is taken off, kept as letters in the WordAffix stem column; the stem word, when one is spelled the same, is the root a candidate can compose with the affix.
- **substr**: The Postgres function that takes part of a text from a position, which the migration that moved affixes out of morphemes uses to cut the stem of a prefixed lemma when it links existing words to affixes.
- **subvector**: The pgvector function that takes a range of a vector's dimensions; the index uses the first 1024 of each embedding.
- **survey**: Entity recording one run of a kind of gap search with its parameters, unique by kind and parameters, and owning the Candidates it generated.
- **syllable**: The unit a transcription is split into at its stress marks and dots, each holding one nucleus with its onset and coda.
- **typicality**: The 0 to 1 score of the chosen affix sense's share of its morpheme's members, stored on each CoinageReading.
- **un**: The prefix un-, which opens the unhappiness and undoable fixtures as an Affix of kind prefix.
- **unmorphemized**: The Morphemization status of a Word the source does not decompose, recorded with no parts rather than skipped.
- **updatable**: The PostgresqlUpdatableEntity base from @codebase/persistence, which gives each lexicon table its audit columns without soft deletion.
- **verb**: The part of speech of a word naming an action, as a Word fixture's partOfSpeech value and the sense definitions that describe the root an affix attaches to.
- **wiktionary**: The dictionary whose entries and etymologies mark a morpheme or a split as attested, recorded in the in_wiktionary column.

<!-- coinagerie:end -->
