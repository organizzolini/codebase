# Normalization

Written by the `postgresql-normalization` command, so do not edit it by hand.

It lists where tables repeat facts. A normal form is a ceiling, not a certificate: no violation was found up to it. Counts are rounded to two digits.

## Summary

| Table                                     | Normal form                  | Repeated cells | Findings                                  |
| ----------------------------------------- | ---------------------------- | -------------- | ----------------------------------------- |
| `meanderaw.attribute_expressions`         | no violation found up to 4NF | none           | 1 suspected                               |
| `meanderaw.attribute_expressions_closure` | no violation found up to 4NF | none           | 1 confirmed                               |
| `meanderaw.attributes`                    | no violation found up to 2NF | 11,000 (14%)   | 13 confirmed, 1 almost true, 28 suspected |
| `meanderaw.meander_attributes`            | no violation found up to 4NF | none           | none                                      |
| `meanderaw.meanders`                      | no violation found up to 4NF | none           | 1 suspected                               |

## `meanderaw.attribute_expressions`

Suspected:

- `value` may match `value` of the row of `meanderaw.attributes` that `attribute_id` leads to.

## `meanderaw.attribute_expressions_closure`

Confirmed:

- `ancestor_id` is a maintained copy: Postgres or TypeORM keeps it in step.

## `meanderaw.attributes`

Confirmed:

- `is_filterable, name → rank`: `rank` follows from `is_filterable` and `name`, so it repeats 2,700 times.
- `is_selectable, name → rank`: `rank` follows from `is_selectable` and `name`, so it repeats 2,700 times.
- `name → is_groupable, is_sortable, value`: `is_groupable`, `is_sortable` and `value` follow from `name`, so `is_groupable` repeats 2,700 times, `is_sortable` repeats 2,700 times and `value` repeats 1,000 times.
- `name, note → rank`: `rank` follows from `name` and `note`, so it repeats 1,300 times.
- `note → is_groupable, is_sortable`: `is_groupable` and `is_sortable` follow from `note`, so `is_groupable` repeats 1,300 times and `is_sortable` repeats 1,300 times.
- `note, rank → name`: `name` follows from `note` and `rank`, so it repeats 1,300 times.
- `parent_id → is_groupable, is_sortable, value_type`: `is_groupable`, `is_sortable` and `value_type` follow from `parent_id`, so `is_groupable` repeats 3,000 times, `is_sortable` repeats 3,000 times and `value_type` repeats 140 times.
- `value_type → is_sortable`: `is_sortable` follows from `value_type`, so it repeats 150 times.

Almost true:

- `name → rank`: `rank` almost always follows from `name`, so it repeats 2,700 times. Its score is 0.99, where 1.00 is always.

Suspected:

- `is_filter_required, parent_id → default_value`: `default_value` may follow from `is_filter_required` and `parent_id`.
- `is_filter_required, rank → default_value`: `default_value` may follow from `is_filter_required` and `rank`.
- `is_filter_required, value_type → default_value`: `default_value` may follow from `is_filter_required` and `value_type`.
- `is_filterable, name → expression_id`: `expression_id` may follow from `is_filterable` and `name`.
- `is_selectable, name → expression_id`: `expression_id` may follow from `is_selectable` and `name`.
- `is_sorted_default, rank → default_value`: `default_value` may follow from `is_sorted_default` and `rank`.
- `name → default_value, is_filter_required, is_group_default, is_selected_default, is_sorted_default, section, value_type`: `default_value`, `is_filter_required`, `is_group_default`, `is_selected_default`, `is_sorted_default`, `section` and `value_type` may follow from `name`.
- `name, rank → expression_id, is_filterable, is_selectable`: `expression_id`, `is_filterable` and `is_selectable` may follow from `name` and `rank`.
- `note → default_value, expression_id, is_filter_required, is_filterable, is_group_default, is_selectable, is_selected_default, is_sorted_default, section, value_type`: `default_value`, `expression_id`, `is_filter_required`, `is_filterable`, `is_group_default`, `is_selectable`, `is_selected_default`, `is_sorted_default`, `section` and `value_type` may follow from `note`.
- `parent_id` may lead to the same row of `meanderaw.attributes` as `expression_id` through `attribute_id` of `meanderaw.attribute_expressions`.
- `value` may match `value` of the row of `meanderaw.attribute_expressions` that `expression_id` leads to.

## `meanderaw.meanders`

Suspected:

- `columns, is_hardcoded → rows`: `rows` may follow from `columns` and `is_hardcoded`.
