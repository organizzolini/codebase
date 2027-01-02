# Normalization

Written by the `postgresql-normalization` command, so do not edit it by hand.

It lists where tables repeat facts. A normal form is a ceiling, not a certificate: no violation was found up to it. Counts are rounded to two digits.

What is listed under low confidence rests on free text or on empty strings. It counts toward neither the repeated cells nor the normal form.

## Summary

| Table                                     | Normal form                  | Repeated cells | Findings                                                  |
| ----------------------------------------- | ---------------------------- | -------------- | --------------------------------------------------------- |
| `meanderaw.attributes`                    | no violation found up to 2NF | 7,200 (9%)     | 4 confirmed, 1 almost true, 2 suspected, 3 low confidence |
| `meanderaw.attribute_expressions`         | no violation found up to 4NF | none           | 1 suspected                                               |
| `meanderaw.attribute_expressions_closure` | no violation found up to 4NF | none           | 1 confirmed                                               |
| `meanderaw.meander_attributes`            | no violation found up to 4NF | none           | none                                                      |
| `meanderaw.meanders`                      | no violation found up to 4NF | none           | none                                                      |

## `meanderaw.attributes`

Confirmed:

- `is_groupable` follows from each of these, so it repeats up to 3,000 times:
  - `parent_id`
  - `name`
- `is_sortable` follows from each of these, so it repeats up to 3,000 times:
  - `parent_id`
  - `name`
  - `value_type`
- `value` follows from `name`, so it repeats 1,000 times.
- `value_type` follows from `parent_id`, so it repeats 140 times.

Almost true:

- `rank` mostly follows from `name` (with a score of 0.99, where 1.00 is always), so it repeats 2,700 times.

Suspected:

- `parent_id` may follow from `expression_id` through `attribute_id` of `meanderaw.attribute_expressions`.
- `value` may follow from `expression_id` through `value` of `meanderaw.attribute_expressions`.

Low confidence:

- `is_groupable` and `is_sortable` follow from `note` (`note` holds free text), so `is_groupable` repeats 1,300 times and `is_sortable` repeats 1,300 times.
- `rank` follows from `name` and `note` (`note` holds free text), so it repeats 1,300 times.
- `name` follows from `note` and `rank` (`note` holds free text), so it repeats 1,300 times.

## `meanderaw.attribute_expressions`

Suspected:

- `value` may follow from `attribute_id` through `value` of `meanderaw.attributes`.

## `meanderaw.attribute_expressions_closure`

Confirmed:

- `ancestor_id` is a maintained copy: Postgres or TypeORM keeps it in step.

## Not tested

- too few repeated values in the sample: `meanderaw.meanders` (`lattice`, `symmetrical_codes`)
