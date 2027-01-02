# Normalization

Written by the `postgresql-normalization-measure` command, so do not edit it by hand.

It lists where tables repeat facts. A normal form is a ceiling, not a certificate: no violation was found up to it. Counts are rounded to two digits, and an estimated one comes from a sample of the rows.

A fully denormalized fact holds in every row tested, or the database keeps it so. A partially denormalized one fails in a few rows, and a score of 1.00 would be always. A possibly denormalized one is a guess from the schema that no rows have settled. A doubtfully denormalized one follows from free text, and counts toward neither the repeated cells nor the normal form.

## Summary

| Table                                     | Normal form                                 | Repeated cells | Denormalized facts                             |
| ----------------------------------------- | ------------------------------------------- | -------------- | ---------------------------------------------- |
| `meanderaw.attributes`                    | no violation found up to Second Normal Form | 7,200 (9%)     | 4 fully, 1 partially, 2 possibly, 4 doubtfully |
| `meanderaw.attribute_expressions`         | no violation found up to Fifth Normal Form  | none           | 1 possibly                                     |
| `meanderaw.attribute_expressions_closure` | no violation found up to Fifth Normal Form  | none           | 1 fully                                        |
| `meanderaw.meander_attributes`            | no violation found up to Fifth Normal Form  | none           | none                                           |
| `meanderaw.meanders`                      | no violation found up to Fifth Normal Form  | none           | none                                           |

## `meanderaw.attributes`

Fully denormalized:

| Repeated fact                                                         | How much          |
| --------------------------------------------------------------------- | ----------------- |
| `is_groupable` follows from each of: `name`; `parent_id`              | up to 3,000 times |
| `is_sortable` follows from each of: `name`; `parent_id`; `value_type` | up to 3,000 times |
| `value` follows from `name`                                           | 1,000 times       |
| `value_type` follows from `parent_id`                                 | 140 times         |

Partially denormalized:

| Repeated fact                     | How much                          |
| --------------------------------- | --------------------------------- |
| `rank` mostly follows from `name` | 2,700 times, with a score of 0.99 |

Possibly denormalized:

| Repeated fact                                                                                           | How much    |
| ------------------------------------------------------------------------------------------------------- | ----------- |
| `parent_id` may follow from `expression_id` through `attribute_id` of `meanderaw.attribute_expressions` | not counted |
| `value` may follow from `expression_id` through `value` of `meanderaw.attribute_expressions`            | not counted |

Doubtfully denormalized:

| Repeated fact                                                  | How much    |
| -------------------------------------------------------------- | ----------- |
| `is_groupable` follows from `note` (`note` holds free text)    | 1,300 times |
| `is_sortable` follows from `note` (`note` holds free text)     | 1,300 times |
| `name` follows from `note` and `rank` (`note` holds free text) | 1,300 times |
| `rank` follows from `name` and `note` (`note` holds free text) | 1,300 times |

## `meanderaw.attribute_expressions`

Possibly denormalized:

| Repeated fact                                                                    | How much    |
| -------------------------------------------------------------------------------- | ----------- |
| `value` may follow from `attribute_id` through `value` of `meanderaw.attributes` | not counted |

## `meanderaw.attribute_expressions_closure`

Fully denormalized:

| Repeated fact                                                            | How much    |
| ------------------------------------------------------------------------ | ----------- |
| `ancestor_id` is a maintained copy: Postgres or TypeORM keeps it in step | not counted |

## Not tested

- too few repeated values in the sample: `meanderaw.meanders` (`lattice`, `symmetrical_codes`)
