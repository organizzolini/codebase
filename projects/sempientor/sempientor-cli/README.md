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

Reads the snapshot's etymology templates into the morphemes composing each ingested word, each classified as a root, prefix, suffix, infix, interfix or circumfix by where it attaches, and writes each decomposition as a split in `word_morphemes`. Logs how many entries were read, how many words were decomposed, how many entries matched no ingested word, how many lines were skipped, and which line the run resumed from. A word whose templates give no decomposition gets no split and no marker, so it looks unprocessed (see [Known limits](#known-limits)). Run `ingest` first, on the same snapshot; rerunning after an interruption resumes after the last committed batch. A rerun under a new file name or size replaces each word's stated splits and removes the stated ones a decomposition no longer has. A rerun of `morphemize` numbers each stated split one more than its reading's index and upserts it over the word's split of that number: a discovered split (`in_wiktionary` false) at the same number is overwritten and its rows marked stated, and its positions past the new length are deleted. Discovered splits at other numbers stay. Run `discover-affixes` after every `morphemize`.

## Discover affixes

```bash
nx run sempientor-cli:start --args="discover-affixes"
nx run sempientor-cli:start --args="discover-affixes --minimum-words 5 --language en"
```

Finds every prefix and suffix that several words share, from their spellings alone: it scans the language's single-token lowercase lemmas (letters only, no phrase, hyphen or name), counts each beginning and ending of at least `--minimum-affix-length` letters (2 by default) that leaves a stem of at least `--minimum-stem-length` letters (2 by default), and keeps those that at least `--minimum-words` distinct lemmas share (2 by default). `--language` (`-l`) names the language, `en` by default. A split is real only where a stem restored from the spelling (a silent `e` put back, an undoubled consonant, a final `y` for `i`) is itself a word. Each kept affix is stored in `morphemes` with its split count as `word_count`, each stem word as a root, and each word is split in `word_morphemes`. Infixes are not discovered. The tables are described in the [`sempientor-db` README](../sempientor-db/README.md).

- **Declared.** An affix is marked `in_wiktionary` when an etymology split names it or a Wiktionary prefix or suffix entry spells it, so `un-` and `-ness` are declared and a letter pattern such as `-etry` is not, unless Wiktionary declares it. Discovery never clears the flag, so run `morphemize` first to declare the affixes the etymologies state.
- **Chunked.** Counting and linking run one first or last letter at a time, each chunk in its own transaction, and the log shows each chunk as it commits, so an interrupted run keeps what it finished and a rerun redoes the rest.
- **Rerun.** The command is deterministic and needs no model: two runs over an unchanged lexicon change nothing, and a rerun after ingesting words or changing a minimum updates counts and links in place, keeping the ids of affixes whose count held. An undeclared affix that no longer meets the minimums is deleted with its splits, except one that a split, an induced sense or a coinage part uses; a declared one keeps its row and has its `word_count` recounted, so some thin rows may linger. Consumers sort and trim by `word_count`.
- **Scale.** On the full kaikki English snapshot it took about five and a half minutes the first time and about two and a half minutes on a rerun, and stored about 924,000 affixes and 10.5 million links at the defaults.

Logs the words scanned, the affixes stored and how many are prefixes, suffixes and attested, the links and how many have a stem word, how many affixes it removed, and the ten affixes with the most words (form, kind, word count and whether attested). Run `ingest` first, and `morphemize` before it; every command that reads affixes needs it.

## Run order

On a fresh database, run the commands in this order. Each needs the ones before it:

