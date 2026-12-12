Every command writes its log lines to standard error, so standard output carries only a command's result.

## Ingest

```bash
nx run sempientor-cli:start --args="ingest --file <path to a kaikki.org English JSONL snapshot>"
```

Logs how many entries were read, how many words, senses and pronunciations were written, how many lines were skipped, and which line the run resumed from. Rerunning after an interruption continues after the last committed batch.

## Backfill pronunciations

```bash
nx run sempientor-cli:start --args="backfill-pronunciations --file <path to a CMU Pronouncing Dictionary file>"
```

Reads the CMU Pronouncing Dictionary into IPA pronunciations for the English words that have no lexicon pronunciation. Logs how many entries were read, how many pronunciation upserts the batches issued (a rerun under a new file name or size counts rows that already exist), how many matches were skipped because the word already has a lexicon pronunciation, how many entries matched no word, and which line the run resumed from. Run `ingest` first; rerunning after an interruption continues after the last committed batch. The run is keyed by the file's name and size: rerunning a finished file after a newer lexicon ingest backfills nothing until the file changes name or size, and backfilled rows are not removed when the lexicon later gains its own pronunciation for a word.

## Learn phonotactics

```bash
nx run sempientor-cli:start --args="learn-phonotactics"
```

Learns English phonotactics from the stored pronunciations: how often each segment sits at each syllable position and each adjacent pair occurs, replacing the stored statistics with ones from the whole corpus. Logs the segment and biphone rows the corpus supports, the rows changed (zero on a rerun over an unchanged corpus), and the transcriptions learned and skipped. Run `ingest` and `backfill-pronunciations` first, and this before `survey phonotactic`, which fails naming it when nothing is learned. No hosted model is called.

## Morphemize

```bash
nx run sempientor-cli:start --args="morphemize --file <path to a kaikki.org English JSONL snapshot>"
```

Reads the snapshot's etymology templates into the morphemes composing each ingested word, each classified as a root, prefix, suffix, infix, interfix or circumfix by where it attaches (a prefix or suffix becomes an affix, the rest stay morphemes), and records the words the templates do not decompose as unmorphemized. Logs how many entries were read, how many words were decomposed or unmorphemized, how many entries matched no ingested word, how many lines were skipped, and which line the run resumed from. A prefix or suffix is stored as an attested affix that the word's part references; run `morphemize` before `discover-affixes`, which attests from those parts. Run `ingest` first, on the same snapshot; rerunning after an interruption continues after the last committed batch, and a rerun under a new file name or size rewrites each word's readings and removes the morphemes nothing uses any more.

## Discover affixes

```bash
nx run sempientor-cli:start --args="discover-affixes"
nx run sempientor-cli:start --args="discover-affixes --minimum-words 5 --language en"
```

Finds every prefix and suffix that several words share, from their spellings alone: it scans the language's single-token lowercase lemmas (letters only, no phrase, hyphen or name), counts each beginning and ending of at least `--minimum-affix-length` letters (2 by default) that leaves a stem of at least `--minimum-stem-length` letters (2 by default), and keeps those that at least `--minimum-words` distinct lemmas share (2 by default). `--language` (`-l`) names the language, `en` by default. Each kept form is stored in `affixes` with its word count, and each word is linked in `word_affixes` to every affix it bears, with its stem and the word spelled as the stem when there is one. Infixes are not discovered. The tables are described in the [`sempientor-db` README](../sempientor-db/README.md#affixes).

- **Attested.** An affix is marked attested when an etymology part references it or a Wiktionary prefix or suffix entry spells it, so `un-` and `-ness` are attested and a letter pattern such as `-etry` is not, unless Wiktionary declares it. An affix is attested only while such a part or entry exists, so run `morphemize` first: an affix whose parts are not yet written reads as unattested until `morphemize` and then `discover-affixes` run again.
- **Chunked.** Counting and linking run one first or last letter at a time, each chunk in its own transaction, and the log shows each chunk as it commits, so an interrupted run keeps what it finished and a rerun redoes the rest.
- **Rerun.** The command is deterministic and needs no model: two runs over an unchanged lexicon change nothing, and a rerun after ingesting words or changing a minimum updates counts and links in place, keeping the ids of affixes whose count held. An affix that no longer meets the minimums is deleted, except one that is attested, has induced senses or is part of a candidate: that keeps its row, loses its word links and has its `word_count` recounted, so some thin rows may linger. Consumers sort and trim by `word_count`.
- **Scale.** On the full kaikki English snapshot it took about five and a half minutes the first time and about two and a half minutes on a rerun, and stored about 924,000 affixes and 10.5 million links at the defaults.

