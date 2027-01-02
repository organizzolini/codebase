# Normalization

Written by the `postgresql-normalization` command, so do not edit it by hand.

It lists where tables repeat facts. A normal form is a ceiling, not a certificate: no violation was found up to it. Counts are rounded to two digits.

What is listed under low confidence rests on free text or on empty strings. It counts toward neither the repeated cells nor the normal form.

## Summary

| Table                               | Normal form                          | Repeated cells | Findings    |
| ----------------------------------- | ------------------------------------ | -------------- | ----------- |
| `sempientor.coinage_parts`          | not judged, only the schema was read | not tested     | 2 suspected |
| `sempientor.coinages`               | not judged, only the schema was read | not tested     | 2 suspected |
| `sempientor.corpus_frequencies`     | not judged, only the schema was read | not tested     | none        |
| `sempientor.morpheme_sense_members` | not judged, only the schema was read | not tested     | none        |
| `sempientor.morpheme_senses`        | not judged, only the schema was read | not tested     | 1 suspected |
| `sempientor.morpheme_speech_parts`  | not judged, only the schema was read | not tested     | 1 suspected |
| `sempientor.morphemes`              | not judged, only the schema was read | not tested     | 1 suspected |
| `sempientor.phonotactic_biphones`   | not judged, only the schema was read | not tested     | none        |
| `sempientor.phonotactic_gaps`       | not judged, only the schema was read | not tested     | none        |
| `sempientor.phonotactic_segments`   | not judged, only the schema was read | not tested     | none        |
| `sempientor.pronunciations`         | not judged, only the schema was read | not tested     | none        |
| `sempientor.semantic_gaps`          | not judged, only the schema was read | not tested     | 1 suspected |
| `sempientor.senses`                 | not judged, only the schema was read | not tested     | 1 suspected |
| `sempientor.surveys`                | not judged, only the schema was read | not tested     | 1 suspected |
| `sempientor.word_morphemes`         | not judged, only the schema was read | not tested     | 2 suspected |
| `sempientor.words`                  | not judged, only the schema was read | not tested     | 1 suspected |

## `sempientor.coinage_parts`

Suspected:

- `morpheme_id` may follow from any of these:
  - `coinage_id` through `last_sense_id` of `sempientor.coinages` and `morpheme_id` of `sempientor.morpheme_senses`
  - `sense_id` through `morpheme_id` of `sempientor.morpheme_senses`
- `sense_id` may follow from `coinage_id` through `last_sense_id` of `sempientor.coinages`.

## `sempientor.coinages`

Suspected:

- `nearest_word_id` and `word_id` may follow from `last_sense_id` through `morpheme_id` of `sempientor.morpheme_senses` and `word_id` of `sempientor.morphemes`.
- `definition` may follow from `last_sense_id` through `definition` of `sempientor.morpheme_senses`.

## `sempientor.morpheme_senses`

Suspected:

- `selected_parts_of_speech` may hold several values in one cell.

## `sempientor.morpheme_speech_parts`

Suspected:

- `word_count` may follow from `morpheme_id` through `word_count` of `sempientor.morphemes`.

## `sempientor.morphemes`

Suspected:

- `language` may follow from `word_id` through `language` of `sempientor.words`.

## `sempientor.semantic_gaps`

Suspected:

- `cell` may hold several values in one cell.

## `sempientor.senses`

Suspected:

- `examples` may hold several values in one cell.

## `sempientor.surveys`

Suspected:

- `parameters` may hold several values in one cell.

## `sempientor.word_morphemes`

Suspected:

- `word_id` may follow from `morpheme_id` through `word_id` of `sempientor.morphemes`.
- `in_wiktionary` may follow from `morpheme_id` through `in_wiktionary` of `sempientor.morphemes`.

## `sempientor.words`

Suspected:

- `hyphenation` may hold several values in one cell.
