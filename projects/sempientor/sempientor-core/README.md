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

## Test

```bash
nx run sempientor-core:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../configuration/conformetry-templates/nestjs-service-project) conformetry template.
