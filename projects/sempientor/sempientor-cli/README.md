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

Reads the snapshot's etymology templates into the morphemes composing each ingested word, each classified as a root, prefix, suffix, infix, interfix or circumfix by where it attaches, and records the words the templates do not decompose as unmorphemized. Logs how many entries were read, how many words were decomposed or unmorphemized, how many entries matched no ingested word, how many lines were skipped, and which line the run resumed from. A prefix or suffix is stored as an attested affix that the word's part references; after the migration that moved affix parts onto affixes, run `morphemize` before `discover-affixes`, which attests from those parts. Run `ingest` first, on the same snapshot; rerunning after an interruption continues after the last committed batch, and a rerun under a new file name or size rewrites each word's readings and removes the morphemes nothing uses any more.

## Semant

```bash
nx run sempientor-cli:start --args="semant unhappiness"
nx run sempientor-cli:start --args="semant happy --no-include-dictionary --limit 2"
nx run sempientor-cli:start --args="semant unhappiness --format json"
```

Says what a word means. The word, attested or not, is read as the morphemes the lexicon knows, each listed with its senses. An attested word answers with its dictionary definitions and calls no model; `--no-include-dictionary` forces a definition inferred from its morphemes instead, leaving out the reading of the word as itself, whose senses are the dictionary's, and saying so in `note` (a word with no other reading answers `none` with that reason; an attested word with no dictionary gloss is treated the same way). `--limit` counts the readings inferred from, after the word's own is left out (`--include-dictionary`, the default, may be written out). A word the dictionary lacks is always inferred, in one model request that needs `OPENROUTER_API_KEY` and `OPENROUTER_MODEL`, with a part of speech and commentary for each reading. `--limit` (`-n`, 3 by default and at most 10) sets how many readings are explored and inferred, `--language` (`-l`) the language, and `--format` (`-f`) `markdown` (the default) or `json`. A flag that is not valid, such as `--limit 7abc`, is refused before anything is read. See the [core README](../sempientor-core/README.md#word-meaning) for how the answer is decided.

When a definition is inferred, the typed word and the glosses of its morphemes are sent to a hosted model (OpenRouter), unlike the commands that call none; the dictionary answer sends nothing.

Markdown shows the source, the dictionary entries when they are the answer, then each reading: its morphemes with up to four senses apiece, and the inferred definition, alternatives, part of speech and commentary, or the reason nothing was inferred. `--format json` prints the whole result, with these keys in this order for every source: `word`, `language`, `attested`, `includeDictionary`, `source`, `note`, `dictionary`, `readings`, `sequencesFound`, `truncated`, `model`, `version`, `requests` and `quotaExhausted`; each reading has `sequence` (counted from 1), `stated`, `affixUsage`, `morphemes` (with every sense and its ids), `synthesis` (`primary`, `partOfSpeech`, `alternatives`, `commentary`) and `failure`. `note` says when excluding the dictionary left out the word's own reading (below), else it is null. `source` is `dictionary`, `synthesis`, or `none` for a word with no reading.

The result goes to standard output and every log line to standard error, so `--format json` pipes cleanly. The command exits zero for any answer, including a word that cannot be morphemized, a reading the model could not infer and a spent daily quota (stated in the output, with `quotaExhausted` true in JSON); a bad flag, a missing model variable and a model error exit non-zero. It reads only, so `ingest`, `morphemize` and `induce` first give the richest answer.

## Syntax

```bash
nx run sempientor-cli:start --args="syntax someone who is not kind"
nx run sempientor-cli:start --args="syntax 'a place you miss but have never been' --no-include-dictionary --limit 3"
nx run sempientor-cli:start --args="syntax 'not kind' --format json"
```

Suggests words for a meaning. The description, typed as words, is embedded and matched to the root and affix morphemes whose senses lie nearest it, composed into candidate words, screened and ranked, and the best are given a rationale and commentary by a model. Existing words stay in the ranking, marked, unless `--no-include-dictionary` shows only the gaps (`--include-dictionary`, the default, may be written out); a candidate another word's meaning already carries is dropped and named. `--limit` (`-n`, 5 by default and at most 10) sets how many are shown and commented on, `--language` (`-l`) the language, and `--format` (`-f`) `markdown` (the default) or `json`. A flag that is not valid, such as `--limit 7abc`, is refused before anything is read. It needs `OPENROUTER_API_KEY`, `OPENROUTER_EMBEDDING_MODEL`, which must name the model that embedded the senses, and `OPENROUTER_MODEL`. See the [core README](../sempientor-core/README.md#coining-words-for-a-meaning) for how a candidate is composed, scored and kept.

The typed description and the glosses of the candidates' parts are sent to a hosted model (OpenRouter), unlike the commands that call none: the description to be embedded and, when meaning is checked or commentary written, with the glosses.

Markdown shows each candidate with its parts, scores (`combined`, `fit`, `sound` and `reach`), flags and commentary, then the approximations: the sound score is approximate (each part's first clean pronunciation joined end to end, ignoring changes where they meet), meaning is checked against existing words by a model only for the best fitting candidates, so a candidate not checked is not known to be free of a rival word, an affix is matched through the centroid of its induced senses or through its dictionary entry, whichever lies nearer, and applied through that sense, and the commentary is advisory, not history. `--format json` prints the whole result with these keys in this order: `description`, `language`, `includeDictionary`, `reason`, `meaningJudged`, `quotaExhausted`, `notes`, `composed`, `eligible`, `truncated`, `blocked`, `model`, `version` and `candidates`; each candidate has `rank`, `form`, `attested`, `occupants`, `corpusOccurrences`, `parts`, `scores`, `flags`, `rationale`, `commentary` and `commentaryFailure`.

The result goes to standard output and every log line to standard error, so `--format json` pipes cleanly. The command exits zero for any answer: no candidate (`reason` says why, for instance nothing embedded yet), a model that failed or ran out of daily quota part way (a line in `notes`, also written when fewer than 10 roots or affixes were found or matched affixes had no sense to apply; `meaningJudged` false, with a note too when the model's reply gave a verdict for no candidate, or candidates listed with no commentary, and `quotaExhausted` true for a spent quota), or a candidate the model gave no commentary for. A bad flag, a missing model variable and a failure that is not the model's, such as a database error, exit non-zero. It reads only, so `ingest`, `morphemize`, `induce`, `embed-senses` and `learn-phonotactics` first give the richest answer.

## Embed senses

```bash
nx run sempientor-cli:start --args="embed-senses"
```

Embeds the senses that have no embedding, or whose stored model or dimensions differ from the configured ones, into `senses.embedding` through `@codebase/inference`, in requests of at most 500 and each written before the next. It needs `OPENROUTER_API_KEY` and `OPENROUTER_EMBEDDING_MODEL` (for example `nvidia/nemotron-3.5-embed-8b:free`) in `configuration/.env` or the environment; both are optional for every other command. Run `ingest` first. Logs how many senses were embedded and skipped, the requests sent, and the model and dimensions recorded. When the daily quota is spent it logs a warning and exits zero; run it again after the window to resume. The daily count lives in memory in one process, so a rerun before the real window ends can reach OpenRouter's live 429, which is retried up to 10 times and then fails non-zero. A rerun embeds only what is left.

## Induce

```bash
nx run sempientor-cli:start --args="induce"
nx run sempientor-cli:start --args="induce --form un --kind prefix --force"
```

Discovers each affix's senses in three steps: clusters the embedded senses of the words bearing it (`--affixes` sets the window of affixes, the one with most words first, 100 by default, and `--offset` skips that many before it; definitions follow the same window, so paging over every window defines every sense) and assigns every word that bears it to one sense, has the configured model define each sense (`--limit` caps how many), then logs how the induced senses diverge from the dictionary's own affix entries. It also stores each induced sense's centroid (the normalized mean of its members' embeddings) for `syntax`; senses induced before that column existed get one on the next run. `--form`, `--kind`, `--language` and `--embedding-model` narrow the run. It needs `OPENROUTER_API_KEY` and `OPENROUTER_MODEL`, and `ingest`, `discover-affixes` and `embed-senses` first. Without `--force` only senses lacking a definition are sent to the model, so a rerun spends nothing on defined senses and a re-cluster keeps the definitions of unchanged clusters; `--force` redefines every matching sense, one model call each, replacing its definition. A spent daily quota logs a warning and exits zero; run it again to resume. Senses the model could not define are logged with their reasons and make the command exit non-zero after the diff has been logged.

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

Assays a survey's candidates, cheapest first: form blocking, attestation against the lexicon and the loaded corpus (`--minimum-occurrences` sets the corpus floor), then meaning blocking, which embeds the survivors, finds each one's `--neighbors` nearest senses and has the configured model judge them `--judge-batch-size` candidates to a request (`--limit` caps how many candidates it takes). No candidate is deleted; every verdict is recorded. Logs how many candidates each assay removed, the requests sent, and the candidates meaning blocking failed with the senses named. It needs `OPENROUTER_API_KEY`, `OPENROUTER_MODEL` and `OPENROUTER_EMBEDDING_MODEL`, and `survey`, `embed-senses` and `induce` first. Every request goes through the shared rate limiter. When the daily quota is spent it logs a warning and exits zero; run it again after the window and it resumes at the candidates still pending. `--limit` counts only candidates the judge answered. Any other error exits non-zero, including a provider-side 429 (not the local counter), which is retried and then rethrown.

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

## Test

```bash
nx run sempientor-cli:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-command-project](../../configuration/conformetry-templates/nestjs-command-project) conformetry template.

## What is committed

`output/dictionary.md`, `output/surveys/` and `output/LICENSE.md` are committed: the dictionary and summaries are the artifact, and the license record travels with them. Spell checking and ESLint skip the dictionary and summaries, which hold invented words and arbitrary text, and coinagerie does not scan them; ESLint skips them because `@eslint/markdown`'s `no-invalid-label-refs` crashes on a definition holding `://` and a dotted host, such as a URL, however the text is escaped; `LICENSE.md` is checked like any other file. The candidate corpus is not committed: the candidates live in Postgres, and `.gitignore` leaves out `data/`, where the snapshots and the pronunciation and frequency files that feed them belong, and `review*.md` in this folder, the review exports. The header's relative license link dangles if `--output` or `--output-directory` points outside the default layout.

### Daily paging

`embed-senses`, `induce`, `assay` and `semant` take `--limit` (`-n`) and `--offset` (`-o`) so a large lexicon is processed one slice a day; nothing is remembered between runs. For `embed-senses` and `assay` the offset is absolute: items are numbered in a fixed order (widest affix first) whether done or not, `--offset` skips that many places, `--limit` takes that many after them, and only the items in that window still undone are processed. Day one is `--limit N`, day two `--offset N --limit N`. See the [core README](../sempientor-core/README.md#daily-paging).
