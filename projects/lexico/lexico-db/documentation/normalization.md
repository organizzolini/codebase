# Normalization

Written by the `postgresql-normalization-measure` command, so do not edit it by hand.

It lists where tables repeat facts. A normal form is a ceiling, not a certificate: no violation was found up to it. Counts are rounded to two digits, and an estimated one comes from a sample of the rows.

A fully denormalized fact holds in every row tested, or the database keeps it so. A partially denormalized one fails in a few rows, and a score of 1.00 would be always. A possibly denormalized one is a guess from the schema that no rows have settled. A doubtfully denormalized one follows from free text, and counts toward neither the repeated cells nor the normal form.

## Summary

| Table                      | Normal form                                 | Repeated cells          | Denormalized facts               |
| -------------------------- | ------------------------------------------- | ----------------------- | -------------------------------- |
| `lexico.tokens`            | no violation found up to First Normal Form  | about 100,000,000 (26%) | 4 fully                          |
| `lexico.forms`             | no violation found up to Second Normal Form | about 1,900,000 (5%)    | 1 fully                          |
| `lexico.lines`             | no violation found up to First Normal Form  | 930,000 (8%)            | 1 fully                          |
| `lexico.texts`             | no violation found up to Second Normal Form | 1,400 (2%)              | 2 fully, 3 partially, 1 possibly |
| `lexico.authors`           | no violation found up to Fifth Normal Form  | none                    | 2 possibly                       |
| `lexico.inflections`       | no violation found up to Fifth Normal Form  | none confirmed          | 3 doubtfully                     |
| `lexico.lexemes`           | no violation found up to Fourth Normal Form | none                    | 2 fully                          |
| `lexico.library_sources`   | no violation found up to Fourth Normal Form | none                    | none                             |
| `lexico.library_texts`     | no violation found up to Fourth Normal Form | none                    | none                             |
| `lexico.principal_parts`   | no violation found up to Fourth Normal Form | none                    | 1 possibly                       |
| `lexico.pronunciations`    | no violation found up to Fourth Normal Form | none                    | none                             |
| `lexico.translations`      | no violation found up to Fourth Normal Form | none                    | 1 fully                          |
| `lexico.wiktionary_pages`  | no violation found up to Fifth Normal Form  | none                    | none                             |
| `lexico.word_forms`        | no violation found up to Fourth Normal Form | none                    | none                             |
| `lexico.word_lexemes`      | no violation found up to Fourth Normal Form | none                    | none                             |
| `lexico.words`             | no violation found up to Fifth Normal Form  | none                    | none                             |
| `lexico.lexeme_embeddings` | not judged, it holds no rows                | not tested              | 1 possibly                       |
| `lexico.query_embeddings`  | not judged, it holds no rows                | not tested              | 1 possibly                       |

## `lexico.tokens`

Fully denormalized:

| Repeated fact                                                                                                                                                                                                       | How much                      |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| `author_id` follows from each of: `line_id` through `author_id` of `lexico.lines`; `line_id` through `text_id` of `lexico.lines` and `author_id` of `lexico.texts`; `text_id` through `author_id` of `lexico.texts` | an estimated 28,000,000 times |
| `text_id` follows from `line_id` through `text_id` of `lexico.lines`                                                                                                                                                | an estimated 28,000,000 times |
| `is_punctuation` follows from `data`                                                                                                                                                                                | an estimated 25,000,000 times |
| `word_id` follows from `data`                                                                                                                                                                                       | an estimated 20,000,000 times |

## `lexico.forms`

Fully denormalized:

| Repeated fact                                | How much                     |
| -------------------------------------------- | ---------------------------- |
| `type` follows from `lexeme_id` and `number` | an estimated 1,900,000 times |

## `lexico.lines`

Fully denormalized:

| Repeated fact                                                            | How much      |
| ------------------------------------------------------------------------ | ------------- |
| `author_id` follows from `text_id` through `author_id` of `lexico.texts` | 930,000 times |

## `lexico.texts`

Fully denormalized:

| Repeated fact                                                                                                                       | How much        |
| ----------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| `author_id` follows from `parent_text_id`                                                                                           | 820 times       |
| `collection` follows from each of: `author_id` and `editors`; `author_id` and `print_year`; `editors` and `print_year`; `publisher` | up to 560 times |

Partially denormalized:

| Repeated fact                                                | How much                        |
| ------------------------------------------------------------ | ------------------------------- |
| `collection` mostly follows from `editors`                   | 470 times, with a score of 0.99 |
| `publisher` mostly follows from `editors` and `print_year`   | 410 times, with a score of 0.96 |
| `publisher` mostly follows from `author_id` and `print_year` | 390 times, with a score of 0.95 |

Possibly denormalized:

| Repeated fact                                  | How much    |
| ---------------------------------------------- | ----------- |
| `metadata` may hold several values in one cell | not counted |

## `lexico.authors`

Possibly denormalized:

| Repeated fact                                         | How much    |
| ----------------------------------------------------- | ----------- |
| `era` is derived from other columns, its comment says | not counted |
| `metadata` may hold several values in one cell        | not counted |

## `lexico.inflections`

Doubtfully denormalized:

| Repeated fact                                                | How much    |
| ------------------------------------------------------------ | ----------- |
| `case` follows from `other` (`other` holds free text)        | 6,300 times |
| `conjugation` follows from `other` (`other` holds free text) | 6,300 times |
| `type` follows from `other` (`other` holds free text)        | 6,300 times |

## `lexico.lexemes`

Fully denormalized:

| Repeated fact                                                             | How much    |
| ------------------------------------------------------------------------- | ----------- |
| `alphabetical` is a maintained copy: Postgres or TypeORM keeps it in step | not counted |
| `first_letter` is a maintained copy: Postgres or TypeORM keeps it in step | not counted |

## `lexico.principal_parts`

Possibly denormalized:

| Repeated fact                              | How much    |
| ------------------------------------------ | ----------- |
| `text` may hold several values in one cell | not counted |

## `lexico.translations`

Fully denormalized:

| Repeated fact                                                                             | How much    |
| ----------------------------------------------------------------------------------------- | ----------- |
| `translation_full_text_search` is a maintained copy: Postgres or TypeORM keeps it in step | not counted |

## `lexico.lexeme_embeddings`

Possibly denormalized:

| Repeated fact                                   | How much    |
| ----------------------------------------------- | ----------- |
| `embedding` may hold several values in one cell | not counted |

## `lexico.query_embeddings`

Possibly denormalized:

| Repeated fact                                   | How much    |
| ----------------------------------------------- | ----------- |
| `embedding` may hold several values in one cell | not counted |

## Not tested

- it holds no rows: `lexico.lexeme_embeddings`, `lexico.query_embeddings`
- too few repeated values in the sample: `lexico.forms` (`degree`, `form_case`, `gender`, `lexeme_id`, `mood`, `number`, `person`, `tense`, `type`, `voice`)
