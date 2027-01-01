# Normalization

Written by the `postgresql-normalization` command, so do not edit it by hand.

It lists where tables repeat facts. A normal form is a ceiling, not a certificate: no violation was found up to it. Counts are rounded to two digits.

## Summary

| Table                               | Normal form                          | Repeated cells | Findings    |
| ----------------------------------- | ------------------------------------ | -------------- | ----------- |
| `sempientor.coinage_parts`          | not judged, only the schema was read | not tested     | 4 suspected |
| `sempientor.coinages`               | not judged, only the schema was read | not tested     | 3 suspected |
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
| `sempientor.word_morphemes`         | not judged, only the schema was read | not tested     | 3 suspected |
| `sempientor.words`                  | not judged, only the schema was read | not tested     | 1 suspected |

## `sempientor.coinage_parts`

Suspected:

- `morpheme_id` may lead to the same row of `sempientor.morphemes` as `coinage_id` through `last_sense_id` of `sempientor.coinages` and `morpheme_id` of `sempientor.morpheme_senses`.
- `morpheme_id` may lead to the same row of `sempientor.morphemes` as `sense_id` through `morpheme_id` of `sempientor.morpheme_senses`.
- `sense_id` may lead to the same row of `sempientor.morpheme_senses` as `coinage_id` through `last_sense_id` of `sempientor.coinages`.
- `morpheme_id` may match `morpheme_id` of the row of `sempientor.morpheme_senses` that `sense_id` leads to.

## `sempientor.coinages`

Suspected:

- `nearest_word_id` may lead to the same row of `sempientor.words` as `last_sense_id` through `morpheme_id` of `sempientor.morpheme_senses` and `word_id` of `sempientor.morphemes`.
- `word_id` may lead to the same row of `sempientor.words` as `last_sense_id` through `morpheme_id` of `sempientor.morpheme_senses` and `word_id` of `sempientor.morphemes`.
- `definition` may match `definition` of the row of `sempientor.morpheme_senses` that `last_sense_id` leads to.

## `sempientor.morpheme_senses`

Suspected:

- `selected_parts_of_speech` may hold several values in one cell.

## `sempientor.morpheme_speech_parts`

Suspected:

- `word_count` may match `word_count` of the row of `sempientor.morphemes` that `morpheme_id` leads to.

## `sempientor.morphemes`

Suspected:

- `language` may match `language` of the row of `sempientor.words` that `word_id` leads to.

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

- `word_id` may lead to the same row of `sempientor.words` as `morpheme_id` through `word_id` of `sempientor.morphemes`.
- `in_wiktionary` may match `in_wiktionary` of the row of `sempientor.morphemes` that `morpheme_id` leads to.
- `word_id` may match `word_id` of the row of `sempientor.morphemes` that `morpheme_id` leads to.

## `sempientor.words`

Suspected:

- `hyphenation` may hold several values in one cell.
