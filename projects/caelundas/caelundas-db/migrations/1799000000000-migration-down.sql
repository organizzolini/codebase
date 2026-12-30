set local lock_timeout = '10s';

set local statement_timeout = '30min';

set constraints all immediate;

set constraints all deferred;

delete from calendar_event_attributes as link using
    attributes as planet, calendar_event_attributes as other, attributes as earth
where
    planet.id = link.attribute_id
    and planet."key" = 'body-type_planet'
    and other.calendar_event_id = link.calendar_event_id
    and earth.id = other.attribute_id
    and earth."key" = 'body_earth';

update attributes set rank = rank - 1
where starts_with(
    "key", 'body_') and rank > 5 and exists (
    select 1 from attributes as earth
    where earth."key" = 'body_earth'
);

delete from attributes
where "key" = 'body_earth';

set constraints all immediate;

set constraints all deferred;

refresh materialized view concurrently attribute_trees;
