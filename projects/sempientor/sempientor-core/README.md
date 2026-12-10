## Ingestion

`SempientorIngestionService` reads a lexicon stream, one kaikki.org JSON entry per line, into the `words`, `senses` and `pronunciations` tables. Only English entries are kept; a line that is not an entry is counted and skipped.

- `ingest({ identity, stream })` takes any stream of bytes or text, so a run never needs the network. `ingestFile(path)` names a local snapshot by its file name and size.
- Lines are read by `ResumableLinesService`, shared with the backfill: batches each commit in one transaction that also moves the stream's checkpoint in `ingestion_checkpoints`. After an interruption a rerun skips the committed lines, and a finished stream is not written twice.
- A word is keyed by language, lemma, part of speech and etymology number (0 when unnumbered); when two entries share a key the later one wins. A rerun prunes the senses and `lexicon` pronunciations the entry no longer has, and leaves pronunciations from other sources alone.

The integration test runs it against the genuine slice of the extract in [testing/fixtures](testing/fixtures/README.md).

## Pronunciation backfill

`SempientorPronunciationBackfillService` reads a pronunciation dictionary stream (the CMU Pronouncing Dictionary: `word PH1 PH2 …`, ARPAbet with stress digits, `;;;` comments, `word(2)` alternates) and adds a `pronunciation-dictionary` row to the English words that have no `lexicon` pronunciation.

- `backfill({ identity, stream })` and `backfillFile(path)` mirror ingestion and go through the same `ResumableLinesService`, keeping their checkpoints in `ingestion_checkpoints` under a `pronunciation-dictionary:` name, so a run resumes after its last committed batch and a finished stream is not written twice.
- An entry matches every English word row whose lemma equals its spelling, ignoring case: the dictionary has no part of speech or etymology. A matched row that already has a lexicon pronunciation is skipped; every other one gets each alternate as its own row.
- ARPAbet is converted to General American IPA between slashes, so the rows compare with the lexicon's: stress becomes `ˈ` or `ˌ` before the syllable, syllables break with `.` after the longest legal onset, an unstressed `AH` is `ə` and an unstressed `ER` is `ɚ`. Accent is empty.
- Backfilled rows survive a lexicon re-ingest, which prunes only `lexicon` rows, and are not removed when the lexicon later gains its own pronunciation for the word.
- The backfill is keyed by the dictionary stream: rerunning a finished file after a newer lexicon ingest backfills nothing until the file changes name or size.
- `pronunciationsWritten` counts upserts issued, so a rerun under a new stream name reports rows that already exist.

The integration test runs it over the ingestion fixture lexicon and the genuine slice of that dictionary in [testing/fixtures](testing/fixtures/README.md).

## Phonotactic learning

`SempientorLearnPhonotacticsService` (in `pronunciation-backfill/modules/learn-phonotactics`, since the module folder is at its breadth limit) learns English phonotactics from the stored pronunciations rather than from written rules. Import `SempientorLearnPhonotacticsModule`; it reads and writes only the database and never calls the model.

- `learnPhonotactics()` reads every distinct phonemic (`/…/`) transcription of an English word, from the lexicon and the backfill alike, and counts each lemma once per transcription however many parts of speech share it. Phonetic (`[…]`) transcriptions are not read.
- A transcription is split at its stress marks and dots into syllables, each with an onset, a nucleus and a coda. Adjacent vowels with no dot (`/ɹiəl/`, `/laɪən/`) merge into one multi-vowel nucleus and are learned as one syllable. One that is optional (`(ɪ)`), partial (`ɛn-`) or has a consonant between vowels with no dot is skipped and counted in `wordTranscriptionsSkipped`, which under-represents polysyllabic statistics. The backfill's conversion always writes the breaks.
- It stores two tables. `phonotactic_segments` holds, for each syllable slot and position within the slot, how often each segment sits there and its share of that position. `phonotactic_biphones` holds each adjacent segment pair within a syllable, with `^` before the first segment and `$` after the last, and the pair's share of its preceding segment's pairs. The shares at one position, and per preceding segment, sum to one.
- Diphthongs are two segments in the nucleus, `tʃ` and `dʒ` are one segment, and a length mark stays with its vowel. Counts are by syllable, so medial and final syllables of a long word count like a monosyllable.
- A run reads one snapshot and replaces the stored statistics in one transaction: unchanged rows are not touched, so a rerun reports `rowsChanged: 0`, and rows the corpus no longer supports are deleted. Nothing is smoothed: an unseen segment or pair has no row, and the scorer decides how to treat it.
- Do not run `learn-phonotactics` concurrently with itself or with a survey: a run is one `REPEATABLE READ` transaction that can fail to serialize against another, and a survey loads its model before its own transaction. Real-corpus enumeration size and run time are unmeasured; measure once before relying on the survey defaults.

The integration test counts a four-word subset of the CMU dictionary by hand, learns from the fixture lexicon's own transcriptions, and checks that every position and preceding segment sums to one.

## Wordlikeness scoring

`SempientorScoreWordlikenessService.loadModel()` (in `pronunciation-backfill/modules/score-wordlikeness`) reads `phonotactic_segments` and `phonotactic_biphones` into an in-memory model, and fails when nothing is learned. `scoreSempientorTranscription(model, "/ˈkæt/")` and `scoreSempientorSyllables(model, syllables)` are pure functions of that model, unit tested directly with no database: the one named exception to the command seam.

- A transcription is split by the learner's own parser, so a candidate lands on the same syllable slots, positions and `^`/`$` pairs as the corpus, after NFD normalisation. An empty one or one without slashes is a `ZodError`; one the parser cannot split is a `RangeError`.
- The result has `logProbability`, `score` and `unseen`. `logProbability` is the mean log probability of the positioned segments averaged with the mean of the pairs, so length alone does not move it. `score` is its exponential, between 0 and 1, and only compares scores of one model.
- Nothing is smoothed in storage, so an unseen segment or pair is scored at the model's floor and counted in `unseen`. The floor is `SEMPIENTOR_WORDLIKENESS_FLOOR` (one in a million), or the `{ floor }` given to `buildSempientorWordlikenessModel`, whichever is lower, and never more than half the rarest seen probability, so an unseen event cannot outscore a seen one on any corpus; `model.floor` is the value used. The score stays graded: more unseen events lower it, never to zero.
- Weighting the segment mean and the pair mean equally is a convention, not something the corpus supports.
- Known limit: the statistics count every syllable of every word alike, so a stressed monosyllable is scored against distributions diluted by unstressed schwa-bearing syllables.

## Phonotactic survey

