# Normalization

Written by the `postgresql-normalization` command, so do not edit it by hand.

It lists where tables repeat facts. A normal form is a ceiling, not a certificate: no violation was found up to it. Counts are rounded to two digits.

## Summary

| Table                      | Normal form                          | Repeated cells          | Findings                                |
| -------------------------- | ------------------------------------ | ----------------------- | --------------------------------------- |
| `lexico.authors`           | no violation found up to 4NF         | none                    | 2 suspected                             |
| `lexico.forms`             | no violation found up to 2NF         | about 1,900,000 (5%)    | 1 confirmed                             |
| `lexico.inflections`       | no violation found up to 2NF         | 19,000 (3%)             | 3 confirmed                             |
| `lexico.lexeme_embeddings` | not judged, it holds no rows         | not tested              | 1 suspected                             |
| `lexico.lexemes`           | no violation found up to 4NF         | none                    | 2 confirmed                             |
| `lexico.library_sources`   | no violation found up to 4NF         | none                    | none                                    |
| `lexico.library_texts`     | no violation found up to 4NF         | none                    | none                                    |
| `lexico.lines`             | no violation found up to 1NF         | 930,000 (8%)            | 3 confirmed                             |
| `lexico.principal_parts`   | no violation found up to 4NF         | none                    | 1 suspected                             |
| `lexico.pronunciations`    | no violation found up to 4NF         | none                    | none                                    |
| `lexico.query_embeddings`  | not judged, it holds no rows         | not tested              | 1 suspected                             |
| `lexico.texts`             | no violation found up to 2NF         | 1,400 (2%)              | 5 confirmed, 3 almost true, 1 suspected |
| `lexico.tokens`            | no violation found up to 1NF         | about 100,000,000 (26%) | 12 confirmed, 1 almost true             |
| `lexico.translations`      | no violation found up to 4NF         | none                    | 1 confirmed                             |
| `lexico.wiktionary_pages`  | not judged, its rows were not tested | not tested              | none                                    |
| `lexico.word_forms`        | no violation found up to 4NF         | none                    | none                                    |
| `lexico.word_lexemes`      | no violation found up to 4NF         | none                    | none                                    |
| `lexico.words`             | no violation found up to 4NF         | none                    | none                                    |

## `lexico.authors`

Suspected:

- `era` is derived from other columns, its comment says.
- `metadata` may hold several values in one cell.

## `lexico.forms`

Confirmed:

- `lexeme_id, number → type`: `type` follows from `lexeme_id` and `number`, so it repeats an estimated 1,900,000 times, judging by a sample of the rows.

## `lexico.inflections`

Confirmed:

- `other → case, conjugation, type`: `case`, `conjugation` and `type` follow from `other`, so `case` repeats 6,300 times, `conjugation` repeats 6,300 times and `type` repeats 6,300 times.

## `lexico.lexeme_embeddings`

Suspected:

- `embedding` may hold several values in one cell.

## `lexico.lexemes`

Confirmed:

- `alphabetical` is a maintained copy: Postgres or TypeORM keeps it in step.
- `first_letter` is a maintained copy: Postgres or TypeORM keeps it in step.

## `lexico.lines`

Confirmed:

- `text_id → author_id`: `author_id` follows from `text_id`, so it repeats 930,000 times.
- `author_id` leads to the same row of `lexico.authors` as `text_id` through `author_id` of `lexico.texts`, so it repeats 930,000 times.
- `author_id` matches `author_id` of the row of `lexico.texts` that `text_id` leads to, so it repeats 930,000 times.

## `lexico.principal_parts`

Suspected:

- `text` may hold several values in one cell.

## `lexico.query_embeddings`

Suspected:

- `embedding` may hold several values in one cell.

## `lexico.texts`

Confirmed:

- `author_id, editors → collection`: `collection` follows from `author_id` and `editors`, so it repeats 420 times.
- `author_id, print_year → collection`: `collection` follows from `author_id` and `print_year`, so it repeats 400 times.
- `editors, print_year → collection`: `collection` follows from `editors` and `print_year`, so it repeats 420 times.
- `parent_text_id → author_id`: `author_id` follows from `parent_text_id`, so it repeats 820 times.
- `publisher → collection`: `collection` follows from `publisher`, so it repeats 560 times.

Almost true:

- `author_id, print_year → publisher`: `publisher` almost always follows from `author_id` and `print_year`, so it repeats 390 times. Its score is 0.95, where 1.00 is always.
- `editors → collection`: `collection` almost always follows from `editors`, so it repeats 470 times. Its score is 0.99, where 1.00 is always.
- `editors, print_year → publisher`: `publisher` almost always follows from `editors` and `print_year`, so it repeats 410 times. Its score is 0.96, where 1.00 is always.

Suspected:

- `metadata` may hold several values in one cell.

## `lexico.tokens`

Confirmed:

- `data → is_punctuation, word_id`: `is_punctuation` and `word_id` follow from `data`, so `is_punctuation` repeats an estimated 25,000,000 times and `word_id` repeats an estimated 20,000,000 times, judging by a sample of the rows.
- `line_id → author_id, text_id`: `author_id` and `text_id` follow from `line_id`, so `author_id` repeats an estimated 26,000,000 times and `text_id` repeats an estimated 26,000,000 times, judging by a sample of the rows.
- `text_id → author_id`: `author_id` follows from `text_id`, so it repeats an estimated 28,000,000 times, judging by a sample of the rows.
- `author_id` leads to the same row of `lexico.authors` as `line_id` through `author_id` of `lexico.lines`, so it repeats an estimated 28,000,000 times, judging by a sample of the rows.
- `author_id` leads to the same row of `lexico.authors` as `line_id` through `text_id` of `lexico.lines` and `author_id` of `lexico.texts`, so it repeats an estimated 28,000,000 times, judging by a sample of the rows.
- `author_id` leads to the same row of `lexico.authors` as `text_id` through `author_id` of `lexico.texts`, so it repeats an estimated 28,000,000 times, judging by a sample of the rows.
- `text_id` leads to the same row of `lexico.texts` as `line_id` through `text_id` of `lexico.lines`, so it repeats an estimated 28,000,000 times, judging by a sample of the rows.
- `author_id` matches `author_id` of the row of `lexico.lines` that `line_id` leads to, so it repeats an estimated 28,000,000 times, judging by a sample of the rows.
- `author_id` matches `author_id` of the row of `lexico.texts` that `text_id` leads to, so it repeats an estimated 28,000,000 times, judging by a sample of the rows.
- `text_id` matches `text_id` of the row of `lexico.lines` that `line_id` leads to, so it repeats an estimated 28,000,000 times, judging by a sample of the rows.

Almost true:

- `data` matches `data` of the row of `lexico.words` that `word_id` leads to, in 88% of the rows of a sample. It may keep an earlier value on purpose.

## `lexico.translations`

Confirmed:

- `translation_full_text_search` is a maintained copy: Postgres or TypeORM keeps it in step.

## Not tested

- a query was canceled, for example by the statement timeout: `lexico.wiktionary_pages`
- it holds no rows: `lexico.lexeme_embeddings`, `lexico.query_embeddings`
- it is not deployed yet: `lexico.lexemes` (`alphabetical`)
- too few repeated values in the sample: `lexico.forms` (`degree`, `form_case`, `gender`, `lexeme_id`, `mood`, `number`, `person`, `tense`, `type`, `voice`)
