-- Copies the generated synthetic calendar from `benchmark` (generate.sql, in
-- caelundas-db) into the caelundas tables the API reads, then drops `benchmark`.
-- The tag keys are the shortest slug path of each tag joined by `_`, the form the
-- API's `tags.key` takes (`sign`, `sign_zodiac_aries`). Run after schema.sql,
-- seed-tags.sql, seed-edges.sql and generate.sql, in caelundas_development.

-- One transaction: the root guard is deferred, so it checks the roots at commit,
-- once the edges are in. The guard triggers name their tables unqualified, so the
-- session needs the schema.
begin;
set search_path to caelundas, public;
-- The rows come from one consistent generator, so the foreign keys and the triggers
-- need no check here. Checking them row by row against 5 million events read the
-- index from disk and took over half an hour; the timed queries do not depend on it.
set local session_replication_role = replica;
-- Inserted in key order, so each primary key index fills in sequence. Random order
-- reads a random index page per row, and took hours with the default shared buffers.

-- The shortest path to each tag (ties by text) is its key.
insert into caelundas.tags (id, "key", "name", slug)
with recursive walk (child_key, path, depth) as (
    select
        seed."key",
        seed.slug::text,
        0
    from benchmark.seed_tags as seed
    where seed."key" not in (select edge.child_key from benchmark.seed_tag_edges as edge)
    union all
    select
        edge.child_key,
        walk.path || '_' || child.slug,
        walk.depth + 1
    from walk
    inner join benchmark.seed_tag_edges as edge on edge.parent_key = walk.child_key
    inner join benchmark.seed_tags as child on child."key" = edge.child_key
),

shortest as (
    select distinct on (child_key)
        child_key,
        path
    from walk
    order by child_key, depth, path
)

select
    tags.id,
    shortest.path,
    tags."name",
    tags.slug
from benchmark.tags as tags
inner join shortest on shortest.child_key = tags."key";

insert into caelundas.tag_edges (source_node, target_node)
select
    source_node,
    target_node
from benchmark.tag_edges;

insert into caelundas.calendar_events (id, "name", note, "start", "end", timezone, latitude, longitude)
select
    id,
    "name",
    note,
    "start",
    "end",
    timezone,
    latitude,
    longitude
from benchmark.calendar_events
order by id;

insert into caelundas.calendar_event_tags (calendar_event_id, tag_id)
select
    calendar_event_id,
    tag_id
from benchmark.calendar_event_tags
order by calendar_event_id, tag_id;

-- The materialized view reads the edges, so it refreshes after them.
refresh materialized view concurrently caelundas.tag_trees;

drop schema benchmark cascade;

commit;

-- Without statistics the planner reads event pages slowly until the background
-- vacuum catches up, which would land in the middle of the timed runs.
vacuum analyze caelundas.calendar_events, caelundas.calendar_event_tags;