Logs the words scanned, the affixes stored and how many are prefixes, suffixes and attested, the links and how many have a stem word, how many affixes it removed, and the ten affixes with the most words (form, kind, word count and whether attested). Run `ingest` first, and `morphemize` before it; every command that reads affixes needs it.

## Run order

On a fresh database, run the commands in this order. Each needs the ones before it. A database migrated from affixes held as morphemes keeps every reading, candidate and affix part (the migrations convert them), so it needs only `discover-affixes` from step 3 on; `morphemize` rereads a snapshot only under a new file name or size:

1. `ingest`, then `backfill-pronunciations` and `learn-phonotactics` as needed.
2. `morphemize`, which declares the affixes etymologies state (skip it on a migrated database).
3. `discover-affixes`, which finds every shared affix and attests the declared ones.
4. `embed-senses`, paged by day (see [Daily embedding routine](#daily-embedding-routine)).
5. `induce`, which clusters and defines each affix's senses and stores their centroids.
6. `survey morphological`, then `assay` on its survey, paged the same way.
7. `syntax` and `semant`, which read the result.

Rerun `discover-affixes` after any later `ingest` or `morphemize`, and `induce` after it, so the counts and centroids follow the data.

## Semant

```bash
nx run sempientor-cli:start --args="semant unhappiness"
nx run sempientor-cli:start --args="semant happy --no-include-dictionary --limit 2"
nx run sempientor-cli:start --args="semant unhappiness --format json"
```

Says what a word means. The word, attested or not, is read as the morphemes the lexicon knows, each listed with its senses. An attested word answers with its dictionary definitions and calls no model; `--no-include-dictionary` forces a definition inferred from its morphemes instead, leaving out the reading of the word as itself, whose senses are the dictionary's, and saying so in `note` (a word with no other reading answers `none` with that reason; an attested word with no dictionary gloss is treated the same way). `--limit` counts the readings inferred from, after the word's own is left out (`--include-dictionary`, the default, may be written out). A word the dictionary lacks is always inferred, in one model request that needs `OPENROUTER_API_KEY` and `OPENROUTER_MODEL`, with a part of speech and commentary for each reading. `--limit` (`-n`, 3 by default and at most 10) sets how many readings are explored and inferred, `--offset` (`-o`) skips that many ranked readings first, `--language` (`-l`) the language, and `--format` (`-f`) `markdown` (the default) or `json`. A flag that is not valid, such as `--limit 7abc`, is refused before anything is read. See the [core README](../sempientor-core/README.md#word-meaning) for how the answer is decided.

When a definition is inferred, the typed word and the glosses of its morphemes are sent to a hosted model (OpenRouter), unlike the commands that call none; the dictionary answer sends nothing.

Markdown shows the source, the dictionary entries when they are the answer, then each reading: its morphemes with up to four senses apiece, and the inferred definition, alternatives, part of speech and commentary, or the reason nothing was inferred. `--format json` prints the whole result, with these keys in this order for every source: `word`, `language`, `attested`, `includeDictionary`, `source`, `note`, `dictionary`, `readings`, `sequencesFound`, `truncated`, `model`, `version`, `requests` and `quotaExhausted`; each reading has `sequence` (counted from 1), `stated`, `affixUsage`, `morphemes` (with every sense and its ids), `synthesis` (`primary`, `partOfSpeech`, `alternatives`, `commentary`) and `failure`. `note` says when excluding the dictionary left out the word's own reading (below), else it is null. `source` is `dictionary`, `synthesis`, or `none` for a word with no reading.

The result goes to standard output and every log line to standard error, so `--format json` pipes cleanly. The command exits zero for any answer, including a word that cannot be morphemized, a reading the model could not infer and a spent daily quota (stated in the output, with `quotaExhausted` true in JSON); a bad flag, a missing model variable and a model error exit non-zero. It reads only, so `ingest`, `morphemize` and `induce` first give the richest answer.

## Syntax

```bash
nx run sempientor-cli:start --args="syntax someone who is not kind"
nx run sempientor-cli:start --args="syntax 'a place you miss but have never been' --no-include-dictionary --limit 3"
nx run sempientor-cli:start --args="syntax 'not kind' --format json"
```

Suggests words for a meaning. The description, typed as words, is embedded and matched to the roots and affixes whose senses lie nearest it, composed into candidate words, screened and ranked, and the best are given a rationale and commentary by a model. Existing words stay in the ranking, marked, unless `--no-include-dictionary` shows only the gaps (`--include-dictionary`, the default, may be written out); a candidate another word's meaning already carries is dropped and named. `--limit` (`-n`, 5 by default and at most 10) sets how many are shown and commented on, `--language` (`-l`) the language, and `--format` (`-f`) `markdown` (the default) or `json`. A flag that is not valid, such as `--limit 7abc`, is refused before anything is read. It needs `OPENROUTER_API_KEY`, `OPENROUTER_EMBEDDING_MODEL`, which must name the model that embedded the senses, and `OPENROUTER_MODEL`. See the [core README](../sempientor-core/README.md#coining-words-for-a-meaning) for how a candidate is composed, scored and kept.

The typed description and the glosses of the candidates' parts are sent to a hosted model (OpenRouter), unlike the commands that call none: the description to be embedded and, when meaning is checked or commentary written, with the glosses.

Markdown shows each candidate with its parts, scores (`combined`, `fit`, `sound` and `reach`), flags and commentary, then the approximations: the sound score is approximate (each part's first clean pronunciation joined end to end, ignoring changes where they meet), meaning is checked against existing words by a model only for the best fitting candidates, so a candidate not checked is not known to be free of a rival word, an affix is matched through the centroid of its induced senses or through its dictionary entry, whichever lies nearer, and applied through that sense, and the commentary is advisory, not history. `--format json` prints the whole result with these keys in this order: `description`, `language`, `includeDictionary`, `reason`, `meaningJudged`, `quotaExhausted`, `notes`, `composed`, `eligible`, `truncated`, `blocked`, `model`, `version` and `candidates`; each candidate has `rank`, `form`, `attested`, `occupants`, `corpusOccurrences`, `parts`, `scores`, `flags`, `rationale`, `commentary` and `commentaryFailure`.

The result goes to standard output and every log line to standard error, so `--format json` pipes cleanly. The command exits zero for any answer: no candidate (`reason` says why, for instance nothing embedded yet), a model that failed or ran out of daily quota part way (a line in `notes`, also written when fewer than 10 roots or affixes were found or matched affixes had no sense to apply; `meaningJudged` false, with a note too when the model's reply gave a verdict for no candidate, or candidates listed with no commentary, and `quotaExhausted` true for a spent quota), or a candidate the model gave no commentary for. A bad flag, a missing model variable and a failure that is not the model's, such as a database error, exit non-zero. It reads only, so `ingest`, `morphemize`, `induce`, `embed-senses` and `learn-phonotactics` first give the richest answer.

## Embed senses

```bash
nx run sempientor-cli:start --args="embed-senses"
nx run sempientor-cli:start --args="embed-senses --limit 500000 --offset 500000"
```

Embeds the senses that have no embedding, or whose stored model or dimensions differ from the configured ones, into `senses.embedding` through `@codebase/inference`, in requests of at most 500 and each written before the next. Senses are numbered in a fixed order, those of words bearing the widest affix (most words) first and words with no affix last, then by sense id, whether embedded or not; `--offset` (`-o`) skips that many places, `--limit` (`-n`) takes that many places after them, and only the senses in that window still lacking an embedding are embedded, so a window may embed fewer than its limit. Run `discover-affixes` first so the order exists; the [Daily embedding routine](#daily-embedding-routine) pages the whole lexicon. It needs `OPENROUTER_API_KEY` and `OPENROUTER_EMBEDDING_MODEL` (for example `nvidia/nemotron-3.5-embed-8b:free`) in `configuration/.env` or the environment; both are optional for every other command. Run `ingest` first. Logs how many senses were embedded and skipped, the requests sent, and the model and dimensions recorded. When the daily quota is spent it logs a warning and exits zero; run it again after the window to resume. The daily count lives in memory in one process, so a rerun before the real window ends can reach OpenRouter's live 429, which is retried up to 10 times and then fails non-zero. A rerun embeds only what is left in its window.

## Induce

```bash
nx run sempientor-cli:start --args="induce"
nx run sempientor-cli:start --args="induce --form un --kind prefix --force"
```

Discovers each affix's senses in three steps: clusters the embedded senses of the words bearing it (`--affixes` sets the window of affixes, the one with most words first, 100 by default, and `--offset` (`-o`) skips that many before it, so the next window starts at the offset plus `--affixes`; definitions follow the same window, so paging over every window defines every sense) and assigns every word that bears it to one sense, has the configured model define each sense (`--limit` caps how many), then logs how the induced senses diverge from the dictionary's own affix entries. It also stores each induced sense's centroid (the normalized mean of its members' embeddings) for `syntax`; senses induced before that column existed get one on the next run. `--form`, `--kind`, `--language` and `--embedding-model` narrow the run; `--offset` counts after `--form` and `--kind` have narrowed the affixes, so it skips affixes of that kind, not of all. `--maximum-senses` (2,000 by default) caps the embedded senses clustered for one affix: an affix with more is clustered from a stable sample, the same one on every run (see [Known limits](#known-limits)). It needs `OPENROUTER_API_KEY` and `OPENROUTER_MODEL`, and `ingest`, `discover-affixes` and `embed-senses` first. Without `--force` only senses lacking a definition are sent to the model, so a rerun spends nothing on defined senses and a re-cluster keeps the definitions of unchanged clusters; `--force` redefines every matching sense, one model call each, replacing its definition. A spent daily quota logs a warning and exits zero; run it again to resume. Senses the model could not define are logged with their reasons and make the command exit non-zero after the diff has been logged.

## Survey

```bash
nx run sempientor-cli:start --args="survey morphological"
nx run sempientor-cli:start --args="survey morphological --form un --maximum-depth 2"
nx run sempientor-cli:start --args="learn-phonotactics"
nx run sempientor-cli:start --args="survey phonotactic --maximum-onset 2 --limit 500"
nx run sempientor-cli:start --args="survey semantic king#noun#0 --axis 'size=big#adj#0 vs small#adj#0' --axis 'age=old#adj#0 vs new#adj#0' --bins 5 --limit 100"
```

Composes candidate forms from the induced affix senses and applies each to the attested roots it selects (`--maximum-depth` stacks affixes, `--minimum-productivity` drops thin senses, `--maximum-candidates-per-sense` caps bases, `--form` and `--language` narrow the run). Each candidate is linked to the attested words spelled as it: occupied when one exists, a gap otherwise. Logs the candidates created and existing, the occupied and gap totals, the occupancies added, the senses skipped or unproductive, and how many senses hit the cap. Run `induce` first; no hosted model is called, and a rerun under the same limits adds nothing already recorded.

`survey phonotactic` enumerates the monosyllables the learned phonotactic statistics permit (`--maximum-onset`, `--maximum-nucleus` and `--maximum-coda` bound each slot, `--minimum-count` drops positions and pairs the corpus shows fewer times) and records every one an English word is pronounced as, linked to its words, and the `--limit` that sound most English among those no word is pronounced as. Logs the same counts plus the sequences enumerated, attested and unattested, and the ten best gaps with their scores. The score is logged, not stored. Run `learn-phonotactics` first; no hosted model is called; `assay` refuses its surveys, which hold sounds rather than spellings.

Each kind takes only its own options: a `--size` on `morphological` or `phonotactic`, say, is refused with an error naming the kind and the option.

`survey semantic <seed...>` records the empty cells of a reduced space as candidates: meanings no word holds. The seeds and each `--axis 'name=positive vs negative'` (two to five, repeated) are what `reduce` takes; `--size` (300 by default, at most 1000) and `--part-of-speech` pick the domain, `--bins` cuts each axis into 2 to 10 equal-width bins (5 by default), and `--limit` caps the empty cells recorded (200 by default, at most 10000), best first: those touched by the most occupied cells. Logs the cells in the grid, occupied and empty, the candidates created and existing, whether the cap left cells out, and the ten best cells with their nearest senses. A seed that starts with `-`, such as an affix, must come after `--`, with the options before it: `survey semantic --axis 'size=big#adj#0 vs small#adj#0' --axis 'age=old#adj#0 vs new#adj#0' -- -ing`; inside an `--axis` value it needs no `--`. Each candidate is labelled by its bins (`size:2/5 | age:5/5`), no word spells it, `assay` refuses the survey, and `review-export` lists it only with `--include-pending`. It reads only the database, needs `OPENROUTER_EMBEDDING_MODEL` to match the model that embedded the senses, calls no model, and a rerun under the same seeds, axes, bins, size and part of speech adds only the cells not yet recorded; the cells' meaning and limits are in the `sempientor-core` README.

## Load frequencies

```bash
nx run sempientor-cli:start --args="load-frequencies --file <path to a word<TAB>count corpus>"
```

Loads a local word-frequency corpus, one word, a tab and a whole count per line, into `corpus_frequencies` for `assay` to attest candidates against (`--language` names its language, `en` by default). Nothing is downloaded and a corpus is never committed: bring your own. Logs the lines read, the rows written, the malformed lines skipped, and the line a resumed run started after; rerunning after an interruption continues after the last committed batch, and a finished file is not read twice. A candidate already assayed keeps its attestation verdict, so load the corpus before `assay`. To re-assay attestation after loading a corpus late, clear the survey's verdicts and run `assay` again: `update sempientor.candidates set attestation_verdict = null, attestation_source = null where survey_id = '<id>'`. A flag that does this for you is a follow-up.

## Assay

```bash
nx run sempientor-cli:start --args="assay <surveyId>"
nx run sempientor-cli:start --args="assay <surveyId> --minimum-occurrences 2 --judge-batch-size 20 --limit 2000"
```

Assays a survey's candidates, cheapest first: form blocking, attestation against the lexicon and the loaded corpus (`--minimum-occurrences` sets the corpus floor), then meaning blocking, which embeds the survivors, finds each one's `--neighbors` nearest senses and has the configured model judge them `--judge-batch-size` candidates to a request (`--limit` caps how many candidates it takes, and `--offset` skips that many places first). Candidates that passed form blocking and attestation are numbered in a fixed order, those whose widest affix has the most words first, then by form and id, whether judged or not; the window of `--limit` places after `--offset` judges only the candidates in it still without a verdict, so it may judge fewer than its limit. No candidate is deleted; every verdict is recorded. Logs how many candidates each assay removed, the requests sent, and the candidates meaning blocking failed with the senses named. It needs `OPENROUTER_API_KEY`, `OPENROUTER_MODEL` and `OPENROUTER_EMBEDDING_MODEL`, and `survey`, `embed-senses` and `induce` first. Every request goes through the shared rate limiter. When the daily quota is spent it logs a warning and exits zero; run it again after the window and it resumes at the candidates still pending. Any other error exits non-zero, including a provider-side 429 (not the local counter), which is retried and then rethrown.

## Review export

```bash
nx run sempientor-cli:start --args="review-export <surveyId> --output review.md"
nx run sempientor-cli:start --args="review-export <surveyId> --output review.md --limit 20 --offset 20 --include-pending"
```

Writes the top surviving candidates of a survey to a Markdown file for review away from a terminal: each candidate with how it was composed, its assay verdicts and the occupancy count, then a `Decision` and a `Definition` to fill in. Candidates are ranked by the assay results; `--limit` is 50 by default and at most 1000, `--offset` skips from the top, `--include-pending` also exports candidates whose assays have not all run, `--output` is required and an existing file is refused unless `--overwrite` is passed. Candidates already recorded as coinages or with a recorded decision (approved or rejected) are left out unless `--include-decided` is passed, which lists them prefilled with their current decision and definition so a definition, including a machine-drafted one, can be corrected and imported again. It reads only the database and calls no hosted model, and running it again on the same database writes the same file. A phonotactic survey needs `--include-pending`, is not ranked by wordlikeness (it is in form order) and also lists the attested words that occupy a sound sequence, ranked last. A semantic survey needs it too, is ranked by cell and lists each cell's bounds and nearest senses. The file format is in the `sempientor-core` README.

## Review import

```bash
nx run sempientor-cli:start --args="review-import review.md"
```

Reads a file written by `review-export` and marked up away from a terminal: set each `Decision` to `approved`, `rejected` or `pending` and write a `Definition` for each approved candidate. A decision is recorded in its own table beside the machine's verdicts, which are never changed; an approved candidate with a definition becomes a coinage; an approved one without a definition is recorded as awaiting one and counted in the log; a rejected one is recorded and makes no coinage; `pending` records nothing. Reviewed candidates then no longer appear in the next export. Importing the same file again changes nothing, and a changed decision or definition updates the row. It logs the whole summary: the counts per decision, the approvals still awaiting a definition, and each row it could not import with its row number. It imports the rest and exits zero even when rows had errors, so read the summary; a file that is not a review file exits non-zero. It reads only the file and the database and calls no hosted model. The reading rules and what each case does are in the `sempientor-core` README.

## Review define

```bash
nx run sempientor-cli:start --args="review-define [surveyId]"
nx run sempientor-cli:start --args="review-define <surveyId> --batch-size 5 --limit 100"
```

Has the configured model write a definition for each candidate approved without one, then records each as a coinage with that definition, and the same text on the decision, in one transaction. It takes only decisions that are approved with no definition, so a definition a person wrote is never replaced, and rejected or pending candidates are never touched. The model is shown how each candidate is composed and writes several to a request (`--batch-size`, 5 by default, at most 25); `--limit` caps the candidates a run takes (100 by default, at most 1000) and an optional survey narrows it. It needs `OPENROUTER_API_KEY` and `OPENROUTER_MODEL`, and `review-import` first. A reply the model got wrong is logged with its reason and the candidate is tried again on the next run; this and the quota stop exit zero, so read the log. When the daily quota is spent it logs a warning and exits zero, keeping what it recorded; run it again to resume at the candidates still awaiting a definition. Any other error exits non-zero. The prompt has never been run against a hosted model. The rules are in the `sempientor-core` README.

## Render dictionary

```bash
nx run sempientor-cli:start --args="render-dictionary"
nx run sempientor-cli:start --args="render-dictionary --output output/dictionary.md --overwrite"
```

Writes every recorded coinage to a Markdown dictionary: alphabetical by word, each word once with its definitions and the parts that compose them, under a title, a generated-file note and the counts of words and coinages. With no coinages it says so. `--output` defaults to `output/dictionary.md` in this project (the command runs from the project root), creating the folder if needed; an existing file is refused unless `--overwrite` is passed, so regenerating a committed dictionary needs the flag. It reads only the database and calls no hosted model, and the text holds no time or id, so the same coinages write the same file. Its header carries a one-line attribution and points at [`output/LICENSE.md`](output/LICENSE.md), the hand-written record of the source data's license; the command never writes that file. What the text holds and how it is escaped are in the `sempientor-core` README.

## Render summaries

```bash
nx run sempientor-cli:start --args="render-summaries"
nx run sempientor-cli:start --args="render-summaries --output-directory output/surveys --overwrite"
```

Writes a Markdown summary of every survey to `output/surveys` in this project (`--output-directory` names another folder), creating it if needed, with an `index.md` listing them. Each summary says how many candidates the survey generated and how each assay narrowed them, so a survey that found nothing, one whose every candidate failed an assay and one that was never assayed read differently. Files are named by the survey's label and a hash of its parameters, never its id, so a rebuilt database names them the same. If any file it would write already exists it writes none and refuses, unless `--overwrite` is passed; the check runs once up front, so the writes that follow are not atomic and a failure part way can leave some files new; it never deletes a file, so the summary of a survey that was deleted or rebuilt is left behind (a survey with changed parameters is a new survey and gets a new file). It reads only the database and calls no hosted model, and the text holds no time or id, so the same data writes the same files. Each summary and the index point at `output/LICENSE.md` under their title. What each summary holds is in the `sempientor-core` README.

## Retrieval quality

```bash
nx run sempientor-cli:start --args="retrieval-quality --sample <path to a frozen sample>"
nx run sempientor-cli:start --args="retrieval-quality --lexicon <path to a kaikki.org English JSONL snapshot>"
```

Embeds a sample of senses with the configured model and logs recall at one and ten and mean reciprocal rank for exact search and for the 1024-dimension funnel. It exits non-zero below an MRR of 0.78 or when the funnel trails exact search by more than 0.01; the gate is advisory, so not in CI. It spends about 15 requests of the daily quota per 7,500 senses, so run it on demand or when the model changes, not in CI. The committed sample is [`retrieval-quality-sample.json`](../sempientor-core/testing/fixtures/retrieval-quality-sample.json), a small one; see the [core README](../sempientor-core/README.md) for what is still open.

## Probe

```bash
nx run sempientor-cli:start --args="probe king#noun#0 - man#noun#0 + woman#noun#0 --limit 5"
nx run sempientor-cli:start --args="probe encyclopaedia + swap#noun#0"
```

Probes a point named by attested word senses and logs the senses nearest it, ranked, with their cosine distances. The expression is senses joined by `+` and `-`, each optionally weighted as `0.5*<sense>`; `a + b` is the midpoint of two senses and `a - b + c` an analogy. A sense is an id or a name `lemma[#pos][#position]` (the position counts from zero); a bare name works only when the word has one sense, and otherwise the error lists the candidates to choose from. In a shell, quote a weighted term so the `*` is not expanded: `probe 'king#noun#0' + '0.5*man#noun#0'`. A lemma that starts with `-`, such as an affix, must come after `--`, with the options before it: `probe --limit 5 -- -ing + king#noun#0`. `--limit` (`-n`, ten by default, at most 50) sets how many senses are listed and `--include-operands` (`-i`) lets the operands appear among them.

It needs `embed-senses` first and `OPENROUTER_EMBEDDING_MODEL`, which must name the model that embedded the senses: it makes no model call, but only senses embedded by that model are probed, and a sense with no embedding is refused. It reads only the database and records nothing. "Nearest" is approximate: the index takes a pool of 100 candidates by the first 1024 dimensions and the full vectors re-rank it, so each distance shown is exact but a truly nearer sense can be missed; there is no exact mode. See the [core README](../sempientor-core/README.md#point-probing) for how the point is computed.

## Reduce

```bash
nx run sempientor-cli:start --args="reduce 'swap#noun#0' --axis 'size=big#adj#0 vs small#adj#0' --axis 'age=old#adj#0 vs new#adj#0' --part-of-speech adj --limit 10"
```

Places the senses nearest a seed on two to five named axes and logs each axis's summary (minimum, maximum, mean, spread) and the first points with a coordinate per axis. The seed is a probe expression, as for `probe`. Each `--axis` (`-a`) is `name=positive vs negative`, the poles probe expressions too; a coordinate is the sense's cosine along the axis divided by half the pole separation, in pole units, so the positive pole sits at +1 and the negative at -1, and close poles stretch the range well past ±1 (poles nearer than 0.05 are refused). The domain is the nearest senses (`--size`, `-s`, 300 by default and at most 1000), optionally of one `--part-of-speech` (`-p`), applied inside the search, so a rare part of speech still fills `size` when the 1000-candidate pool reaches enough of it, and is an error when it reaches none. `--limit` (`-n`, 20 by default) sets how many points are listed.

The bare word `vs` divides the poles, so a lemma spelled `vs` is written `vs#noun` (or another part of speech). A lemma that starts with `-`, such as an affix, must be a seed after `--`, with the options before it: `reduce --axis 'size=big#adj#0 vs small#adj#0' --axis 'age=old#adj#0 vs new#adj#0' -- -ing`; inside an `--axis` value it needs no `--`.

It needs `embed-senses` first and `OPENROUTER_EMBEDDING_MODEL`, as `probe` does, makes no model call and records nothing. See the [core README](../sempientor-core/README.md#domain-reduction) for how the domain and the coordinates are defined.

## Daily embedding routine

The free OpenRouter embedding quota is about 1,000 requests a day, and a request carries at most 500 senses, so a day embeds about 500,000 senses. The full lexicon is about 1.79 million senses, so the first pass takes about four days. Nothing is remembered between runs: each day passes the next absolute offset, which is the day's number less one, times the limit.

```bash
# Day 1: places 0 to 499,999
nx run sempientor-cli:start --args="embed-senses --limit 500000"
# Day 2: places 500,000 to 999,999
nx run sempientor-cli:start --args="embed-senses --offset 500000 --limit 500000"
# Day 3: places 1,000,000 to 1,499,999
nx run sempientor-cli:start --args="embed-senses --offset 1000000 --limit 500000"
# Day 4: places 1,500,000 to the end
nx run sempientor-cli:start --args="embed-senses --offset 1500000 --limit 500000"
```

- **Absolute places.** Senses are numbered in one fixed order (widest affix first, then sense id), embedded or not, so day N takes `--offset (N-1)×limit`. A window may embed fewer senses than its limit, because senses already embedded in it are skipped, so a rerun of a day's command is safe and spends only what is left.
- **A spent quota is not a failure.** The run logs a warning and exits zero; run the same command again after the window and it resumes. The daily count lives in one process's memory, so a rerun before the real window ends can meet OpenRouter's live 429, which is retried and then fails non-zero.
- **Finish a pass before the data changes.** Places are counted over the current data, so a new `ingest`, `morphemize` or `discover-affixes` between days shifts them, and a later window may skip or repeat senses. Finish the four days first, then re-ingest, and run a last `embed-senses` without an offset to pick up anything left behind.
- **The quota is shared.** `induce` and `assay` also send requests to the provider and may draw on the same daily allowance, so keep their days apart from an embedding day, or give them what the embedding left.

Once the senses are embedded, page the other commands the same way:

```bash
# induce: a window of affixes a day; day N skips (N-1) windows
nx run sempientor-cli:start --args="induce --affixes 100 --offset 0"
nx run sempientor-cli:start --args="induce --affixes 100 --offset 100 --limit 500"
# assay: absolute places over a survey's candidates, as for embed-senses
nx run sempientor-cli:start --args="assay <surveyId> --limit 5000"
nx run sempientor-cli:start --args="assay <surveyId> --offset 5000 --limit 5000"
```

`induce` orders affixes by word count descending then id, so its window is the affixes from `--offset` for `--affixes` of them, and the next day starts at the offset plus the window; `--limit` caps the definitions the model writes inside the window, and rerunning the same window continues with the senses still undefined. `assay` numbers its candidates in a fixed order too (widest affix first, then form), so day N is `--offset (N-1)×limit`. `semant` takes the same flags for one word's ranked readings.

## Known limits

- **Letters-only stems.** A stem is what remains after the affix is cut off, as letters, so `baker` leaves `bak`, not `bake`: a silent-e or doubled-consonant root finds no stem word, and candidates built from the stem word miss such roots. A `shortcut:` comment in the discovery statements records it.
- **Circumfix, infix and interfix.** Only prefixes and suffixes are discovered affixes. The other kinds still live in `morphemes`, referenced from etymology parts through `root_id`.
- **Senses per affix.** `induce` clusters at most `--maximum-senses` embedded senses of one affix, 2,000 by default, taking a stable sample of any more: the first by the hash of each sense id, so a rerun takes the same ones, and an occurrence none of whose word's senses were sampled stays unassigned. The affixes it takes first (`-ed`, `-er`, `re-`) have far more senses, and clustering 2,000 of them is practical only with the clustering speed-up in PR #3039, which is not on this branch yet.
- **Centroids after `induce` reruns.** A sense induced before the centroid column existed has none until `induce` runs again; until then `syntax` matches its affix through the dictionary's own entry for it.
- **Places shift when the data changes.** See the daily routine above.

## Test

```bash
nx run sempientor-cli:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-command-project](../../configuration/conformetry-templates/nestjs-command-project) conformetry template.

## What is committed

`output/dictionary.md`, `output/surveys/` and `output/LICENSE.md` are committed: the dictionary and summaries are the artifact, and the license record travels with them. Spell checking and ESLint skip the dictionary and summaries, which hold invented words and arbitrary text, and coinagerie does not scan them; ESLint skips them because `@eslint/markdown`'s `no-invalid-label-refs` crashes on a definition holding `://` and a dotted host, such as a URL, however the text is escaped; `LICENSE.md` is checked like any other file. The candidate corpus is not committed: the candidates live in Postgres, and `.gitignore` leaves out `data/`, where the snapshots and the pronunciation and frequency files that feed them belong, and `review*.md` in this folder, the review exports. The header's relative license link dangles if `--output` or `--output-directory` points outside the default layout.
