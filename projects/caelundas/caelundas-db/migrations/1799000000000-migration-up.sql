set local lock_timeout = '10s';

set local statement_timeout = '30min';

set constraints all immediate;

set constraints all deferred;

update attributes set rank = rank + 1
where starts_with(
    "key", 'body_') and rank > 4 and not exists (
    select 1 from attributes as earth
    where earth."key" = 'body_earth'
);

insert into
    attributes (
        "key",
        "name",
        slug,
        icon,
        note,
        rank,
        section,
        is_default_group,
        is_filterable,
        is_groupable,
        is_selectable,
        is_sortable
    )
select
    'body_earth' as "key",
    'Earth' as "name",
    'earth' as slug,
    'earth' as icon,
    'The planet we stand on, whose turning and orbit make its days and years.' as note,
    5 as rank,
    'Planets' as section,
    false as is_default_group,
    true as is_filterable,
    true as is_groupable,
    false as is_selectable,
    false as is_sortable
from attributes as field
where field."key" = 'body' on conflict do nothing;

insert into attribute_edges (source_node, target_node)
select
    field.id as source_node,
    earth.id as target_node
from attributes as field
cross join attributes as earth
where field."key" = 'body' and earth."key" = 'body_earth' on conflict do nothing;

create temporary table earth_events on commit drop as
select distinct link.calendar_event_id as event_id
from attributes as kind
inner join calendar_event_attributes as link on kind.id = link.attribute_id
where
    kind."key" in ('event-type_solar', 'event-type_terrestrial', 'event-type_eclipse')
    or starts_with(kind."key", 'lunar-apsides_');

do $$ DECLARE missing text; BEGIN
  SELECT string_agg(needed.attribute_key, ', ') INTO missing FROM (VALUES ('body_earth'), ('body-type_planet')) AS needed(attribute_key) WHERE needed.attribute_key NOT IN (SELECT "key" FROM "attributes");
  IF missing IS NOT NULL AND EXISTS (SELECT 1 FROM "earth_events") THEN
    RAISE EXCEPTION 'no attribute for: %', missing;
  END IF;
END $$;

insert into calendar_event_attributes (calendar_event_id, attribute_id)
select
    earth.event_id,
    added.id
from earth_events as earth
cross join attributes as added
where added."key" in ('body_earth', 'body-type_planet') on conflict do nothing;

set constraints all immediate;

set constraints all deferred;

refresh materialized view concurrently attribute_trees;