1. `ingest`, then `backfill-pronunciations` and `learn-phonotactics` as needed.
2. `morphemize`.
3. `discover-affixes`, which finds every shared affix and keeps the declared ones. **Rerun `discover-affixes` after `morphemize` every time**: discovery reads the splits `morphemize` writes. A rerun of `morphemize` numbers each stated split one more than its reading's index and, before writing it, deletes any discovered split (`in_wiktionary` false) at that number, with its sense members, then writes the stated rows and deletes their positions past the new length. Discovered splits at other numbers stay. Rerunning discovery writes a replaced split again under a new number.
4. `embed`, resumed by rerunning (see [rerun to resume](#rerun-to-resume)).
5. `induce`, which clusters and defines each affix's senses and stores their centroids.
6. `survey morphological`, then `assay` on that survey. `survey phonotactic` needs only `learn-phonotactics`, and `survey semantic` needs only `embed`.
7. `review-export`, `review-import`, `review-define` and `render-dictionary` on the readings the assay judged, and `syntax`, `semant` and `render-summaries`, which read the result.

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
nx run sempientor-cli:start --args="syntax 'a place you miss but have never been' --limit 3"
nx run sempientor-cli:start --args="syntax 'not kind' --format json"
```

Suggests words for a meaning. The description, typed as words, is embedded and matched to the roots and affixes whose senses lie nearest it, composed into candidate words, screened and ranked, and the best are given a rationale and commentary by a model. Each candidate is ranked by its fit to the description times the score of the stored reading it matches (0.5 when none is stored), and the results are kept varied: at most two of one base word or one affix sense unless too few remain. A candidate that breaks English spelling, or is an existing word with no new sense, is hidden; `--include-dictionary` keeps existing words, marked. A candidate another word's meaning already carries is dropped and named. `--limit` (`-n`, 5 by default and at most 10) sets how many are shown and commented on, `--language` (`-l`) the language, and `--format` (`-f`) `markdown` (the default) or `json`. A flag that is not valid, such as `--limit 7abc`, is refused before anything is read. It needs `OPENROUTER_API_KEY`, `OPENROUTER_EMBEDDING_MODEL`, which must name the model that embedded the senses, and `OPENROUTER_MODEL`. See the [core README](../sempientor-core/README.md#coining-words-for-a-meaning) for how a candidate is composed, scored and kept.

The typed description and the glosses of the candidates' parts are sent to a hosted model (OpenRouter), unlike the commands that call none: the description to be embedded and, when meaning is checked or commentary written, with the glosses.

Markdown shows each candidate with its parts, scores (`combined`, `fit` and `score`), flags and commentary, then the approximations: the ranking is fit times the stored reading's score, meaning is checked against existing words by a model only for the best fitting candidates, so a candidate not checked is not known to be free of a rival word, an affix is matched through the centroid of its induced senses or through its dictionary entry, whichever lies nearer, and applied through that sense, and the commentary is advisory, not history. `--format json` prints the whole result with these keys in this order: `description`, `language`, `includeDictionary`, `reason`, `meaningJudged`, `quotaExhausted`, `notes`, `composed`, `eligible`, `truncated`, `blocked`, `model`, `version` and `candidates`; each candidate has `rank`, `form`, `attested`, `occupants`, `corpusOccurrences`, `wordId`, `parts`, `scores`, `flags`, `rationale`, `commentary` and `commentaryFailure`.

The result goes to standard output and every log line to standard error, so `--format json` pipes cleanly. The command exits zero for any answer: no candidate (`reason` says why, for instance nothing embedded yet), a model that failed or ran out of daily quota part way (a line in `notes`, also written when fewer than 10 roots or affixes were found or matched affixes had no sense to apply; `meaningJudged` false, with a note too when the model's reply gave a verdict for no candidate, or candidates listed with no commentary, and `quotaExhausted` true for a spent quota), or a candidate the model gave no commentary for. A bad flag, a missing model variable and a failure that is not the model's, such as a database error, exit non-zero. It writes nothing but one graph thread per query, which holds the answer and is never resumed, so `ingest`, `morphemize`, `induce`, `embed` and `survey morphological` first give the richest answer.

## Embed senses

```bash
nx run sempientor-cli:start --args="embed"
nx run sempientor-cli:start --args="embed --limit 500000"
```

Embeds the senses that have no embedding, or whose stored model or dimensions differ from the configured ones, into `senses.embedding` through `@codebase/inference`, in requests of at most 500 and each written before the next. It runs as a graph run keyed by the model and dimensions: after every batch it checkpoints the last sense embedded, so `--limit` (`-n`) caps the senses one invocation embeds, and a run stopped by that limit or by the daily quota resumes after its last sense on the next invocation. Senses are ordered by the widest morpheme their word splits on (`word_morphemes`, the most words first; words with none last), then by sense id. Run `discover-affixes` first so the order exists. It needs `OPENROUTER_API_KEY` and `OPENROUTER_EMBEDDING_MODEL` (for example `nvidia/nemotron-3.5-embed-8b:free`) in `configuration/.env` or the environment; both are optional for every other command. Run `ingest` first. Logs how many senses were embedded and skipped, the requests sent, and the model and dimensions recorded. When the daily quota is spent it logs a warning and exits zero; run it again to resume. The daily count lives in memory in one process, so a rerun before the real window ends can reach OpenRouter's live 429, which is retried up to 10 times and then fails non-zero. A rerun with nothing missing sends no request.

## Induce

```bash
nx run sempientor-cli:start --args="induce"
nx run sempientor-cli:start --args="induce --form un --kind prefix --force"
```

Discovers each affix's senses, one prefix or suffix at a time, the one with most words first, as a resumable graph run: it clusters the embedded senses of the words split on it (`word_morphemes`), merges senses whose centroids are near-duplicates (cosine 0.9 or more), assigns every word that bears it to one sense, notes the base parts of speech each sense selects, has the configured model define each sense, and then writes the morpheme's senses and members in one transaction. A run stopped partway through an affix keeps the definitions it has, and the next run asks only for the missing ones. It then logs how the induced senses diverge from the dictionary's own affix entries. `--limit` caps how many affixes the run takes; a run stopped by it or by the quota leaves a checkpoint, and the next run with the same `--form`, `--kind`, `--language` and `--embedding-model` resumes at the next affix. It also stores each induced sense's centroid (the normalized mean of its members' embeddings) for `syntax`. `--maximum-senses` (2,000 by default) caps the embedded senses clustered for one affix: an affix with more is clustered from a stable sample, the same one on every run (see [Known limits](#known-limits)). It needs `OPENROUTER_API_KEY` and `OPENROUTER_MODEL`, and `ingest`, `morphemize`, `discover-affixes` and `embed` first. Without `--force` only senses lacking a definition are sent to the model, so a rerun spends nothing on defined senses and a re-cluster keeps the definitions of unchanged clusters; `--force` redefines every sense, one model call each, replacing its definition. A spent daily quota logs a warning and exits zero; run it again to resume. Senses the model could not define, including those whose requests kept timing out, are skipped, logged with their reasons and make the command exit non-zero after the diff has been logged; retry one affix with `--form` and `--kind`. Five timeouts in a row mean the model is down and stop the run at once; run it again to resume.

## Survey

```bash
nx run sempientor-cli:start --args="survey morphological"
nx run sempientor-cli:start --args="survey morphological --form un"
nx run sempientor-cli:start --args="learn-phonotactics"
nx run sempientor-cli:start --args="survey phonotactic --maximum-onset 2 --limit 500"
nx run sempientor-cli:start --args="survey semantic king#noun#0 --axis 'size=big#adj#0 vs small#adj#0' --axis 'age=old#adj#0 vs new#adj#0' --bins 5 --limit 100"
```

Composes the readings of a morphological survey: each induced affix sense applied to the roots it selects, one reading per spelling, with its parts in word order (`--minimum-productivity` drops thin senses, `--maximum-coinages-per-sense` caps bases, `--form` and `--language` narrow the run). A reading spelled as an existing word links to it, and a spelling that breaks English is kept and flagged. The survey's readings are then scored again. Logs the readings created and the survey's total, then the readings scored. Run `induce` first; no hosted model is called. A rerun under the same limits adds nothing already recorded, but it scores every reading again.

`survey phonotactic` enumerates the monosyllables the learned phonotactic statistics permit (`--maximum-onset`, `--maximum-nucleus` and `--maximum-coda` bound each slot, `--minimum-count` drops positions and pairs the corpus shows fewer times). Each sound an English word is pronounced as is recorded as a gap row in `phonotactic_gaps`, linked to the lowest-id word that carries it. The `--limit` best unattested sounds are recorded with their stored scores. Logs the same counts plus the sequences enumerated, attested and unattested, and the ten best gaps with their scores. Run `learn-phonotactics` first; no hosted model is called; `assay` refuses its surveys, which hold sounds rather than spellings.

Each kind takes only its own options: a `--size` on `morphological` or `phonotactic`, say, is refused with an error naming the kind and the option.

`survey semantic <seed...>` records the empty cells of a reduced space as gaps: meanings no word holds, one row each in `semantic_gaps`. The seeds and each `--axis 'name=positive vs negative'` (two to five, repeated) are what `reduce` takes; `--size` (300 by default, at most 1000) and `--part-of-speech` pick the domain, `--bins` cuts each axis into 2 to 10 equal-width bins (5 by default), and `--limit` caps the empty cells recorded (200 by default, at most 10000), best first: those touched by the most occupied cells. Logs the cells in the grid, occupied and empty, how many were created and how many were already recorded, whether the cap left cells out, and the ten best cells with their nearest senses. A seed that starts with `-`, such as an affix, must come after `--`, with the options before it: `survey semantic --axis 'size=big#adj#0 vs small#adj#0' --axis 'age=old#adj#0 vs new#adj#0' -- -ing`; inside an `--axis` value it needs no `--`. Each gap is labelled by its bins (`size:2/5 | age:5/5`), no word spells it, `assay` refuses the survey, and `review-export` does not list it, because gaps are not coinages. It reads only the database, needs `OPENROUTER_EMBEDDING_MODEL` to match the model that embedded the senses, and calls no model. A rerun under the same seeds, axes, bins, size and part of speech adds only the cells not yet recorded; the cells' meaning and limits are in the `sempientor-core` README.

## Load frequencies

```bash
nx run sempientor-cli:start --args="load-frequencies --file <path to a word<TAB>count corpus>"
```

Loads a local word-frequency corpus, one word, a tab and a whole count per line, into `corpus_frequencies` (`--language` names its language, `en` by default). Nothing is downloaded and a corpus is never committed: bring your own. Logs the lines read, the rows written, the malformed lines skipped, and the line a resumed run started after; rerunning after an interruption continues after the last committed batch, and a finished file is not read twice. The corpus feeds only the familiarity term of each reading's score. After loading a corpus late, rerun `survey morphological` to rescore the survey's readings.

## Assay

```bash
nx run sempientor-cli:start --args="assay <surveyId>"
nx run sempientor-cli:start --args="assay <surveyId> --judge-batch-size 20 --limit 2000"
```

Assays a survey's coinages a wave at a time, in one resumable run. A wave is the next unjudged coinages, every affix sense's best first, and goes through three phases before the next is picked: it embeds each coinage's composed gloss (500 to a request), places it against the nearest existing word from the database alone, marking a reading spelled as a word whose meaning is far from every sense of that word as a new sense, then has the configured model rate how clearly each reading reads as its meaning and scores it again. A wave holds 500 coinages, or a third of what is left of `--limit`, so even a small `--limit` yields judgments. `--limit` is one budget spent across the phases, each coinage counting once per phase it runs, and `--judge-batch-size` (10 by default) readings carry each judging request. Nothing is deleted or blocked. Logs the phases, the requests sent and the readings the judge could not rate. It needs `OPENROUTER_API_KEY`, `OPENROUTER_MODEL` and `OPENROUTER_EMBEDDING_MODEL`, and `survey morphological`, `embed` and `induce` first. Every request goes through the shared rate limiter. When the daily quota is spent it logs a warning and exits zero; run it again and it resumes in the phase and at the reading where it stopped. Any other error exits non-zero, including a provider-side 429 (not the local counter), which is retried and then rethrown. It refuses phonotactic and semantic surveys.

## Review export

```bash
nx run sempientor-cli:start --args="review-export <surveyId> --output review.md"
nx run sempientor-cli:start --args="review-export <surveyId> --output review.md --limit 20 --offset 20 --include-pending"
```

Writes the top readings of a survey to a Markdown file for review away from a terminal: each reading with its score, flags, parts (with their induced definitions), meaning verdict and judge rating, then a `Decision` and a `Definition` to fill in. Readings are ranked by score, then form, then id. `--limit` is 50 by default and at most 1000, `--offset` skips from the top, `--include-pending` also exports readings no judge has rated yet, `--output` is required and an existing file is refused unless `--overwrite` is passed. Readings that break English spelling, and existing words with no new sense, are left out. Readings already decided are left out unless `--include-decided` is passed, which lists them prefilled with their current decision and definition, so a definition, including a drafted one, can be corrected and imported again. It reads only the database and calls no hosted model, and running it again on the same database writes the same file. The file format is in the `sempientor-core` README.

## Review import

```bash
nx run sempientor-cli:start --args="review-import review.md"
```

Reads a file written by `review-export` and marked up away from a terminal: set each `Decision` to `approved`, `rejected` or `pending`, and write a `Definition` for each approved reading. The decision and definition are written onto that reading's own row. An approved reading with a definition is ready for the dictionary; an approved one without a definition is counted as awaiting one; a rejected one is recorded and never reaches the dictionary; `pending` is skipped. Importing the same file again changes nothing, and a changed decision or definition updates the row. It logs the summary: the counts per decision, the approvals still awaiting a definition, and each row it could not import with its row number. It imports the rest and exits zero even when rows had errors, so read the summary; a file that is not a review file exits non-zero. It reads only the file and the database and calls no hosted model. The rules are in the `sempientor-core` README.

## Review define

```bash
nx run sempientor-cli:start --args="review-define [surveyId]"
nx run sempientor-cli:start --args="review-define <surveyId> --batch-size 5 --limit 100"
```

Has the configured model write a definition for each reading approved without one, and writes it onto that reading. It takes only readings that are approved with no definition, so a definition a person wrote is never replaced, and rejected or pending readings are never touched. The model is shown how each reading is composed and writes several to a request (`--batch-size`, 5 by default, at most 25); `--limit` caps the readings a run takes (100 by default, at most 1000) and an optional survey narrows it. It needs `OPENROUTER_API_KEY` and `OPENROUTER_MODEL`, and `review-import` first. A reply the model got wrong is logged with its reason and the reading is tried again on the next run; this and the quota stop exit zero, so read the log. When the daily quota is spent it logs a warning and exits zero, keeping what it recorded; run it again to resume at the readings still awaiting a definition. Any other error exits non-zero. The prompt has never been run against a hosted model. The rules are in the `sempientor-core` README.

## Render dictionary

```bash
nx run sempientor-cli:start --args="render-dictionary"
nx run sempientor-cli:start --args="render-dictionary --output output/dictionary.md --overwrite"
```

Writes every approved reading that has a definition to a Markdown dictionary: alphabetical by word, each word once with its definitions and the parts that compose them, under a title, a generated-file note and the counts of words and coinages. With none it says so. `--output` defaults to `output/dictionary.md` in this project (the command runs from the project root), creating the folder if needed; an existing file is refused unless `--overwrite` is passed, so regenerating a committed dictionary needs the flag. It reads only the database and calls no hosted model, and the text holds no time or id, so the same readings write the same file. Its header carries a one-line attribution and points at [`output/LICENSE.md`](output/LICENSE.md), the hand-written record of the source data's license; the command never writes that file. What the text holds and how it is escaped are in the `sempientor-core` README.

## Render summaries

```bash
nx run sempientor-cli:start --args="render-summaries"
nx run sempientor-cli:start --args="render-summaries --output-directory output/surveys --overwrite"
```

Writes a Markdown summary of every survey to `output/surveys` in this project (`--output-directory` names another folder), creating it if needed, with an `index.md` listing them. Each summary says how many readings the survey composed, how many carry each flag, how many have a meaning judgment, and the review: approved, rejected, awaiting review and awaiting definition, with the coinages the approvals with definitions make. A survey with no readings says so, so a survey that composed nothing and one whose readings were never judged read differently. Files are named by the survey's label and a hash of its parameters, never its id, so a rebuilt database names them the same. If any file it would write already exists it writes none and refuses, unless `--overwrite` is passed; the check runs once up front, so the writes that follow are not atomic and a failure part way can leave some files new; it never deletes a file, so the summary of a survey that was deleted or rebuilt is left behind (a survey with changed parameters is a new survey and gets a new file). It reads only the database and calls no hosted model, and the text holds no time or id, so the same data writes the same files. Each summary and the index point at `output/LICENSE.md` under their title. What each summary holds is in the `sempientor-core` README.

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

It needs `embed` first and `OPENROUTER_EMBEDDING_MODEL`, which must name the model that embedded the senses: it makes no model call, but only senses embedded by that model are probed, and a sense with no embedding is refused. It reads only the database and records nothing. "Nearest" is approximate: the index takes a pool of 100 candidates by the first 1024 dimensions and the full vectors re-rank it, so each distance shown is exact but a truly nearer sense can be missed; there is no exact mode. See the [core README](../sempientor-core/README.md#point-probing) for how the point is computed.

## Reduce

```bash
nx run sempientor-cli:start --args="reduce 'swap#noun#0' --axis 'size=big#adj#0 vs small#adj#0' --axis 'age=old#adj#0 vs new#adj#0' --part-of-speech adj --limit 10"
```

Places the senses nearest a seed on two to five named axes and logs each axis's summary (minimum, maximum, mean, spread) and the first points with a coordinate per axis. The seed is a probe expression, as for `probe`. Each `--axis` (`-a`) is `name=positive vs negative`, the poles probe expressions too; a coordinate is the sense's cosine along the axis divided by half the pole separation, in pole units, so the positive pole sits at +1 and the negative at -1, and close poles stretch the range well past ±1 (poles nearer than 0.05 are refused). The domain is the nearest senses (`--size`, `-s`, 300 by default and at most 1000), optionally of one `--part-of-speech` (`-p`), applied inside the search, so a rare part of speech still fills `size` when the 1000-candidate pool reaches enough of it, and is an error when it reaches none. `--limit` (`-n`, 20 by default) sets how many points are listed.

The bare word `vs` divides the poles, so a lemma spelled `vs` is written `vs#noun` (or another part of speech). A lemma that starts with `-`, such as an affix, must be a seed after `--`, with the options before it: `reduce --axis 'size=big#adj#0 vs small#adj#0' --axis 'age=old#adj#0 vs new#adj#0' -- -ing`; inside an `--axis` value it needs no `--`.

It needs `embed` first and `OPENROUTER_EMBEDDING_MODEL`, as `probe` does, makes no model call and records nothing. See the [core README](../sempientor-core/README.md#domain-reduction) for how the domain and the coordinates are defined.

## Rerun to resume

Every long run is a graph run, and each batch is saved to a checkpoint. A run stopped by its `--limit` budget or by the daily quota leaves its thread unfinished. Rerunning the same command with the same arguments resumes that thread at the batch where it stopped and redoes nothing already done. Each invocation has its own budget, so a day's quota is one `--limit` run each day.

- `embed`: `--limit` caps the senses one run embeds; a rerun resumes after the last sense embedded, and a rerun with nothing missing sends no request.
- `induce`: `--limit` caps the affixes one run takes; a rerun resumes at the next affix.
- `assay`: `--limit` caps the coinages one run processes across its phases, and sizes its waves; a rerun resumes the wave, in the phase and at the coinage where it stopped. `assay` and `embed` take no `--offset`.
- `review-define`: a rerun resumes at the readings still awaiting a definition.
- `ingest`, `morphemize`, `backfill-pronunciations` and `load-frequencies` resume after the last committed batch of their file.
- `semant` and `syntax` record one thread per query and never resume one. `semant` keeps `--offset` to read further down its ranked readings.

A spent daily quota is not a failure: the run logs a warning and exits zero, and the next run resumes. The daily count lives in one process's memory, so a rerun before the provider's real window ends can meet its live 429, which is retried and then fails non-zero. Finish a pass before the data changes: a new `morphemize` or `discover-affixes` can reorder the senses `embed` has not reached. `induce` and `assay` also draw on the same daily allowance, so keep their days apart from an embedding day, or give them what the embedding left.

## Known limits

- **Survey depth.** `survey morphological` composes readings one split deep, an affix on a root, and takes no `--maximum-depth`. `syntax` also composes at depth one. The core composer accepts up to depth two, but no command sets it.
- **Phonotactic gaps are per form.** A `survey phonotactic` gap links one word, the lowest-id word spelled as that sound sequence, so `occupied` counts forms, not every word that shares one.
- **No unmorphemized marker.** `morphemize` writes nothing for a word whose etymology gives no decomposition, so such a word has no split and looks unprocessed, like a word the run never reached.
- **Migration `down` refuses rows.** The contract migration's `down` refuses while `morpheme_senses` or `morpheme_sense_members` hold rows, so rolling it back means clearing those tables first, which discards the induced definitions.
- **Stems are restored by rule.** A stem regains a silent `e` or a `y` and loses one doubled consonant by a spelling rule, so a restored form that is a word for another reason still counts as the stem.
- **Senses per affix.** `induce` clusters at most `--maximum-senses` embedded senses of one affix, 2,000 by default, taking a stable sample of any more: the first by the hash of each sense id, so a rerun takes the same ones, and an occurrence none of whose word's senses were sampled stays unassigned. The affixes it takes first (`-ed`, `-er`, `re-`) have far more senses than that.
- **Centroids after `induce` reruns.** A sense induced before the centroid column existed has none until `induce` runs again; until then `syntax` matches its affix through the dictionary's own entry for it.
- **`review-define` skips late approvals.** It pages through approved readings by id, so a reading approved after the thread passed its place waits until that thread finishes; the next run starts a new thread and takes it.
- **Places shift when the data changes.** See [rerun to resume](#rerun-to-resume).

## Test

```bash
nx run sempientor-cli:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-command-project](../../configuration/conformetry-templates/nestjs-command-project) conformetry template.

## What is committed

`output/dictionary.md`, `output/surveys/` and `output/LICENSE.md` are committed: the dictionary and summaries are the artifact, and the license record travels with them. Spell checking and ESLint skip the dictionary and summaries, which hold invented words and arbitrary text, and coinagerie does not scan them; ESLint skips them because `@eslint/markdown`'s `no-invalid-label-refs` crashes on a definition holding `://` and a dotted host, such as a URL, however the text is escaped; `LICENSE.md` is checked like any other file. The readings are not committed: they live in Postgres, and `.gitignore` leaves out `data/`, where the snapshots and the pronunciation and frequency files that feed them belong, and `review*.md` in this folder, the review exports. The header's relative license link dangles if `--output` or `--output-directory` points outside the default layout.
