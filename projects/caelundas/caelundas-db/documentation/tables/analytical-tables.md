# Analytical tables

What the Postgres schema keeps for reads after `1798200000000` dropped the metrics
facts: the event rows, their local time, the attribute trees, and the DuckLake copies.

## Event local time

`calendar_events` stores `start` and `end` as `timestamptz`, with the zone in
`timezone`. Three generated columns hold the local time, declared on the entity with
`generatedType: "STORED"` and `insert: false, update: false`:

- `start_local_day`, `date`: `(start at time zone timezone)::date`
- `end_local_day`, `date`: `(end at time zone timezone)::date`
- `start_local_hour`, `smallint`: `extract(hour from start at time zone timezone)`, null for an
  [open start](../../AGENTS.md#open-edges)

`start_local_day` is indexed. The weekday is `extract(dow from start_local_day)`.
Duration minutes and temporality are computed inline by the API's SQL, not stored.

## Attribute trees

`attributes` and `attribute_edges` form a directed acyclic graph, an attribute may have several parents.
`attribute_trees` is a materialized view over every path of `attribute_edges`, one row per
`(ancestor_id, descendant_id)` pair, the attribute itself included. Refresh it with
`CaelundasDatabaseService.refreshViews`, which runs concurrently. The API
reads no trees: its attribute index holds each field's values. The `attribute_edges_guard` and
`attributes_root_guard` triggers keep the graph acyclic and its siblings and roots unique.

## Analytical copies

`caelundas_analytical` mirrors five tables in DuckLake: `calendar_events`,
`calendar_event_attributes` (with its event's `start`), `attributes`, `attribute_edges` and `attribute_trees`.
pg_cron ingests them through `ingest_analytical_data`, a procedure frozen in
`1798100000000`. A migration that changes one of their columns changes the copy too.
The README's analytical section has the schema and the ingest schedule.
