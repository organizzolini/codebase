<!-- coinagerie:start -->

## 🪙 Coinagerie

The words this project uses, regenerated with this project's `coinagerie-measure:write` Nx target.

- **affix**: A prefix or suffix that several words share, stored as a `morphemes` row whose `word_count` is its number of real splits; `discover-affixes` finds it, and `induce` discovers its senses from the words that bear it.
- **assay**: Judging a survey's coinages a wave at a time, each wave through three resumable phases: embed the composed gloss, place it against the nearest existing word, then have the model rate it.
- **backfill**: The command that reads a local pronunciation dictionary into pronunciations for the words the lexicon gave none, resuming after the last committed batch.
- **biphone**: An adjacent pair of segments in a syllable, with ^ and $ for its edges, whose share the learn-phonotactics command stores per preceding segment.
- **checkpointer**: The `@codebase/inference` service, `CheckpointerService`, that owns the one Postgres saver a project's graphs save their threads with; `GraphRunsService` in `graph-runs.service.ts` compiles every command graph with it so a stopped run can resume.
- **coda**: The consonants that close a syllable, which `--maximum-coda` bounds in the phonotactic survey.
- **coinage**: One stored composed form, a row of `coinages`, as against the in-memory `Reading` composition forms first: a spelling built from morphemes, with its parts, score and flags. It may already be a word, which `word_id` and `new_sense` say, and once reviewed it carries the definition a person approved.
- **commentary**: The sentence or two a `semant` reading carries on how its morphemes' senses compose into the inferred definition.
- **coordinate**: A sense's position along one named axis, which the reduce command lists per point, with the poles at +1 and -1.
- **corpus**: The word counts a user supplies, loaded into `corpus_frequencies` for each base word's familiarity term in a reading's score.
- **db**: Suffix of the sempientor-db library, which the command line imports for its database connection.
- **dictionary**: The Markdown file the `render-dictionary` command writes, listing every recorded coinage alphabetically with its definition and derivation.
- **dimension**: The length of an embedding vector; the sense embedding column holds 4096, and the embed run refuses any other width.
- **diverge**: To disagree with the dictionary: an affix diverges when its induced senses do not pair off with the dictionary's own glosses, and the `induce` diff reports it.
- **eligible**: The candidates `syntax` could show: those left once the meaning-blocked, and existing words when the dictionary is excluded, are dropped, counted before `--limit` cuts the list.
- **exhaust**: To spend the daily request quota; the embedding run treats it as a clean stop and a rerun resumes from the senses still lacking a vector.
- **funnel**: Similarity search in two steps: the closest 100 senses by the first 1024 dimensions, then a re-rank by cosine on the full vector.
- **gap**: A form or meaning no word occupies, which a survey records: a sound sequence in `phonotactic_gaps`, or an empty cell of a reduced meaning space in `semantic_gaps`.
- **gloss**: The definition text of a word sense, which the probe command prints beside each matching sense.
- **headword**: A word the dictionary lists under one heading, however many coinages are recorded for it; the render command logs how many.
- **induce**: The command that clusters each affix's word senses, defines each cluster with the model and diffs the result against the dictionary's affix entries.
- **induction**: The step that has the model write one definition per affix sense from its attested words and their glosses.
- **ingest**: The command that reads a local lexicon snapshot into the attested words, senses and pronunciations, resuming after the last committed batch.
- **learn**: To count segments and biphones over every phonemic transcription of the stored pronunciations and replace the stored statistics, which the learn-phonotactics command does.
- **letter**: One alphabetic character of a word; `semant` accepts only words made of letters.
- **lexicon**: The Wiktionary-derived dictionary of attested words that `ingest` reads and `backfill-pronunciations` fills the gaps of.
- **morpheme**: One atomic piece of words that is not a discovered affix: a root, circumfix, infix or interfix. Prefixes and suffixes are affixes.
- **morphemize**: The command that reads a local lexicon snapshot's etymology templates into each ingested word's splits, resuming after the last committed batch when an earlier run was interrupted.
- **morphological**: Of how a word is built from morphemes, as in the morphological readings `semant` explores.
- **mrr**: Mean reciprocal rank: the average over queries of one over the place of the first expected sense in the results, zero when it is absent.
- **nucleus**: The vowel segments at the heart of a syllable, which `--maximum-nucleus` bounds in the phonotactic survey.
- **occupy**: To be an attested word whose pronunciation is a phonotactic gap's sound sequence; `survey phonotactic` links the lowest-id such word to the gap as its `word_id`.
- **onset**: The consonants that open a syllable, which `--maximum-onset` bounds in the phonotactic survey.
- **phase**: One of the four steps of an assay, picking a wave and then embedding, placing and judging it, which a resumed run continues in.
- **phonotactic**: Describes the survey of sound sequences English phonology permits, scored by how English they sound.
- **pole**: One end of a named axis, given to the reduce command as a probe expression on either side of vs.
- **productivity**: How many attested words realize an affix sense, which the survey command's minimum filters on.
- **pronunciation**: One IPA transcription of a word, from the lexicon or from a backfill.
- **quota**: The daily allowance of free-model requests that the embedding run stops at.
- **rationale**: One sentence from the model on why a candidate's parts were joined for the description, printed under each candidate by `syntax`.
- **recall**: The share of queries whose first or first ten results include an expected sense, reported as recall at one and recall at ten.
- **rescore**: To recompute the scores of a survey's coinage readings once it is composed, as `survey morphological` does after composing them.
- **retrieval**: Finding the expected senses of a query by embedding similarity, which the quality check scores to judge a model.
- **semant**: The command that says what a word means, from its dictionary definitions or inferred from its morphemes, printed as Markdown or JSON.
- **sempientor**: Domain name of the project that ingests attested English words, senses and pronunciations from a lexicon stream, with pronunciations backfilled from a pronunciation dictionary, and the prefix of the sempientor-cli command application.
- **sense**: One definition of an attested word, with its examples.
- **similarity**: Cosine similarity of a matched sense to the description, shown beside each part of a `syntax` candidate; 1 is the same direction.
- **stem**: What a word is left with once a prefix or suffix is cut off, as letters. A suffix's stem is restored by spelling (a silent `e` put back, an undoubled consonant, a final `y` for `i`), and a split is real only where the restored stem is an attested root morpheme.
- **survey**: One run of a kind of gap search under the parameters it recorded: a morphological survey composes readings, a phonotactic or semantic one records gaps.
- **synthesis**: What the model infers for one reading in `semant`: a primary definition, alternatives, a part of speech and commentary.
- **transcription**: One phonemic IPA string of an English word, which the learn-phonotactics command counts once per lemma and logs as learned or skipped.
- **unattested**: Describes an enumerated sound sequence that no English word is pronounced as, which the phonotactic survey records as a gap.
- **unmorphemized**: Describes a word whose etymology templates state no decomposition; `morphemize` writes no record for it, so it has no split and looks unprocessed.
- **unrated**: Counts the readings a judge's reply left without a rating, which the run does not offer again.
- **unseen**: Counts the segments and pairs of a sequence that the corpus never shows, which the survey logs beside its score.

<!-- coinagerie:end -->
