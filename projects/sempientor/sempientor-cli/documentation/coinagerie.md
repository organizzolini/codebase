<!-- coinagerie:start -->

## 🪙 Coinagerie

The words this project uses, regenerated with this project's `coinagerie-check:write` Nx target.

- **affix**: A prefix or suffix that several words share, stored by `discover-affixes` in `affixes` with its word count; the `induce` command discovers its senses from the words that bear it.
- **assay**: The command that runs a survey's candidates through form blocking, attestation and meaning blocking, cheapest first, and stops cleanly when the daily quota is spent.
- **backfill**: The command that reads a local pronunciation dictionary into pronunciations for the words the lexicon gave none, resuming after the last committed batch.
- **biphone**: An adjacent pair of segments in a syllable, with ^ and $ for its edges, whose share the learn-phonotactics command stores per preceding segment.
- **checkpointer**: The `@codebase/inference` service, `CheckpointerService`, that owns the one Postgres saver a project's graphs save their threads with; `GraphRunsService` in `graph-runs.service.ts` compiles every command graph with it so a stopped run can resume.
- **coda**: The consonants that close a syllable, which `--maximum-coda` bounds in the phonotactic survey.
- **coinage**: A definition, written by a person or drafted by the model, recorded for an approved candidate: `review-import` makes one from an approved row that has a definition and `review-define` drafts one for a row that has none.
- **commentary**: The sentence or two a `semant` reading carries on how its morphemes' senses compose into the inferred definition.
- **coordinate**: A sense's position along one named axis, which the reduce command lists per point, with the poles at +1 and -1.
- **corpus**: The word counts a user supplies, which the `load-frequencies` command reads and `assay` attests candidates against.
- **db**: Suffix of the sempientor-db library, which the command line imports for its database connection.
- **dictionary**: The Markdown file the `render-dictionary` command writes, listing every recorded coinage alphabetically with its definition and derivation.
- **dimension**: The length of an embedding vector; the sense embedding column holds 4096, and the embed run refuses any other width.
- **diverge**: To disagree with the dictionary: an affix diverges when its induced senses do not pair off with the dictionary's own glosses, and the `induce` diff reports it.
- **eligible**: The candidates `syntax` could show: those left once the meaning-blocked, and existing words when the dictionary is excluded, are dropped, counted before `--limit` cuts the list.
- **exhaust**: To spend the daily request quota; the embedding run treats it as a clean stop and a rerun resumes from the senses still lacking a vector.
- **funnel**: Similarity search in two steps: the closest 100 senses by the first 1024 dimensions, then a re-rank by cosine on the full vector.
- **gap**: A candidate form no attested word occupies; the survey command reports how many a run leaves.
- **gloss**: The definition text of a word sense, which the probe command prints beside each matching sense.
- **headword**: A word the dictionary lists under one heading, however many coinages are recorded for it; the render command logs how many.
- **induce**: The command that clusters each affix's word senses, defines each cluster with the model and diffs the result against the dictionary's affix entries.
- **induction**: The step that has the model write one definition per affix sense from its attested words and their glosses.
- **ingest**: The command that reads a local lexicon snapshot into the attested words, senses and pronunciations, resuming after the last committed batch.
- **learn**: To count segments and biphones over every phonemic transcription of the stored pronunciations and replace the stored statistics, which the learn-phonotactics command does.
- **letter**: One alphabetic character of a word; `semant` accepts only words made of letters.
- **lexicon**: The Wiktionary-derived dictionary of attested words that `ingest` reads and `backfill-pronunciations` fills the gaps of.
- **morpheme**: One atomic piece of words that is not a discovered affix: a root, circumfix, infix or interfix. Prefixes and suffixes are affixes.
- **morphemization**: One reading of how an ingested word decomposes into ordered morphemes, which the `morphemize` command writes.
- **morphemize**: The command that reads a local lexicon snapshot into the morphemes and attested affixes composing each ingested word, resuming after the last committed batch.
- **morphological**: Of how a word is built from morphemes, as in the morphological readings `semant` explores.
- **mrr**: Mean reciprocal rank: the average over queries of one over the place of the first expected sense in the results, zero when it is absent.
- **nucleus**: The vowel segments at the heart of a syllable, which `--maximum-nucleus` bounds in the phonotactic survey.
- **occupancy**: The record that an attested word occupies a candidate's form; the survey command reports how many a run adds.
- **occupy**: To be an attested word spelled exactly as a candidate form.
- **onset**: The consonants that open a syllable, which `--maximum-onset` bounds in the phonotactic survey.
- **phonotactic**: Describes the survey of sound sequences English phonology permits, scored by how English they sound.
- **pole**: One end of a named axis, given to the reduce command as a probe expression on either side of vs.
- **productivity**: How many attested words realize an affix sense, which the survey command's minimum filters on.
- **pronunciation**: One IPA transcription of a word, from the lexicon or from a backfill.
- **quota**: The daily allowance of free-model requests that the embedding run stops at.
- **rationale**: One sentence from the model on why a candidate's parts were joined for the description, printed under each candidate by `syntax`.
- **recall**: The share of queries whose first or first ten results include an expected sense, reported as recall at one and recall at ten.
- **rescore**: To recompute the scores of a survey's coinage readings once it is composed, as `survey morphological` does after composing them.
- **retrieval**: Finding the expected senses of a query by embedding similarity, which the quality check scores to judge a model.
- **revise**: To replace a recorded coinage's definition with a newer one from a re-imported file, as counted in the import log.
- **semant**: The command that says what a word means, from its dictionary definitions or inferred from its morphemes, printed as Markdown or JSON.
- **sempientor**: Domain name of the project that ingests attested English words, senses and pronunciations from a lexicon stream, with pronunciations backfilled from a pronunciation dictionary, and the prefix of the sempientor-cli command application.
- **sense**: One definition of an attested word, with its examples.
- **similarity**: Cosine similarity of a matched sense to the description, shown beside each part of a `syntax` candidate; 1 is the same direction.
- **sound**: A candidate's wordlikeness mapped to between 0 and 1 and shown by `syntax`; approximate, since it scores the parts' pronunciations joined end to end.
- **stem**: What a word is left with once an affix is cut off, as letters; `discover-affixes` stores it with each word's link to the affix.
- **survey**: The command that records which candidate forms are occupied and which are gaps, composed from induced affix senses or enumerated as monosyllables.
- **synthesis**: What the model infers for one reading in `semant`: a primary definition, alternatives, a part of speech and commentary.
- **transcription**: One phonemic IPA string of an English word, which the learn-phonotactics command counts once per lemma and logs as learned or skipped.
- **unattempted**: Approved candidates a definition run took but never sent to the model because the daily quota ended it first, shown in the test's summary.
- **unattested**: Describes an enumerated sound sequence that no English word is pronounced as, which the phonotactic survey records as a gap.
- **unjudged**: Counts the candidates the judge's reply left pending, which the next `assay` run takes again.
- **unmorphemized**: Describes a word whose etymology templates state no decomposition, recorded by `morphemize` with no parts.
- **unproductive**: Describes an affix sense with fewer members than the minimum productivity, which the survey leaves out and counts.
- **unsearched**: Counts the candidates whose description found no embedded sense to compare, left pending and never judged.
- **unseen**: Counts the segments and pairs of a sequence that the corpus never shows, which the survey logs beside its score.

<!-- coinagerie:end -->
