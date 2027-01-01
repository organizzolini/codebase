# Normalization

Written by the `postgresql-normalization` command, so do not edit it by hand.

It lists where tables repeat facts. A normal form is a ceiling, not a certificate: no violation was found up to it. Counts are rounded to two digits.

## Summary

| Table                                   | Normal form                           | Repeated cells | Findings                   |
| --------------------------------------- | ------------------------------------- | -------------- | -------------------------- |
| `enumerrans.aliquot_edges`              | no violation found up to 4NF          | none           | none                       |
| `enumerrans.divisor_edges`              | no violation found up to 4NF          | none           | none                       |
| `enumerrans.measures`                   | no violation found up to 4NF          | none           | none                       |
| `enumerrans.metric_expressions`         | no violation found up to 4NF          | none           | 1 suspected                |
| `enumerrans.metric_expressions_closure` | no violation found up to 4NF          | none           | 1 confirmed                |
| `enumerrans.metrics`                    | no violation found up to 4NF          | none           | none                       |
| `enumerrans.number_tags`                | no violation found up to 4NF          | none           | none                       |
| `enumerrans.numbers`                    | no violation found up to 2NF          | 520,000 (3%)   | 2 confirmed, 4 almost true |
| `enumerrans.oeis_sequences`             | no violation found up to 4NF          | none           | none                       |
| `enumerrans.tag_edges`                  | no violation found up to 4NF          | none           | none                       |
| `enumerrans.tag_oeis_sequences`         | no violation found up to 4NF          | none           | none                       |
| `enumerrans.tags`                       | not judged, no dependency was decided | none confirmed | none                       |

## `enumerrans.metric_expressions`

Suspected:

- `parent_id` may lead to the same row of `enumerrans.metric_expressions` as `metric_id` through `expression_id` of `enumerrans.metrics`.

## `enumerrans.metric_expressions_closure`

Confirmed:

- `ancestor_id` is a maintained copy: Postgres or TypeORM keeps it in step.

## `enumerrans.numbers`

Confirmed:

- `aliquot_sum → quasi_aliquot_sum`: `quasi_aliquot_sum` follows from `aliquot_sum`, so it repeats 520,000 times.
- `quasi_aliquot_sum → aliquot_sum`: `aliquot_sum` follows from `quasi_aliquot_sum`. The repeats of `aliquot_sum` are not counted, since those of the opposite finding already are.

Almost true:

- `aliquot_sum → aliquot_length, quasi_aliquot_length`: `aliquot_length` and `quasi_aliquot_length` almost always follow from `aliquot_sum`, so `aliquot_length` repeats 450,000 times and `quasi_aliquot_length` repeats 520,000 times. Their scores are 0.99 and 0.99, where 1.00 is always.
- `quasi_aliquot_sum → aliquot_length, quasi_aliquot_length`: `aliquot_length` and `quasi_aliquot_length` almost always follow from `quasi_aliquot_sum`, so `aliquot_length` repeats 450,000 times and `quasi_aliquot_length` repeats 520,000 times. Their scores are 0.99 and 0.99, where 1.00 is always.

## Not tested

- a view: `enumerrans.tag_trees`
- some of its tests, since a table gets 2 minutes: `enumerrans.numbers` (`aliquot_length`, `aliquot_sum`, `bi_unitary_divisor_sum`, `divisor_count`, `divisor_sum`, `infinitary_divisor_sum`, `quasi_aliquot_length`, `quasi_aliquot_sum`, `unitary_aliquot_sum`, `unitary_divisor_count`, `unitary_divisor_sum`)
- too few repeated values in the sample: `enumerrans.aliquot_edges` (`source`, `target`)
