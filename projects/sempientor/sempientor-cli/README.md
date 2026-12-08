## Ingest

```bash
nx run sempientor-cli:start --args="ingest --file <path to a kaikki.org English JSONL snapshot>"
```

Logs how many entries were read, how many words, senses and pronunciations were written, how many lines were skipped, and which line the run resumed from. Rerunning after an interruption continues after the last committed batch.

## Backfill pronunciations

```bash
nx run sempientor-cli:start --args="backfill-pronunciations --file <path to a CMU Pronouncing Dictionary file>"
```

Reads the CMU Pronouncing Dictionary into IPA pronunciations for the English words that have no lexicon pronunciation. Logs how many entries were read, how many pronunciations were written, how many matches were skipped because the word already has a lexicon pronunciation, how many entries matched no word, and which line the run resumed from. Run `ingest` first; rerunning after an interruption continues after the last committed batch.

## Test

```bash
nx run sempientor-cli:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-command-project](../../configuration/conformetry-templates/nestjs-command-project) conformetry template.
