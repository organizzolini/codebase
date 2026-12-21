-- Copies the heap tables into DuckLake tables in `benchmark_analytical`. The events
-- and the tag links that carry `start` are partitioned by year(start) and sorted by
-- start, as the spec asks; the other tables are small and have no partitions.

create schema benchmark_analytical;

create table benchmark_analytical.calendar_events (
    id uuid,
    "name" text,
    note text,
    "start" timestamptz,
    "end" timestamptz,
    timezone text,
    latitude numeric(9, 6),
    longitude numeric(9, 6)
) using ducklake;
call ducklake.set_partition('benchmark_analytical.calendar_events', 'year("start")');
call ducklake.set_sort('benchmark_analytical.calendar_events', 'start');

insert into benchmark_analytical.calendar_events (id, "name", note, "start", "end", timezone, latitude, longitude)
select
    id,
    "name",
    note,
    "start",
    "end",
    timezone,
    latitude,
    longitude
from benchmark.calendar_events;

-- Without `start`: the events join supplies it, and the events partitions prune.
create table benchmark_analytical.calendar_event_tags (
    calendar_event_id uuid,
    tag_id uuid
) using ducklake;

insert into benchmark_analytical.calendar_event_tags (calendar_event_id, tag_id)
select
    calendar_event_id,
    tag_id
from benchmark.calendar_event_tags;

-- With `start` copied from the event: the variant that filters the links directly.
create table benchmark_analytical.calendar_event_tags_start (
    calendar_event_id uuid,
    tag_id uuid,
    "start" timestamptz
) using ducklake;
call ducklake.set_partition('benchmark_analytical.calendar_event_tags_start', 'year("start")');
call ducklake.set_sort('benchmark_analytical.calendar_event_tags_start', 'start');

insert into benchmark_analytical.calendar_event_tags_start (calendar_event_id, tag_id, "start")
select
    link.calendar_event_id,
    link.tag_id,
    ev."start"
from benchmark.calendar_event_tags as link
inner join benchmark.calendar_events as ev on link.calendar_event_id = ev.id;

create table benchmark_analytical.tags (
    id uuid,
    "name" text,
    slug text
) using ducklake;

insert into benchmark_analytical.tags (id, "name", slug)
select
    id,
    "name",
    slug
from benchmark.tags;

create table benchmark_analytical.tag_edges (
    source_node uuid,
    target_node uuid
) using ducklake;

insert into benchmark_analytical.tag_edges (source_node, target_node)
select
    source_node,
    target_node
from benchmark.tag_edges;

create table benchmark_analytical.tag_trees (
    ancestor_id uuid,
    descendant_id uuid
) using ducklake;

insert into benchmark_analytical.tag_trees (ancestor_id, descendant_id)
select
    ancestor_id,
    descendant_id
from benchmark.tag_trees;
