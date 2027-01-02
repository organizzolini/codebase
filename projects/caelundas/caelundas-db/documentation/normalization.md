# Normalization

Written by the `postgresql-normalization` command, so do not edit it by hand.

It lists where tables repeat facts. A normal form is a ceiling, not a certificate: no violation was found up to it. Counts are rounded to two digits.

What is listed under low confidence rests on free text or on empty strings. It counts toward neither the repeated cells nor the normal form.

## Summary

| Table                                  | Normal form                           | Repeated cells | Findings    |
| -------------------------------------- | ------------------------------------- | -------------- | ----------- |
| `caelundas.attribute_edges`            | no violation found up to 4NF          | none           | none        |
| `caelundas.attributes`                 | no violation found up to 4NF          | none           | none        |
| `caelundas.calendar_event_attributes`  | no violation found up to 4NF          | none           | none        |
| `caelundas.calendar_events`            | no violation found up to 4NF          | none           | 3 confirmed |
| `caelundas.constellation_boundaries`   | no violation found up to 4NF          | none           | 1 suspected |
| `caelundas.constellation_edges`        | no violation found up to 4NF          | none           | none        |
| `caelundas.constellations`             | not judged, no dependency was decided | none confirmed | none        |
| `caelundas.measures`                   | no violation found up to 4NF          | none           | none        |
| `caelundas.metric_expressions`         | no violation found up to 4NF          | none           | none        |
| `caelundas.metric_expressions_closure` | no violation found up to 4NF          | none           | 1 confirmed |
| `caelundas.metrics`                    | no violation found up to 4NF          | none           | none        |
| `caelundas.stars`                      | not judged, no dependency was decided | none confirmed | none        |

## `caelundas.calendar_events`

Confirmed:

- `end_local_day` is a maintained copy: Postgres or TypeORM keeps it in step.
- `start_local_day` is a maintained copy: Postgres or TypeORM keeps it in step.
- `start_local_hour` is a maintained copy: Postgres or TypeORM keeps it in step.

## `caelundas.constellation_boundaries`

Suspected:

- `points` may hold several values in one cell.

## `caelundas.metric_expressions_closure`

Confirmed:

- `ancestor_id` is a maintained copy: Postgres or TypeORM keeps it in step.

## Not tested

- a materialized view: `caelundas.attribute_trees`
