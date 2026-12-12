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

## Morphemize

```bash
nx run sempientor-cli:start --args="morphemize --file <path to a kaikki.org English JSONL snapshot>"
```

Reads the snapshot's etymology templates into the morphemes composing each ingested word, each classified as a root, prefix, suffix, infix, interfix or circumfix by where it attaches, and records the words the templates do not decompose as unmorphemized. Logs how many entries were read, how many words were decomposed or unmorphemized, how many entries matched no ingested word, how many lines were skipped, and which line the run resumed from. Run `ingest` first, on the same snapshot; rerunning after an interruption continues after the last committed batch, and a rerun under a new file name or size rewrites each word's readings and removes the morphemes nothing uses any more.

## Test

```bash
nx run sempientor-cli:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-command-project](../../configuration/conformetry-templates/nestjs-command-project) conformetry template.
