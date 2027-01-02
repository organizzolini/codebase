# Normalization

Written by the `postgresql-normalization-measure` command, so do not edit it by hand.

It lists where tables repeat facts. A normal form is a ceiling, not a certificate: no violation was found up to it. Counts are rounded to two digits, and an estimated one comes from a sample of the rows.

A fully denormalized fact holds in every row tested, or the database keeps it so. A partially denormalized one fails in a few rows, and a score of 1.00 would be always. A possibly denormalized one is a guess from the schema that no rows have settled. A doubtfully denormalized one follows from free text, and counts toward neither the repeated cells nor the normal form.

## Summary

| Table                                  | Normal form                                     | Repeated cells | Denormalized facts |
| -------------------------------------- | ----------------------------------------------- | -------------- | ------------------ |
| `caelundas.attribute_edges`            | no violation found up to Fifth Normal Form      | none           | none               |
| `caelundas.attributes`                 | no violation found up to Fifth Normal Form      | none           | none               |
| `caelundas.calendar_event_attributes`  | no violation found up to Fifth Normal Form      | none           | none               |
| `caelundas.calendar_events`            | no violation found up to Fourth Normal Form     | none           | 3 fully            |
| `caelundas.constellation_boundaries`   | no violation found up to Boyce-Codd Normal Form | none           | 1 possibly         |
| `caelundas.constellation_edges`        | no violation found up to Boyce-Codd Normal Form | none           | none               |
| `caelundas.constellations`             | not judged, no dependency was decided           | none confirmed | none               |
| `caelundas.measures`                   | no violation found up to Fifth Normal Form      | none           | none               |
| `caelundas.metric_expressions`         | no violation found up to Fifth Normal Form      | none           | none               |
| `caelundas.metric_expressions_closure` | no violation found up to Fifth Normal Form      | none           | 1 fully            |
| `caelundas.metrics`                    | no violation found up to Fifth Normal Form      | none           | none               |
| `caelundas.stars`                      | not judged, no dependency was decided           | none confirmed | none               |

## `caelundas.calendar_events`

Fully denormalized:

| Repeated fact                                                                 | How much    |
| ----------------------------------------------------------------------------- | ----------- |
| `end_local_day` is a maintained copy: Postgres or TypeORM keeps it in step    | not counted |
| `start_local_day` is a maintained copy: Postgres or TypeORM keeps it in step  | not counted |
| `start_local_hour` is a maintained copy: Postgres or TypeORM keeps it in step | not counted |

## `caelundas.constellation_boundaries`

Possibly denormalized:

| Repeated fact                                | How much    |
| -------------------------------------------- | ----------- |
| `points` may hold several values in one cell | not counted |

## `caelundas.metric_expressions_closure`

Fully denormalized:

| Repeated fact                                                            | How much    |
| ------------------------------------------------------------------------ | ----------- |
| `ancestor_id` is a maintained copy: Postgres or TypeORM keeps it in step | not counted |

## Not tested

- a materialized view: `caelundas.attribute_trees`
