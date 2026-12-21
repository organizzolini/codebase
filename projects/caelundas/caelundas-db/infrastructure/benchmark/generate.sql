-- Generates the synthetic calendar in the heap tables, from the seeded tag graph
-- (seed-tags.sql, seed-edges.sql). Needs the psql variable `events`: how many
-- events to generate. Each event starts somewhere in 1950 to 2050, lasts up to a
-- day, and carries as many tags as the development database's distribution draws,
-- each tag picked in proportion to its events there. Two picks of one tag collapse,
-- so an event can end with one tag fewer than it drew.

insert into benchmark.tags (id, "key", "name", slug)
select
    uuidv7() as id,
    seed."key",
    seed."name",
    seed.slug
from benchmark.seed_tags as seed;

insert into benchmark.tag_edges (source_node, target_node)
select
    parent.id as source_node,
    child.id as target_node
from benchmark.seed_tag_edges as edge
inner join benchmark.tags as parent on edge.parent_key = parent."key"
inner join benchmark.tags as child on edge.child_key = child."key";

-- Every ancestor with each descendant it reaches, the tag itself included, each
-- pair once: the same walk the migration's tag_trees view takes.
insert into benchmark.tag_trees (ancestor_id, descendant_id)
with recursive walk (ancestor_id, descendant_id) as (
    select
        tags.id as ancestor_id,
        tags.id as descendant_id
    from benchmark.tags as tags
    union
    select
        walk.ancestor_id,
        edge.target_node
    from walk
    inner join benchmark.tag_edges as edge on walk.descendant_id = edge.source_node
)

select
    walk.ancestor_id,
    walk.descendant_id
from walk;

-- Weighted draws as arrays, so each pick is one width_bucket call: the tags in key
-- order, the running weight bounds without the last, and the total weight.
create table benchmark.tag_draw as
with weighted as (
    select
        tags.id as tag_id,
        seed."key" as tag_key,
        seed.weight,
        sum(seed.weight) over (order by seed."key") as upto,
        max(seed."key") over () as max_key
    from benchmark.tags as tags
    inner join benchmark.seed_tags as seed on tags."key" = seed."key"
)

select
    array_agg(weighted.tag_id order by weighted.tag_key) as tag_ids,
    array_agg(weighted.upto order by weighted.tag_key) filter (where weighted.tag_key < weighted.max_key) as bounds,
    sum(weighted.weight)::float8 as total
from weighted;

create table benchmark.count_draw as
with weighted as (
    select
        seed_counts.tags,
        seed_counts.events,
        sum(seed_counts.events) over (order by seed_counts.tags) as upto,
        max(seed_counts.tags) over () as max_tags
    from benchmark.seed_tags_per_event as seed_counts
)

select
    array_agg(weighted.tags order by weighted.tags) as counts,
    array_agg(weighted.upto order by weighted.tags) filter (where weighted.tags < weighted.max_tags) as bounds,
    sum(weighted.events)::float8 as total
from weighted;

-- The plan: one row per event, with the tag count it draws.
create table benchmark.event_plan as
with minutes as (
    select
        series.n,
        floor(random() * 52596000)::bigint as start_minute,
        floor(random() * 1440)::bigint + 1 as length_minutes
    from generate_series(1, :events) as series (n)
)

select
    minutes.n as event_number,
    uuidv7() as id,
    'event ' || minutes.n as "name",
    timestamptz '1950-01-01 00:00:00+00' + minutes.start_minute * interval '1 minute' as "start",
    timestamptz '1950-01-01 00:00:00+00'
    + (minutes.start_minute + minutes.length_minutes) * interval '1 minute' as "end",
    round((random() * 180 - 90)::numeric, 6) as latitude,
    round((random() * 360 - 180)::numeric, 6) as longitude,
    (counts.counts)[1 + width_bucket(random() * counts.total, counts.bounds)] as tag_count
from minutes
cross join benchmark.count_draw as counts;

insert into benchmark.calendar_events (id, "name", note, "start", "end", timezone, latitude, longitude)
select
    plan.id,
    plan."name",
    '' as note,
    plan."start",
    plan."end",
    'UTC' as timezone,
    plan.latitude,
    plan.longitude
from benchmark.event_plan as plan;

insert into benchmark.calendar_event_tags (calendar_event_id, tag_id)
select distinct
    plan.id as calendar_event_id,
    draw.tag_ids[1 + width_bucket(random() * draw.total, draw.bounds)] as tag_id
from benchmark.event_plan as plan
cross join lateral generate_series(1, plan.tag_count) as pick (n)
cross join benchmark.tag_draw as draw;

analyze benchmark.calendar_events;
analyze benchmark.calendar_event_tags;
