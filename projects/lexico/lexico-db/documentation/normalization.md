# Normalization

Written by the `postgresql-normalization` command, so do not edit it by hand.

It lists where tables repeat facts. A normal form is a ceiling, not a certificate: no violation was found up to it. Counts are rounded to two digits.

What is listed under low confidence rests on free text or on empty strings. It counts toward neither the repeated cells nor the normal form.

## Summary

| Table                      | Normal form                  | Repeated cells          | Findings                                |
| -------------------------- | ---------------------------- | ----------------------- | --------------------------------------- |
| `lexico.tokens`            | no violation found up to 1NF | about 100,000,000 (26%) | 3 confirmed, 1 almost true              |
| `lexico.forms`             | no violation found up to 2NF | about 1,900,000 (5%)    | 1 confirmed                             |
| `lexico.lines`             | no violation found up to 1NF | 930,000 (8%)            | 1 confirmed                             |
| `lexico.texts`             | no violation found up to 2NF | 1,400 (2%)              | 2 confirmed, 2 almost true, 1 suspected |
| `lexico.authors`           | no violation found up to 4NF | none                    | 2 suspected                             |
| `lexico.inflections`       | no violation found up to 4NF | none confirmed          | 2 low confidence                        |
| `lexico.lexemes`           | no violation found up to 4NF | none                    | 2 confirmed                             |
| `lexico.library_sources`   | no violation found up to 4NF | none                    | none                                    |
| `lexico.library_texts`     | no violation found up to 4NF | none                    | none                                    |
| `lexico.principal_parts`   | no violation found up to 4NF | none                    | 1 suspected                             |
| `lexico.pronunciations`    | no violation found up to 4NF | none                    | none                                    |
| `lexico.translations`      | no violation found up to 4NF | none                    | 1 confirmed                             |
| `lexico.wiktionary_pages`  | no violation found up to 4NF | none                    | none                                    |
| `lexico.word_forms`        | no violation found up to 4NF | none                    | none                                    |
| `lexico.word_lexemes`      | no violation found up to 4NF | none                    | none                                    |
| `lexico.words`             | no violation found up to 4NF | none                    | none                                    |
| `lexico.lexeme_embeddings` | not judged, it holds no rows | not tested              | 1 suspected                             |
| `lexico.query_embeddings`  | not judged, it holds no rows | not tested              | 1 suspected                             |

## `lexico.tokens`

Confirmed:

- `is_punctuation` and `word_id` follow from `data`, so `is_punctuation` repeats an estimated 25,000,000 times and `word_id` repeats an estimated 20,000,000 times, judging by a sample of the rows.
- `author_id` follows from each of these, so it repeats an estimated 28,000,000 times, judging by a sample of the rows:
  - `line_id` through `author_id` of `lexico.lines`
  - `line_id` through `text_id` of `lexico.lines` and `author_id` of `lexico.texts`
  - `text_id` through `author_id` of `lexico.texts`
- `text_id` follows from `line_id` through `text_id` of `lexico.lines`, so it repeats an estimated 28,000,000 times, judging by a sample of the rows.

Almost true:

- `data` mostly follows from `word_id` through `data` of `lexico.words` (in 88% of the rows of a sample, and may keep an earlier value on purpose).

## `lexico.forms`

Confirmed:

- `type` follows from `lexeme_id` and `number`, so it repeats an estimated 1,900,000 times, judging by a sample of the rows.

## `lexico.lines`

Confirmed:

- `author_id` follows from `text_id` through `author_id` of `lexico.texts`, so it repeats 930,000 times.

## `lexico.texts`

Confirmed:

- `author_id` follows from `parent_text_id`, so it repeats 820 times.
- `collection` follows from each of these, so it repeats up to 560 times:
  - `publisher`
  - `author_id` and `editors`
  - `editors` and `print_year`
  - `author_id` and `print_year`

Almost true:

- `collection` mostly follows from `editors` (with a score of 0.99, where 1.00 is always), so it repeats 470 times.
- `publisher` mostly follows from each of these, so it repeats up to 410 times:
  - `editors` and `print_year` (with a score of 0.96, where 1.00 is always)
  - `author_id` and `print_year` (with a score of 0.95, where 1.00 is always)

Suspected:

- `metadata` may hold several values in one cell.

## `lexico.authors`

Suspected:

- `era` is derived from other columns, its comment says.
- `metadata` may hold several values in one cell.

## `lexico.inflections`

Low confidence:

- `conjugation` and `type` follow from `other` (`other` holds free text), so `conjugation` repeats 6,300 times and `type` repeats 6,300 times.
- `case` follows from `other` (`other` holds free text, most of the repeats are empty strings), so it repeats 6,300 times.

## `lexico.lexemes`

Confirmed:

- `alphabetical` is a maintained copy: Postgres or TypeORM keeps it in step.
- `first_letter` is a maintained copy: Postgres or TypeORM keeps it in step.

## `lexico.principal_parts`

Suspected:

- `text` may hold several values in one cell.

## `lexico.translations`

Confirmed:

- `translation_full_text_search` is a maintained copy: Postgres or TypeORM keeps it in step.

## `lexico.lexeme_embeddings`

Suspected:

- `embedding` may hold several values in one cell.

## `lexico.query_embeddings`

Suspected:

- `embedding` may hold several values in one cell.

## Not tested

- it holds no rows: `lexico.lexeme_embeddings`, `lexico.query_embeddings`
- too few repeated values in the sample: `lexico.forms` (`degree`, `form_case`, `gender`, `lexeme_id`, `mood`, `number`, `person`, `tense`, `type`, `voice`)