`SempientorSurveyPhonotacticService` (in `pronunciation-backfill/modules/score-wordlikeness/modules/survey-phonotactic`) surveys monosyllables: it enumerates the sound sequences the learned statistics permit, scores each with the wordlikeness model, and records them as candidates of a survey in the existing `surveys`, `candidates` and `occupancies` tables, none of which it alters. It needs `learnPhonotactics` run first (the CLI's `learn-phonotactics` command; the survey fails, naming it, when nothing is learned, and never learns on demand), and never calls a hosted model.

- `surveyPhonotactic({ minimumCount, maximumOnset, maximumNucleus, maximumCoda, limit })` enumerates every onset, nucleus and coda whose segments the corpus shows at that position at least `minimumCount` times (default 5, untuned), whose adjacent pairs, `^` and `$` included, it shows as often, and whose slots fit the bounds (defaults 3, 2, 3). Segments are the learner's, so a diphthong is two nucleus segments.
- A sequence is attested when an English word has a single-syllable phonemic transcription equal to it, stress marks aside, from the lexicon or the backfill. A transcription that parses as one syllable occupies a monosyllable, which includes a vowel-only polysyllable with no break between its vowels (such as `/ɹiəl/`); other polysyllables never do. A transcription the parser rejects (an optional segment such as `(ɪ)`, a partial form, a consonant between vowels with no break) occupies nothing, so an attested monosyllable whose only transcription is rejected can be reported as a gap; `occupantsSkipped` counts the distinct English transcriptions rejected. Every attested sequence the bounds allow is recorded and linked to its words through `occupancies`, one link per word row as in the morphological survey; every unattested one is a gap.
- Gaps are ranked by wordlikeness score, ties by form, and only the highest `limit` (default 10000) are recorded; `truncated` says some were left out. Occupied sequences are not capped. The candidate `form` is the sequence as a slashed transcription (`/kæt/`), which no spelling can equal, so no `candidate_parts` rows exist.
- The score has no column: it is returned in `gaps`, not stored. Rescore any stored form with `scoreSempientorTranscription`.
- The survey table's `survey_kind` enum has only `morphological`, and the tables stay unaltered, so a phonotactic survey is stored under that kind with `"survey": "phonotactic"` in its parameters, which is what tells the two apart. The parameters are the bounds with their defaults filled in, so a rerun under the same bounds finds the same survey and adds only what it lacks; a rerun after the corpus changes can add candidates but never removes one. Every filter on survey kind must also test the marker, because a phonotactic survey reads as `morphological`; `limit` is a parameter too, so a different cap is a different survey.
- `assaySurvey` refuses a phonotactic survey with a clear error before recording anything: form blocking compares spellings, attestation looks up spellings in a corpus, and meaning blocking asks a model about a spelling, so none judges a sound sequence.
- Known limits: the statistics are English only and count every syllable alike (see the limit above), so the ranking favours sequences resembling reduced syllables; enumeration is bounded by what the corpus shows, so an attested monosyllable with a rare segment or a longer cluster is neither enumerated nor recorded; affix and other non-lemma rows with a pronunciation occupy sequences like any word.

## Morphemization

`SempientorMorphemizeService` reads the same lexicon stream again, because the `words` rows keep only the etymology text, and links each ingested word to the morphemes its structured etymology templates state. It matches an entry to its word by language, lemma, part of speech and etymology number.

- `morphemize({ identity, stream })` and `morphemizeFile(path)` go through `ResumableLinesService` under a `morphemization:` checkpoint name.
- Read: `affix`, `prefix`, `suffix`, `compound`, `confix`, `infix` and `circumfix`, written out or by their short names, directly or through the `ety` shorthand, and only in the entry's own language. Each distinct decomposition is one alternative reading of the word.
- Not read: `blend` and `clipping`, whose pieces are fragments and not morphemes, and every other template. A word with no decomposition is recorded as unmorphemized, with no parts.
- Kinds are only what the template gives (hyphens on an `affix` or `compound` piece, the position in a `prefix`, `suffix` or `confix`, the template name for `infix` and `circumfix`); every other piece is a `root`.
- A rerun replaces changed readings and removes the parts and readings a decomposition no longer has. A morpheme is keyed by language, form and kind, so a reclassified form is a new row; the old row is deleted once no part uses it.
- A word ingested after a morphemize run is skipped by a rerun of the same stream identity (its file name and size), so rerun under a new file name or size after ingesting more words.

## Model

Inject the model contract with `@Inject(SEMPIENTOR_MODEL)`. `SempientorModelModule`
binds it to OpenRouter through `@codebase/inference`; it reads
`OPENROUTER_EMBEDDING_MODEL` on first use, so importing it never fails at boot,
and a missing variable throws a `ZodError` at the first `embed` or
`embeddingModel` read. A consumer's config module needs the OpenRouter variables
only when it embeds (optional in the environment schema). Tests bind
`SempientorDeterministicModelModule.register()`, which replays captures keyed by
prompt alone and does not enforce the 500-text slice rule `embed` documents.

The contract also names what generates, `generationModel` and `generationVersion`, to record beside generated text. `SempientorModelModule` reads `generationModel` from `OPENROUTER_MODEL` on first use (a `ZodError` when unset); the deterministic model reports `deterministic/replay`.

## Embedding

`SempientorEmbedSensesService` embeds each sense from `word (part of speech): gloss` into `senses.embedding`, a `halfvec(4096)`, through the model contract, and records the model, dimensions and implementation beside it. Import `SempientorEmbedSensesModule`, which binds the contract to OpenRouter through `SempientorModelModule`. The implementation label is recorded for audit only: skipping and resuming look at the model and dimensions, so changing the label re-embeds nothing.

- `embedSenses({ batchSize, dimensions })` takes the senses lacking an embedding, or whose stored `embedding_model` or `embedding_dimensions` differs from the configured ones, in id order, and sends at most 500 per request (the default), writing each batch in one statement before sending the next. A replaced model re-embeds only the rows it produced.
- It resumes without a checkpoint row: a written sense stops matching the selection, so an interrupted run, a failed batch or a spent quota is followed by a rerun that takes what is left. `ingestion_checkpoints` keys a line stream; this run has none.
- `DailyQuotaExhaustedError` ends the run with `quotaExhausted: true` and no error; any other failure propagates after the batches already written.
- The column is 4096 wide, so `dimensions` other than 4096, or a model returning another width, throws `SempientorEmbeddingWidthError` before anything is stored.

The integration test embeds the genuine senses of the ingestion fixture with the deterministic model, in a real Postgres with pgvector.

## Affix sense clustering

`SempientorClusterAffixSensesService` discovers an affix's distinct senses from the words that bear it. For an affix it takes every embedded sense of every word with a morphemization part of that morpheme, clusters them by cosine similarity, and stores each cluster as a `morpheme_senses` row, recording which cluster each occurrence of the affix realizes in `morpheme_sense_members`. Import `SempientorClusterAffixSensesModule`; it needs only the database and never calls the model, so unlike the embedding modules it needs no OpenRouter variable.

- `clusterAffixSenses({ form, kind, language, limit, minimumWords, threshold, embeddingModel })` names an affix by form and kind, or takes the most attested affixes (prefix, suffix, circumfix, infix, interfix) up to `limit`, 100 by default. Each affix is one transaction, so an interrupted run keeps the affixes it finished and a rerun recomputes the rest.
- Only senses embedded by one model take part, with 4096 dimensions. Pass `embeddingModel` explicitly in production. Without it the affix must have exactly one embedding model, width and version across its senses; if they differ (a re-embed in progress) the affix is skipped, untouched, with `skipReason: "mixed-embeddings"`. Each affix run takes a transaction-scoped advisory lock on its morpheme, so concurrent runs serialize.
- The clustering compares the first 1024 dimensions, as the HNSW index does, normalized to unit length (the prefix is a valid summary only for Matryoshka-style models). A leader pass in sense id order opens a cluster for a sense whose cosine to every centroid is below `threshold` (0.7 by default, an untuned starting value, not calibrated on real embeddings); senses are then moved to their nearest centroid until none moves, and the closest pair of centroids at or above the threshold merges, repeating until none is. A pair exactly at the threshold merges. Ties go to the lowest cluster, so the same data always gives the same clusters. The dominant cost is each merge recomputing the centroids and searching every pair of clusters, about merges times clusters squared times dimensions, and an affix's embedded senses are all held in memory in one transaction. A few thousand senses per affix is practical; split or sample a larger one first.
- A cluster must hold senses of at least `minimumWords` different words (2 by default), and after each occurrence is assigned it must hold at least that many distinct assigned words. A cluster below that is dropped, the one with the fewest assigned words first (the later on a tie), its occurrences are assigned again, and this repeats until every kept cluster passes. Dropped clusters are counted in the summary as `droppedForWords` (before assignment) and `droppedForAssignment` (after), and their senses count in `outlierSenses`; a genuine minority sense that no word's majority chooses is therefore reported, not stored.
- Each occurrence goes to exactly one cluster: the one holding most of its word's senses, ties to the cluster of the word's earliest sense. A word whose senses are all outliers (in no kept cluster) goes to the cluster whose centroid is nearest to any of its senses. Both record the word sense chosen, the one nearest the cluster's centroid, in `morpheme_sense_members.word_sense_id`. An occurrence whose word has no embedded sense, or an affix with no kept cluster, stays unassigned and counts in `unassignedParts`; a cluster no occurrence chose is dropped.
- Positions order the stored senses by descending word count, then smallest sense id, from 0. A rerun rewrites the affix's whole set in one transaction: a stored sense whose occurrences are exactly a new cluster's occurrences keeps its row, its induced definition and its provenance (moving to the cluster's position if that changed); every other stored sense is deleted and replaced, so a changed cluster starts with no definition and positions above the new count disappear. Identity is the exact set of occurrences: moving one occurrence into or out of a cluster discards its induced definition, which the definition task re-induces.
- An affix with no embedded senses is skipped and left as it was.

The integration test clusters genuine Wiktionary entries of `un-` (Wiktionary labels its negative and reversive uses) and `-er`, in a real Postgres with pgvector. Deterministic hash embeddings have no semantic structure, so the test places each real sense at a hand-built vector along a chosen direction; the vectors are test inputs, and the pure clustering function is unit-tested directly. A real model's clusters are not yet validated against the dictionary's own affix entries.

## Induced definitions

`SempientorInduceDefinitionsService` writes a definition for each affix sense, so a reader sees what the sense means without inferring it from examples. Import `SempientorInduceDefinitionsModule`, which binds the contract to OpenRouter through `SempientorModelModule`; it reads `OPENROUTER_MODEL` on first use, and only when a sense needs a definition.

- `induceDefinitions({ form, kind, language, limit, force, exampleWords })` takes the `morpheme_senses` with no definition, affix by affix in position order, or all of an affix's senses when `force` is set. `limit` caps the senses defined in one run; `exampleWords` (12 by default) caps the words shown for a sense.
- The prompt names the affix and its kind and lists up to `exampleWords` of the sense's attested words, ordered by occurrence count and then lemma, which for words with one occurrence each (nearly all) is alphabetical, each with the dictionary gloss of the word sense that placed it in the cluster (`word_sense_id`; up to three if its occurrences used several), cut to 120 characters. The same evidence gives the same prompt text.
- The model returns `{ definition }`, which is trimmed and must be non-empty and at most 200 characters. An empty, whitespace or overlong definition, or an answer that does not fit the schema, is counted in `failures` with its reason and never stored; so is a sense with no attested words, which is not sent to the model. The sense is tried again on the next run.
- Each definition is written in one guarded statement (`where definition is null`, unless forced) with `induced_model` and `induced_version`, the contract's `generationModel` and `generationVersion` plus `+prompt-2`, the prompt's own version, so a prompt edit is detectable. A sense another run defined meanwhile, or a re-cluster deleted, counts in `skipped`, not `induced`. A run is resumable and idempotent: a sense with a definition is skipped and counted in `skipped`. When the daily quota is spent the run stops, keeps what it wrote and reports `quotaExhausted`.
- Definitions survive a re-cluster only while the sense's occurrences are unchanged (see above). The `induce` command runs it after clustering (see the CLI README).

The integration test induces definitions for the two `un-` clusters of the clustering test, in a real Postgres, with the deterministic model replaying responses keyed by the exact prompts; it never reaches OpenRouter.

## Affix sense diff

`SempientorDiffAffixSensesService` (in `induce-definitions/modules/diff-affix-senses`, since the module folder is at its breadth limit) compares each induced affix's senses with the glosses of the dictionary's own entries for it, so agreement validates the method and disagreement is visible. It reads only; it never calls the model, so import `SempientorDiffAffixSensesModule` without any OpenRouter variable.

- `diffAffixSenses({ form, kind, language })` reports every affix that has induced senses. The dictionary side is the glosses of the words whose lemma, with hyphens stripped, is the affix's form and whose part of speech is its kind, in etymology then sense order.
- Agreement is the share of content words two texts have in common (lowercase words of three letters or more, minus a short stop list); a pair agrees at 0.2 or more. Pairs are taken strongest first, each induced sense and each gloss once, ties to the earlier one. The threshold and word lists are untuned.
- Each affix reports its `matches`, the `unmatchedInduced` definitions, the `unmatchedDictionary` glosses and the induced senses with no definition yet, which are left out of the comparison. It `diverges` unless everything pairs off, so a dictionary that splits senses more finely than the clusters always diverges; the count of each side shows by how much. An affix with no dictionary entry diverges with every induced definition unmatched; a dictionary affix with no induced senses is not reported.

The integration test induces the two `un-` senses of the clustering test, writes their definitions, and diffs them against the three genuine dictionary entries for `un-` (eight glosses) in a real Postgres.

## Candidate composition

`SempientorComposeCandidatesService` writes the candidates of a morphological survey: each prefix or suffix sense is applied to the attested roots whose part of speech it selects.

- `composeCandidates({ language, form, maximumDepth, minimumProductivity, maximumCandidatesPerSense })` finds or creates the survey by its parameters (`jsonb`, so key order does not matter), then writes a `candidates` row and one `candidate_parts` row per morpheme of each form (two at depth one, up to depth plus one at depth four). Each affix part carries the specific `sense_id`; the root part carries none.
- A sense selects the parts of speech of the roots in its members' two-morpheme words, and produces the parts of speech of those words. Both come from the members, never from a table; a sense with no such root is skipped. Only prefixes and suffixes compose; free compounding is excluded.
- A form is one candidate with one derivation: the first reached, going through senses heaviest first (most members), then lowest position, then morpheme id. A rerun adds only forms the survey lacks and never rewrites one.
- Composition is bounded three ways, and the survey records all three (with the language and form) as its parameters, so a different bound is a different survey. `maximumDepth` (default 1, at most 4) caps the affixes a form carries: depth one applies senses to roots, and each deeper depth applies them to the forms the last depth reached whose part of speech (the `produces` of the last affix) the sense selects. `minimumProductivity` (default 1, untuned) leaves out senses with fewer members, so rare specialist affixes do not flood the corpus. `maximumCandidatesPerSense` (default 50000) caps the bases one sense uses, in form order, and reports `truncated`. A form reached at several depths keeps its shallowest derivation. A `form` filter restricts stacking too: only that affix is applied, at every depth.
- Spelling is concatenation, except that a suffix beginning with a vowel drops a base's silent final `e` and one beginning with anything but `i` turns a consonant plus `y` into `i`.
- An attested word occupies a candidate when its `lemma` equals the form exactly (case-sensitive) in the same language; every homograph, whatever its part of speech, gets an `occupancies` row, and the candidate stays a candidate. Links are re-synced across all the survey's candidates on every run, so a word ingested later links on the next run and a deleted word's link cascades away, leaving a gap. `candidatesOccupied` and `candidatesGap` are survey totals after the run; `occupanciesCreated` is the run's delta.
- Limits to know: the default `minimumProductivity` of 1 is untuned, and rare affixes can flood a survey until it is raised. At depth two or more the previous depth's frontier is held in memory (senses times the cap). Occupancy matches on `lemma` with no index on it, so at full lexicon scale the join is a scan of `words`; add an index if it shows in a plan.
- Re-clustering invalidates surveys: deleting a sense sets the affix part's `sense_id` to null (`SET NULL`), so those candidates no longer record the sense that composed them. Delete the survey and rerun it.

The integration test runs it over the genuine `un-` and `-er` words and their roots in [testing/fixtures](testing/fixtures/README.md).

`SempientorAssayCandidatesService` records the verdicts of deterministic assays on the candidate. `SempientorAssaySurveyService` calls it, and the `assay` command runs that.

- `candidates.form_verdict` and `candidates.attestation_verdict` hold `failed` or `passed`; null means not yet assayed. A failed candidate is kept.
- `assayFormBlocking(surveyId)` is the only writer of `form_verdict`, derived from `occupancies`; rerunning it revises verdicts as occupancies change. `recordVerdicts` accepts only the attestation assay, and rejects a batch that names a candidate twice.
- `narrowCandidates({ surveyId, form, attestation, limit })` filters by verdict, with `pending` meaning null, in form order. The index `(survey_id, form_verdict, attestation_verdict, form)` reads form order and stops at the limit only when both verdicts are filtered. A form-only or attestation-only filter is not index-ordered: the index serves the filter and the matches are sorted.

`recordVerdicts` also takes an optional `source` (`lexicon`, `corpus` or `both`) on a failed attestation, kept in `candidates.attestation_source`: the record of what the candidate failed. Recording a failure without a source, or a pass, clears it. A source on a pass is refused.

`SempientorAttestCandidatesService` (nested under it) assays whether a candidate is already a word, and loads the corpus it assays against; the `assay` and `load-frequencies` commands call it. It calls neither a model nor the network.

- **The corpus is an input.** There is no corpus in the repository and none is downloaded. `loadFrequenciesFile({ path, language })` reads a user-supplied file of `word<TAB>count` lines into `corpus_frequencies`, through `ResumableLinesService` under a `corpus-frequencies:` checkpoint (a finished file is not read twice; a new file name or size reloads). A word is keyed by language and spelling as the corpus writes it, so a reload overwrites a changed count and a repeated word in one batch keeps the last count. A line that is not a word, one tab and a whole count is counted as malformed and skipped. The corpus is derived data and stays out of version control.
- `attestCandidates({ surveyId, minimumOccurrences, batchSize })` takes the survey's pending candidates (null `attestation_verdict`) in id order, `batchSize` (10,000) at a time, and looks each form up set-based in SQL in two sources. The lexicon: a word of the survey's language (its `language` parameter, `en` if absent) whose lemma equals the form ignoring case. The corpus: a row of that language whose word equals the form ignoring case and whose count is at least `minimumOccurrences` (default 1, so every corpus row counts). The floor applies per spelling: rows that differ only in case are not summed. A form either source attests is recorded `failed` with its source, and any other `passed`, through `recordVerdicts`. It returns counts of the candidates it assayed: `passed`, `lexiconOnly`, `corpusOnly` and `both`.
- It is resumable and idempotent: only pending candidates are assayed, so a rerun after an interruption continues, and a finished survey assays nothing. A verdict is never revised: a corpus loaded later does not change a candidate already assayed. Clear its `attestation_verdict` to assay it again.
- It is cheap before expensive: occupancy is exact and case-sensitive, attestation also matches case-insensitively, and neither calls a model.
- Selecting the pending candidates is served by the partial index `candidates_survey_attestation_pending` on `(survey_id, id) where attestation_verdict is null`, so each batch reads only not yet assayed rows instead of scanning the survey, and the index shrinks as verdicts land.
- No index serves the case-insensitive lookups: TypeORM cannot keep an expression index, so each batch scans `words` and the language's corpus rows once. Raise `batchSize` for a big survey rather than run many small batches.
- **Known blind spot: recent coinages.** Expect the attestation assay to miss them. An open frequency corpus has an occurrence floor, so the rare first uses that matter most are not in it and a coinage passes. The `minimumOccurrences` floor only filters further; it cannot recover what the corpus left out. A `passed` attestation means no source knew the word, not that nobody has used it.

The integration tests run them over the fixture lexicon and a corpus of genuine counts derived from its glosses (see [testing/fixtures](testing/fixtures/README.md)); the corpus is tiny, a stand-in for the large one a user supplies. Their synthetic lines are marked as such in the test.

`SempientorModelVerdictsService` (nested under it) records the verdicts of the probabilistic meaning assay as their own records, because a model's answer cannot be recomputed. It never calls a model; `SempientorBlockMeaningService` writes it.

- A record carries the model, its version, a base64url SHA-256 of the judged input and the time. A rerun of the same (candidate, model, version, input) adds nothing, so a `recordVerdicts` count of 0 means already recorded, not that the new verdict agrees with the stored one. A new model version, or a new input, adds a record and nothing is overwritten. Batches are not transactional, but a rerun is safe.
- A batch that repeats a (candidate, input) pair is refused: its conflict key would collide inside one statement. An unknown candidate fails on the foreign key and the error surfaces unchanged.
- `latestVerdicts` takes the newest record by time, then id (uuidv7, so insertion order), across every model and version: a late rerun of an older version overrides a newer one, and within one batch the later row wins.
- `pendingCandidates` offers only candidates both deterministic assays passed (a null verdict is not a pass), in form order, that the given model and version, or any model if none is given, has not judged.

`SempientorBlockMeaningService` (nested under it) assays whether a different word already carries a candidate's meaning. `SempientorAssaySurveyService` pages it and the `assay` command runs that.

- A candidate has no sense, so `describeCandidates` builds its description from its parts in word order: an affix is its hyphenated form and its induced definition, a root is its form and the first three glosses of the words spelled as it. The text is the same for the same parts, so it can be embedded again.
- `blockMeaning({ surveyId, limit, afterForm, neighbors, embedBatchSize, judgeBatchSize })` takes up to `limit` (500, at most 10,000) candidates that both deterministic assays passed and the configured judge has not yet judged, in form order and after `afterForm` if given. It embeds their descriptions in requests of at most `embedBatchSize` (500) with the model and width of the senses, finds each one's `neighbors` (5, at most 50) nearest senses through the similarity funnel, and sends the judge `judgeBatchSize` (10) candidates per request, each in its own `<candidate>` tag with its numbered senses. Text from the lexicon is flattened to one line with angle brackets removed, and the instructions say that everything inside a tag is data.
- A candidate's own roots are no blocker: the funnel is asked for 20 more senses than `neighbors`, and senses of words spelled as one of the candidate's roots are dropped before the first `neighbors` are kept. A root's glosses are not limited to the part of speech the affix selects, because the candidate does not store it.
- The judge answers, as structured output, which listed senses carry the candidate's meaning, not a related one. The reply is read leniently: an entry that does not fit, names an unknown candidate or a sense that was not listed, or repeats a candidate is ignored, so that candidate alone stays unjudged. A reply that fits no schema leaves its whole group unjudged; any other error surfaces, except a spent daily quota (below). No sense passes the candidate and any fails it, recorded in `model_verdicts` as the `meaning` assay with the judge's model and version and a hash of the instructions and exactly what it was shown. A changed prompt therefore hashes differently, but only a new model or version makes candidates pending again. `candidates.form_verdict` and `attestation_verdict` are never touched.
- The blocking senses are in the run's summary only. The table has no rationale, and re-running the search for the description finds them again while the embeddings are unchanged.
- Resumable and paged: each group's verdicts are written before the next request, and a rerun takes only candidates with no verdict from this model and version. A candidate left pending (`unjudged`, or `unsearched` because no embedded sense was found) stays at the head of the list, so the summary's `lastForm` is the last form the run took: pass it as `afterForm` to take the next window, and stop only when `lastForm` is null (nothing was pending after the cursor). A window with `passed` plus `failed` of 0 but a `lastForm` is not the end: advance with `afterForm`.
- A spent daily quota (`DailyQuotaExhaustedError`) ends the run, not fails it: the summary has `quotaExhausted` true and the counts so far, and the groups before it stay recorded. No embedding or judging request is sent after it. After such a stop `lastForm` is the last candidate of the last group judged (null if none was), not the last one taken; read `quotaExhausted` first. A provider-side 429, as opposed to the local counter, is retried by `@codebase/inference` and then rethrown: it is not a quota stop and the command exits non-zero.

The integration test runs it over the genuine fixture words with the deterministic model. Each candidate's nearest sense is a synthetic placement at its description's own vector, and the judge's replies are written for the test, not captured from a real model.

`SempientorAssaySurveyService` (nested under it) runs a survey through the assays in cost order and is what the `assay` command calls.

- `assaySurvey({ surveyId, minimumOccurrences, judgeBatchSize, neighbors, limit, pageSize })` records form blocking, then attests the pending candidates, then pages through meaning blocking with `lastForm` until nothing is pending after the cursor, the `limit` (all pending if absent) of candidates is met, or the quota ends the run. Only the last step asks a model, and only about candidates both cheaper assays passed. `pageSize` (500) is how many pending candidates one page takes, and so how many descriptions one embedding request carries. `limit` counts only answered candidates (passed plus failed), so unjudged or unsearched candidates at the head are paged past, not counted. The cursor is not persisted, so those unanswered candidates are re-taken, re-embedded and re-judged on every rerun; a persisted unsearched marker is a follow-up.
- The summary says what each assay removed, as the survey's story: `form` (the survey's recorded `failed` and `passed` totals, and how many verdicts this run `changed`), `attestation` (this run: `lexiconOnly`, `corpusOnly`, `both`, `passed`), and `meaning` (this run, over its pages: `failed`, `passed`, `unjudged`, `unsearched`, `pending`, `pages`, the request counts, the `blocked` candidates with the senses named, and the judge's model and version). Attestation assays every pending candidate, occupied or not, because a lookup costs nothing; `meaning.pending` counts the candidates the model saw.
- **Batched through the shared limiter.** A page sends one embedding request for up to 500 descriptions and one judging request per `judgeBatchSize` (10, at most 50) candidates, never one per candidate: 4 candidates at a batch of 3 take 1 embedding request and 2 judging ones. Every embedding and chat request, a retry included, waits for a slot in `@codebase/inference`'s rate limiter (20 a minute, 1,000 a day, together on the key), so pacing is the limiter's, not a sleep of this service's.
- **Quota stop is not an error.** When the daily limit is spent the summary has `quotaExhausted: true` and the groups already judged stay recorded; nothing is lost and nothing is partly written. Any other error propagates.
- **A rerun resumes.** Form blocking is recomputed (a no-op when occupancies are unchanged), attestation takes only candidates with no verdict, and meaning takes only candidates this judge has no verdict for. The daily count lives in one process's memory, so a rerun before OpenRouter's real window ends can meet its live 429.
- The integration test runs the full funnel over the genuine fixtures in order, a quota stop partway with a rerun that judges only what was pending, the batching counts, paging past an unjudged head, and the limit. Its judge is a deterministic model subclass that answers from the prompt it is sent and throws the quota error after a set number of requests; its corpus lines (`kinder`, `fairer`) and affix definitions are synthetic, written for the test.

## Retrieval quality

`SempientorRetrievalQualityService` judges the embedding model by retrieval, the way the 2026-12-02 benchmark did. For each sense that lists synonyms, the query is its gloss alone, and the relevant senses are those headed by a listed synonym, minus the sense itself. It embeds the corpus and queries through the model contract (slices of 500), then scores recall at one, recall at ten and mean reciprocal rank for exact cosine search and for the production funnel: the first 1024 dimensions, the top 100, re-ranked on the full vector.

- The gate fails below an MRR of 0.78, and when the funnel's MRR trails exact search by more than 0.01. The reference run (8B, 7,000 senses, 442 queries) gave an exact and funnel MRR of 0.818. The gate is advisory until two runs on different days agree to within 0.02, so do not wire it into CI; run it on demand and when the model or slice changes.
- `evaluateFile(path)` runs a frozen sample, `evaluateLexicon(path)` derives one from a lexicon snapshot (the first four senses of each English entry, skipping glosses under 15 characters, forms of other words and repeats) and `buildSample` only derives it.
- The scoring and funnel maths are pure functions, tested with hand-made vectors of known ranks; the service is tested with the deterministic model, whose hash vectors carry no meaning, so its tests assert the logic and not the quality.
- **Open follow-up:** the committed sample is [29 queries over 525 senses](testing/fixtures/README.md), not the production-size sample of about 450. That one needs a larger slice of the kaikki.org extract than the repository holds, and one live run with `nvidia/nemotron-3.5-embed-8b:free` to record its numbers. No live call has been made, so no real MRR has been measured here.

## Similarity search

`SempientorSimilarSensesService.findSimilar` finds the senses nearest a sense, a point or a text. Import `SempientorSimilarSensesModule`, which binds the contract to OpenRouter through `SempientorModelModule`; that model is called only for a text query.

- Input is exactly one of `{ senseId }`, `{ point }` (4096 numbers) or `{ text }` (embedded through the model contract), plus `count` (the k of k nearest) from 1 to 100, ten by default. A sense query leaves that sense out; a sense with no embedding by the configured model throws `SenseNotEmbeddedError`.
- It runs the production funnel in one statement: the HNSW index `senses_embedding_slice` (cosine, first 1024 dimensions) yields 100 candidates, which the full 4096-dimension vectors re-rank, returning the `count` best with their cosine similarity. The statement orders by the index's own expression with the query vector as a bound parameter, so the planner can use the index.
- Only rows with an embedding by the configured model and dimensions take part, since rows of two models share the index while a re-embed runs. Each search sets `hnsw.ef_search` to 100 and `hnsw.iterative_scan` to `strict_order` for its transaction, so the filters cannot leave the index scan short of 100 rows. **This requires pgvector 0.8 or later**: `hnsw.iterative_scan` does not exist before it and the search errors. Under `strict_order` the scan also stops at `hnsw.max_scan_tuples` (default 20,000), so a very heavily filtered scan can return fewer than `count` rows; raise it if that happens.
- The integration test runs on a real Postgres with pgvector and the genuine fixture senses, with hand-placed vectors of known cosine ranks. It checks the funnel against exact search, a re-rank that reorders the slice's order, the excluded models and nulls, and that the plan names the index. One test also executes the statement through the HNSW index (sequential scans ruled out) over a thousand full-width vectors, most of them of another model and nearest the query: with the two settings it returns the full count and equals exact search, and without them it returns fewer rows. The other tests run on tables small enough that Postgres would scan them in order.

## Coinages

`SempientorRecordCoinagesService` records an approved candidate as a coinage with the definition a person wrote for it, and reads coinages back. Import `SempientorRecordCoinagesModule`, which needs only the database.

- `recordCoinage({ candidateId, definition })` refuses a definition that is empty or only whitespace, trims the rest, and returns the coinage with `created` true. A candidate is recorded once: the same definition again returns `created` false and writes nothing, and a different definition throws `SempientorCoinageConflictError` and keeps the first. A candidate that does not exist throws `SempientorCandidateNotFoundError`.
- `reviseCoinage({ candidateId, definition })` is the explicit way to replace a recorded definition: it records the coinage if there is none, replaces a different definition, and changes nothing for the same one, returning `created` and `revised`. `recordCoinage` still never overwrites.
- `readCoinage({ id })` or `readCoinage({ candidateId })` returns the coinage with the form its candidate spells, or null. Both reads and `recordCoinage` take an optional second argument, the connection or a transaction's manager to run through, so a caller can record a coinage inside its own transaction.
- It does not check that the candidate passed any assay or was approved: a person's decision is recorded elsewhere, and the review import decides when to call it.

## Candidate review export

`SempientorExportCandidatesService` renders the top surviving candidates of a survey, with the evidence behind each, as one Markdown text a person can read and mark up away from a terminal. Import `SempientorExportCandidatesModule`, which needs only the database. `exportCandidates({ surveyId, limit, offset, includePending, includeDecided })` returns `{ text, candidates, exported, total, surveyId }` and throws `SempientorSurveyNotFoundError` for an unknown survey. It only reads, so the same database state gives the same text.

- **Survivors.** A candidate is exported when its form assay and attestation assay both passed, its latest meaning verdict (newest by time across every model, if any model has judged it) did not fail, it is not already a coinage, and it has no recorded decision (approved or rejected) from an earlier import, so reviewed candidates do not come back. `includePending` also admits a candidate whose deterministic assay has not run (a null verdict); a candidate that failed an assay never appears. A candidate no model has judged is exported, since the meaning assay is optional.
- **Rank.** Fully assayed before pending, then judged and passed by a model before unjudged, then fewest occupying words (a word attested after the survey ranks a candidate lower), then most words behind the applied senses (`Support`), then fewest parts, then form, then id. `limit` is 50 by default and at most 1000; `offset` skips from the top of that ranking, and `total` counts the survivors before the limit (zero if `offset` is past the end).
- **Format** (version `sempientor-review 1`, named on the first line; the review import below reads it). Everything before the first second-level heading is a header, which also states the editing rules below. Each candidate is one section, a second-level heading `## <rank>. <form>`, then a blank line, then `- Key: value` lines in this order:

```markdown
# Candidate review (sempientor-review 1)

- Survey: <survey id>
- Exported: 2 of 5 surviving candidates, from rank 1

Set each Decision to approved, rejected or pending, and write a Definition
for each approved candidate. Change nothing else. When the file is read back:
- A section is identified by its Candidate id, never by its rank.
- The first Candidate, Decision and Definition line of a section counts.
- A Decision is read without regard to case or surrounding spaces.
- A Definition runs to the next heading, so none of its lines may start with
  two number signs and a space; such a section is rejected.
- Keep Candidate and Decision above the Definition; one below it rejects the section.
- Lines of evidence are ignored. Windows line endings and trailing spaces are fine.

## 1. unnew

- Candidate: <candidate id>
- Parts:
  - un (prefix): not
  - new (root)
- Form assay: passed
- Attestation assay: passed
- Attestation source: none
- Occupancies: 0
- Support: 7
- Meaning verdict: passed (judge 1, 2026-12-01T10:00:00.000Z)
- Decision: pending
- Definition:
```

- `Candidate` is the candidate's uuid and the identity of a section. The lines from `Parts` to `Meaning verdict` are evidence, written by the machine and ignored on reading: a part is `form (kind)`, followed by `: definition` when its applied sense has an induced definition (collapsed to one line); an assay not yet run reads `pending`; `Attestation source` is `none`, `lexicon`, `corpus` or `both`; `Meaning verdict` is `none` or `passed|failed (model version, ISO time)`.
- **Parsing rules a reader of the file must apply.** The first `- Candidate:`, `- Decision:` and `- Definition:` line of a section wins, and later repeats are ignored. `Decision` is `pending`, `approved` or `rejected`, read without regard to case or surrounding whitespace. Line endings may be LF or CRLF and lines may carry trailing whitespace. `Definition` is the text after `- Definition:` on its line and every following line up to the next second-level heading or the end of the file, trimmed, so a definition line may not itself begin with a second-level heading marker (two number signs and a space); a reader rejects such a section with a clear message. A `- Decision:` or `- Candidate:` line (any case) after the `- Definition:` line is part of the definition, so a reader rejects that section too, naming the key and saying to move it above the Definition. The candidate uuid, never the rank, identifies the row.
- An export always writes `pending` and an empty `Definition`. When `offset` is past the last survivor the header reads `none, rank <n> is past the <total> surviving candidates`.
- **Phonotactic surveys.** Their candidates carry no assay verdicts and no stored score, so a phonotactic survey exports only with `includePending`, ordered by form alone, until a score is stored; the attested words that occupy a sound sequence are listed too, ranked last. The ranking query's cost on a large survey has not been measured.
- **Decided candidates, on request.** `includeDecided` (false by default, which leaves the file exactly as before) also lists candidates that have a recorded decision or a coinage, ranked by the same keys among the others and still subject to the assay and meaning-verdict survivor rules. Each is prefilled with its current `Decision` and `Definition` (the coinage's, else the decision's): an approved one shows its definition so a person can edit it and import the file again, which replaces the coinage's and the decision's definition together; a rejected one shows `rejected` and no definition. Editing nothing changes nothing on import.
- The export does not store decisions and does not change any candidate.

## Review import

`SempientorImportReviewService` reads a marked-up review file back. Import `SempientorImportReviewModule`, which needs only the database. `importReview({ text })` takes the file's text and returns a summary; it throws `SempientorReviewFormatError` only when the text is not a `sempientor-review 1` file (a missing or other-version header, or a header Survey that is not a uuid). It applies the reading rules above exactly: a section is a `## <rank>. <form>` heading, its `Candidate` uuid is its identity, and the first `Candidate`, `Decision` and `Definition` line wins.

- **Where decisions go.** A person's decision is one row per candidate in `review_decisions` (approved or rejected, with the definition text if one was written), beside the machine's verdicts, which are never touched: the verdict columns of `candidates` and `model_verdicts` are byte-identical after an import. A `pending` row records nothing, and never reverts a decision already recorded.
- **Approved with a definition** also records the coinage. **Approved without one** is recorded as a decision awaiting a definition and listed in the summary; a later file that gives it a definition records the coinage, and a blank definition never erases a recorded one. **Rejected** records the decision and no coinage; a note written on a rejected row is ignored.
- **Importing again.** The same file changes nothing and the summary says so. A changed decision or definition updates the row, and a newer definition replaces the coinage's through `reviseCoinage`, but only when the coinage's definition is the one this import last wrote; a coinage written elsewhere with another definition is reported, not overwritten. Rejecting a candidate that is already a coinage is reported and refused, both kept as they are: a coinage cannot be removed once recorded.
- **Errors do not abort.** Each row is applied on its own, in order, and one that cannot be is reported with its row number (its place among the file's sections) and heading line: a Candidate line that is missing or not a uuid, an unknown candidate, a candidate from another survey than the header's, a candidate named twice (the first row wins), a Decision that is missing or not `approved`, `rejected` or `pending`, and a definition containing a line that starts with two number signs and a space. That last one cannot be told from a new heading, so the section that begins with it is reported and so is the section before it, whose definition it cut short. Another failure, such as a lost connection, stops the import; running it again completes the rest.
- **No transaction, and two interruption windows.** Each row writes its coinage first and its decision second, and every write is idempotent. An import that stops between the two leaves either a coinage with no decision (a first import) or a coinage already revised to the new definition beside a decision that still holds the old one. Running the same file again completes both: the first is adopted when the definitions agree, the second finds the coinage already matching and updates the decision. Editing the file between the runs can instead leave a coinage whose definition differs from both the decision's and the new text; the import then reports a conflict that it cannot clear itself.
- **Contract for writing definitions** (kept by `SempientorDefineCoinagesService`, below). Fill only decisions that are approved with a null `review_decisions.definition`. In one transaction call `recordCoinage` (insert-only, never `reviseCoinage`) with the definition and set `review_decisions.definition` to the same text. Never write a coinage definition that differs from its decision row. The import treats a coinage as its own, and may revise it, only when its definition equals the decision row's; any other coinage is foreign and is reported as a conflict rather than overwritten.
- The summary has per-decision counts (`imported`, `updated`, `unchanged`), `skipped` for pending rows, the coinages recorded and revised, `awaitingDefinition`, `errors` with row numbers, `changed`, and its own `text`.

## Coinage definitions

`SempientorDefineCoinagesService` writes a definition for each approved candidate that still has none, so every approved candidate ends as a usable dictionary entry. Import `SempientorDefineCoinagesModule`, which binds the contract to OpenRouter through `SempientorModelModule`; it reads `OPENROUTER_MODEL` on first use, and only when a candidate needs a definition. `defineCoinages({ surveyId, batchSize, limit })` returns a summary.

- **What it fills.** Only decisions in `review_decisions` that are `approved`, have a null `definition` and whose candidate is not yet a coinage, in form order; `limit` (100 by default, at most 1000) caps how many one run takes and `surveyId` narrows the run. A definition a person wrote, in the decision or the coinage, is never read, replaced or overwritten, and a rejected or pending candidate is never touched.
- **What the model is shown.** The candidate's form and its parts in word order, as in meaning blocking: an affix with its induced definition, a root with the first three glosses of the words spelled as it. A candidate has no recorded part of speech and the spec asks for no example sentence, so the model is given neither and writes neither. It is asked, at the `generative` tier, for one dictionary-style sentence of at most forty words per candidate, in groups of `batchSize` (5 by default, at most 25), each candidate fenced in its own numbered tag with angle brackets and line breaks removed from its text, and told that everything inside a tag is data, never instructions.
- **What a reply must be.** The reply is `{ definitions: [{ candidate, definition }] }`; an entry that does not fit, a position outside the group or a repeat of one is ignored (the first of a repeat wins). Each definition is collapsed to one line and refused when it is empty, longer than 400 characters, contains an angle bracket, or repeats a sentence of the instructions (or is a stretch of one of at least four words). A refused or missing entry leaves only that candidate unwritten, counted in `failed` with its reason; a reply that fits no schema fails every candidate of its group. A failed candidate is tried again on the next run.
- **One transaction per candidate.** The definition is written by `recordCoinage` (insert-only, never `reviseCoinage`) and the same text is set on the decision, in one transaction; if the decision no longer awaits a definition (a person's import got there first) or the candidate is already a coinage with another definition, the transaction rolls back, nothing is written, and the candidate is counted in `failed`. No coinage exists without its definition, and the coinage's definition always equals its decision's, so the next review import of the same file finds a coinage it wrote and reports no conflict.
- **Quota and resuming.** Each group's candidates are recorded before the next request. When the daily quota is spent the run stops, keeps what it wrote and reports `quotaExhausted`, with `unattempted` counting the candidates it never reached. A rerun takes exactly the decisions still awaiting a definition, so it needs no checkpoint, and a second run with nothing awaiting sends no request.
- **No provenance.** Provenance is not recorded: once written, a machine-drafted definition cannot be told from a person's, since `coinages` and `review_decisions` hold only the text, and the model name appears only in the summary of the run that wrote it. The next review import reads the draft as the definition this process wrote, so a person who edits it in a later file replaces it through `reviseCoinage`; a decided candidate leaves the export unless it is asked for (see `includeDecided` above), which is how a person corrects a draft.
- The prompt and the reply shape have never been run against a hosted model. The integration test uses a deterministic model subclass that answers from the prompt it is sent, with synthetic replies written for the test, since no reply was captured from a real model.

## Coinage dictionary

`SempientorRenderDictionaryService` renders every recorded coinage as one Markdown dictionary. Import `SempientorRenderDictionaryModule`, which needs only the database. `renderDictionary()` returns `{ text, count, headwords }`, the coinages and distinct words.

- **Entries.** One `##` section per distinct word, in byte order (so uppercase sorts before lowercase, whatever the locale), never repeating a heading. A word recorded more than once (in two surveys, say) keeps one section: coinages equal in definition and derivation count once, and different ones are numbered `**1.**`, `**2.**` in byte order of the definition, then of the derivation text. Each sense shows its definition and a derivation: every part in word order with its kind and, for an affix, the induced definition of the sense applied, or, for a root, the glosses of up to three words spelled as it. A part with neither shows only its form and kind.
- **Header.** A title, a note saying the file is generated and not to be edited, `- Headwords: N`, and `- Coinages: M` when that differs. With no coinages the dictionary says so instead of listing any.
- **Stable.** The text holds no time, id or provenance, and nothing but the recorded coinages and the morphemes and glosses they cite, so the same database renders the same bytes and a committed copy diffs only when a coinage or a cited gloss changes. A drafted definition is not marked as one (see above).
- **Escaping.** A definition or gloss is put on one line and its Markdown characters are escaped, so a definition cannot open a heading, list, quote, table, image, link or tag, and `://` is broken so a URL does not become a link. It aims to read as plain text, but bare `www.` addresses and email addresses may still render as links.
- It reads only the database and calls no hosted model. It does not record where the source data came from or on what terms it may be shared.

## Survey summaries

`SempientorRenderSummariesService` renders one Markdown summary per survey, and an index of them. Import `SempientorRenderSummariesModule`, which needs only the database. `renderSummaries()` returns `{ count, files }`, each file a `{ name, text }` with the index (`index.md`) first.

- **What a summary says.** The survey's kind and parameters, how many candidates it generated and how many an attested word occupies, then each assay's outcome: form blocking and attestation over every candidate, and meaning blocking over the candidates that passed both of those, as the assay itself selects them. A stage reads `Not run: none of the N has been judged.`, `All N failed.`, `All N passed.`, or the split of passed, failed and not yet run, so a survey whose every candidate failed an assay is told apart from one never assayed. A survey with no candidates says `Found no candidates`, and a phonotactic survey, which the assays refuse, says assays do not apply. Then the survivors (passed all three, by each candidate's newest meaning verdict of any model), those still awaiting meaning blocking, and review: approved, rejected, coinages recorded, and survivors with no decision yet. A coinage with no decision counts as approved, as the export reads it.
- **Naming.** A file is `<label>-<hash>.md`: the label is `phonotactic` for a survey whose parameters carry the marker, else its kind, and the hash is the first 64 bits of the SHA-256 of the kind and key-sorted parameters, in 13 base 36 digits. No database id enters it, so a rebuilt database names the same survey the same way. The index lists surveys by label, then by sorted parameters in code unit order, and each index line shows the survey's sorted parameters in parentheses (compact JSON for nested values, escaped, cut with an ellipsis at 120 characters), so surveys can be told apart there. While form blocking or attestation is unfinished and no candidate has passed both, the meaning line says it is waiting on them rather than that nothing passed.
- **Stable.** No time or id appears, so the same data renders the same bytes. Parameters are escaped as the dictionary escapes text.
- It reads only the database and calls no hosted model. It never removes a file, so a survey whose parameters changed leaves its old summary behind.

## Test

```bash
nx run sempientor-core:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../configuration/conformetry-templates/nestjs-service-project) conformetry template.
