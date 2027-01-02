# Normalization

Written by the `postgresql-normalization` command, so do not edit it by hand.

It lists where tables repeat facts. A normal form is a ceiling, not a certificate: no violation was found up to it. Counts are rounded to two digits.

What is listed under low confidence rests on free text or on empty strings. It counts toward neither the repeated cells nor the normal form.

## Summary

| Table                                   | Normal form                           | Repeated cells | Findings                   |
| --------------------------------------- | ------------------------------------- | -------------- | -------------------------- |
| `enumerrans.numbers`                    | no violation found up to 2NF          | 520,000 (3%)   | 1 confirmed, 1 almost true |
| `enumerrans.aliquot_edges`              | no violation found up to 4NF          | none           | none                       |
| `enumerrans.divisor_edges`              | no violation found up to 4NF          | none           | none                       |
| `enumerrans.measures`                   | no violation found up to 4NF          | none           | none                       |
| `enumerrans.metric_expressions`         | no violation found up to 4NF          | none           | 1 suspected                |
| `enumerrans.metric_expressions_closure` | no violation found up to 4NF          | none           | 1 confirmed                |
| `enumerrans.metrics`                    | no violation found up to 4NF          | none           | none                       |
| `enumerrans.number_tags`                | no violation found up to 4NF          | none           | none                       |
| `enumerrans.oeis_sequences`             | no violation found up to 4NF          | none           | none                       |
| `enumerrans.tag_edges`                  | no violation found up to 4NF          | none           | none                       |
| `enumerrans.tag_oeis_sequences`         | no violation found up to 4NF          | none           | none                       |
| `enumerrans.tags`                       | not judged, no dependency was decided | none confirmed | none                       |

## `enumerrans.numbers`

Confirmed:

- `quasi_aliquot_sum` follows from `aliquot_sum` (and the other way around), so it repeats 520,000 times.

Almost true:

- `quasi_aliquot_length` and `aliquot_length` mostly follow from each of these, so `quasi_aliquot_length` repeats 520,000 times and `aliquot_length` repeats 450,000 times:
  - `aliquot_sum` (with a score of 0.99, where 1.00 is always)
  - `quasi_aliquot_sum` (with a score of 0.99, where 1.00 is always)

## `enumerrans.metric_expressions`

Suspected:

- `parent_id` may follow from `metric_id` through `expression_id` of `enumerrans.metrics`.

## `enumerrans.metric_expressions_closure`

Confirmed:

- `ancestor_id` is a maintained copy: Postgres or TypeORM keeps it in step.

## Not tested

- a view: `enumerrans.tag_trees`
- some of its tests, since a table gets 2 minutes: `enumerrans.numbers` (`abundancy_numerator`, `aliquot_length`, `aliquot_sum`, `bi_unitary_divisor_sum`, `divisor_count`, `divisor_sum`, `infinitary_divisor_sum`, `quasi_aliquot_length`, `quasi_aliquot_sum`, `unitary_aliquot_sum`, `unitary_divisor_count`, `unitary_divisor_sum`)
- too few repeated values in the sample: `enumerrans.aliquot_edges` (`source`, `target`)
