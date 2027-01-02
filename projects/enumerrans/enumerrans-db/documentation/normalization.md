# Normalization

Written by the `postgresql-normalization-measure` command, so do not edit it by hand.

It lists where tables repeat facts. A normal form is a ceiling, not a certificate: no violation was found up to it. Counts are rounded to two digits, and an estimated one comes from a sample of the rows.

A fully denormalized fact holds in every row tested, or the database keeps it so. A partially denormalized one fails in a few rows, and a score of 1.00 would be always. A possibly denormalized one is a guess from the schema that no rows have settled. A doubtfully denormalized one follows from free text, and counts toward neither the repeated cells nor the normal form.

## Summary

| Table                                   | Normal form                                     | Repeated cells | Denormalized facts   |
| --------------------------------------- | ----------------------------------------------- | -------------- | -------------------- |
| `enumerrans.numbers`                    | no violation found up to Second Normal Form     | 520,000 (3%)   | 1 fully, 4 partially |
| `enumerrans.aliquot_edges`              | no violation found up to Boyce-Codd Normal Form | none           | none                 |
| `enumerrans.divisor_edges`              | no violation found up to Fifth Normal Form      | none           | none                 |
| `enumerrans.measures`                   | no violation found up to Fifth Normal Form      | none           | none                 |
| `enumerrans.metric_expressions`         | no violation found up to Fifth Normal Form      | none           | 1 possibly           |
| `enumerrans.metric_expressions_closure` | no violation found up to Fifth Normal Form      | none           | 1 fully              |
| `enumerrans.metrics`                    | no violation found up to Fifth Normal Form      | none           | none                 |
| `enumerrans.number_tags`                | no violation found up to Fifth Normal Form      | none           | none                 |
| `enumerrans.oeis_sequences`             | no violation found up to Fifth Normal Form      | none           | none                 |
| `enumerrans.tag_edges`                  | no violation found up to Fifth Normal Form      | none           | none                 |
| `enumerrans.tag_oeis_sequences`         | no violation found up to Fifth Normal Form      | none           | none                 |
| `enumerrans.tags`                       | not judged, no dependency was decided           | none confirmed | none                 |

## `enumerrans.numbers`

Fully denormalized:

| Repeated fact                                                             | How much      |
| ------------------------------------------------------------------------- | ------------- |
| `aliquot_sum` follows from `quasi_aliquot_sum` (and the other way around) | 520,000 times |

Partially denormalized:

| Repeated fact                                                  | How much                            |
| -------------------------------------------------------------- | ----------------------------------- |
| `quasi_aliquot_length` mostly follows from `aliquot_sum`       | 520,000 times, with a score of 0.99 |
| `quasi_aliquot_length` mostly follows from `quasi_aliquot_sum` | 520,000 times, with a score of 0.99 |
| `aliquot_length` mostly follows from `aliquot_sum`             | 450,000 times, with a score of 0.99 |
| `aliquot_length` mostly follows from `quasi_aliquot_sum`       | 450,000 times, with a score of 0.99 |

## `enumerrans.metric_expressions`

Possibly denormalized:

| Repeated fact                                                                           | How much    |
| --------------------------------------------------------------------------------------- | ----------- |
| `parent_id` may follow from `metric_id` through `expression_id` of `enumerrans.metrics` | not counted |

## `enumerrans.metric_expressions_closure`

Fully denormalized:

| Repeated fact                                                            | How much    |
| ------------------------------------------------------------------------ | ----------- |
| `ancestor_id` is a maintained copy: Postgres or TypeORM keeps it in step | not counted |

## Not tested

- a view: `enumerrans.tag_trees`
- Fourth and Fifth Normal Form, since only a sample of its rows is read: `enumerrans.aliquot_edges` (`kind`, `source`, `target`)
- some of its tests, since a table gets 2 minutes: `enumerrans.numbers` (`aliquot_length`, `aliquot_sum`, `bi_unitary_divisor_sum`, `divisor_count`, `divisor_sum`, `infinitary_divisor_sum`, `quasi_aliquot_length`, `quasi_aliquot_sum`, `unitary_aliquot_sum`, `unitary_divisor_count`, `unitary_divisor_sum`)
- too few repeated values in the sample: `enumerrans.aliquot_edges` (`source`, `target`)
