-- Scratch schemas for the century-scale benchmark, dropped and recreated on each
-- run. `benchmark` holds the generated heap tables (generate.sql); the DuckLake
-- copies that the queries read live in `benchmark_analytical` (ingest.sql).
-- Only the columns the queries and the ingest read are kept.

drop schema if exists benchmark_analytical cascade;
drop schema if exists benchmark cascade;
create schema benchmark;

create table benchmark.tags (
    id uuid primary key,
    "key" integer not null unique,
    "name" text not null,
    slug text not null
);

create table benchmark.tag_edges (
    source_node uuid not null,
    target_node uuid not null,
    primary key (source_node, target_node)
);

create table benchmark.calendar_events (
    id uuid primary key,
    "name" text not null,
    note text not null,
    "start" timestamptz not null,
    "end" timestamptz not null,
    timezone text not null,
    latitude numeric(9, 6) not null,
    longitude numeric(9, 6) not null
);

create table benchmark.calendar_event_tags (
    calendar_event_id uuid not null,
    tag_id uuid not null
);

create table benchmark.tag_trees (
    ancestor_id uuid not null,
    descendant_id uuid not null,
    primary key (ancestor_id, descendant_id)
);
