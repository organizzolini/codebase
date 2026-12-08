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

## Test

```bash
nx run sempientor-core:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../configuration/conformetry-templates/nestjs-service-project) conformetry template.
