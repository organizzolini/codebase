## Ingestion

`SempientorIngestionService` reads a lexicon stream, one kaikki.org JSON entry per line, into the `words`, `senses` and `pronunciations` tables. Only English entries are kept; a line that is not an entry is counted and skipped.

- `ingest({ identity, stream })` takes any stream of bytes or text, so a run never needs the network. `ingestFile(path)` names a local snapshot by its file name and size.
- Lines are written in batches, each in one transaction that also moves the stream's checkpoint in `ingestion_checkpoints`. After an interruption a rerun skips the committed lines, and a finished stream is not written twice.
- A word is keyed by language, lemma, part of speech and etymology number (0 when unnumbered); when two entries share a key the later one wins. A rerun prunes the senses and `lexicon` pronunciations the entry no longer has, and leaves pronunciations from other sources alone.

The integration test runs it against the genuine slice of the extract in [testing/fixtures](testing/fixtures/README.md).

## Test

```bash
nx run sempientor-core:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../configuration/conformetry-templates/nestjs-service-project) conformetry template.
