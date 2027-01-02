# Normalization

Written by the `postgresql-normalization-measure` command, so do not edit it by hand.

It lists where tables repeat facts. A normal form is a ceiling, not a certificate: no violation was found up to it. Counts are rounded to two digits, and an estimated one comes from a sample of the rows.

A fully denormalized fact holds in every row tested, or the database keeps it so. A partially denormalized one fails in a few rows, and a score of 1.00 would be always. A possibly denormalized one is a guess from the schema that no rows have settled. A doubtfully denormalized one follows from free text, and counts toward neither the repeated cells nor the normal form.

## Summary

| Table                               | Normal form                          | Repeated cells | Denormalized facts |
| ----------------------------------- | ------------------------------------ | -------------- | ------------------ |
| `sempientor.coinage_parts`          | not judged, only the schema was read | not tested     | 2 possibly         |
| `sempientor.coinages`               | not judged, only the schema was read | not tested     | 3 possibly         |
| `sempientor.corpus_frequencies`     | not judged, only the schema was read | not tested     | none               |
| `sempientor.morpheme_sense_members` | not judged, only the schema was read | not tested     | none               |
| `sempientor.morpheme_senses`        | not judged, only the schema was read | not tested     | 1 possibly         |
| `sempientor.morpheme_speech_parts`  | not judged, only the schema was read | not tested     | 1 possibly         |
| `sempientor.morphemes`              | not judged, only the schema was read | not tested     | 1 possibly         |
| `sempientor.phonotactic_biphones`   | not judged, only the schema was read | not tested     | none               |
| `sempientor.phonotactic_gaps`       | not judged, only the schema was read | not tested     | none               |
| `sempientor.phonotactic_segments`   | not judged, only the schema was read | not tested     | none               |
| `sempientor.pronunciations`         | not judged, only the schema was read | not tested     | none               |
| `sempientor.semantic_gaps`          | not judged, only the schema was read | not tested     | 1 possibly         |
| `sempientor.senses`                 | not judged, only the schema was read | not tested     | 1 possibly         |
| `sempientor.surveys`                | not judged, only the schema was read | not tested     | 1 possibly         |
| `sempientor.word_morphemes`         | not judged, only the schema was read | not tested     | 2 possibly         |
| `sempientor.words`                  | not judged, only the schema was read | not tested     | 1 possibly         |

## `sempientor.coinage_parts`

Possibly denormalized:

| Repeated fact                                                                                                                                                                                                           | How much    |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `morpheme_id` may follow from any of: `coinage_id` through `last_sense_id` of `sempientor.coinages` and `morpheme_id` of `sempientor.morpheme_senses`; `sense_id` through `morpheme_id` of `sempientor.morpheme_senses` | not counted |
| `sense_id` may follow from `coinage_id` through `last_sense_id` of `sempientor.coinages`                                                                                                                                | not counted |

## `sempientor.coinages`

Possibly denormalized:

| Repeated fact                                                                                                                                   | How much    |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `definition` may follow from `last_sense_id` through `definition` of `sempientor.morpheme_senses`                                               | not counted |
| `nearest_word_id` may follow from `last_sense_id` through `morpheme_id` of `sempientor.morpheme_senses` and `word_id` of `sempientor.morphemes` | not counted |
| `word_id` may follow from `last_sense_id` through `morpheme_id` of `sempientor.morpheme_senses` and `word_id` of `sempientor.morphemes`         | not counted |

## `sempientor.morpheme_senses`

Possibly denormalized:

| Repeated fact                                                  | How much    |
| -------------------------------------------------------------- | ----------- |
| `selected_parts_of_speech` may hold several values in one cell | not counted |

## `sempientor.morpheme_speech_parts`

Possibly denormalized:

| Repeated fact                                                                             | How much    |
| ----------------------------------------------------------------------------------------- | ----------- |
| `word_count` may follow from `morpheme_id` through `word_count` of `sempientor.morphemes` | not counted |

## `sempientor.morphemes`

Possibly denormalized:

| Repeated fact                                                                 | How much    |
| ----------------------------------------------------------------------------- | ----------- |
| `language` may follow from `word_id` through `language` of `sempientor.words` | not counted |

## `sempientor.semantic_gaps`

Possibly denormalized:

| Repeated fact                              | How much    |
| ------------------------------------------ | ----------- |
| `cell` may hold several values in one cell | not counted |

## `sempientor.senses`

Possibly denormalized:

| Repeated fact                                  | How much    |
| ---------------------------------------------- | ----------- |
| `examples` may hold several values in one cell | not counted |

## `sempientor.surveys`

Possibly denormalized:

| Repeated fact                                    | How much    |
| ------------------------------------------------ | ----------- |
| `parameters` may hold several values in one cell | not counted |

## `sempientor.word_morphemes`

Possibly denormalized:

| Repeated fact                                                                                   | How much    |
| ----------------------------------------------------------------------------------------------- | ----------- |
| `in_wiktionary` may follow from `morpheme_id` through `in_wiktionary` of `sempientor.morphemes` | not counted |
| `word_id` may follow from `morpheme_id` through `word_id` of `sempientor.morphemes`             | not counted |

## `sempientor.words`

Possibly denormalized:

| Repeated fact                                     | How much    |
| ------------------------------------------------- | ----------- |
| `hyphenation` may hold several values in one cell | not counted |
