set local lock_timeout = '10s';

set local statement_timeout = '30min';

set local work_mem = '64MB';

lock table attributes, attribute_edges, calendar_event_attributes in exclusive mode;

set constraints all immediate;

set constraints all deferred;

create view tags as
select
    id,
    created_at,
    created_by,
    updated_at,
    updated_by,
    icon,
    is_default_group,
    is_filterable,
    is_groupable,
    is_selectable,
    is_sortable,
    "name",
    note,
    rank,
    slug,
    "key",
    section
from attributes;

create view tag_edges as select
    source_node,
    target_node
from attribute_edges;

create view tag_trees as select
    ancestor_id,
    descendant_id
from attribute_trees;

create view calendar_event_tags as
select
    calendar_event_id,
    attribute_id as tag_id
from calendar_event_attributes;

create view caelundas_analytical.tags as
select
    id,
    created_at,
    created_by,
    updated_at,
    updated_by,
    icon,
    is_default_group,
    is_filterable,
    is_groupable,
    is_selectable,
    is_sortable,
    "key",
    "name",
    note,
    rank,
    slug,
    section
from caelundas_analytical.attributes;

create view caelundas_analytical.tag_edges as
select
    source_node,
    target_node
from caelundas_analytical.attribute_edges;

create view caelundas_analytical.tag_trees as
select
    ancestor_id,
    descendant_id
from caelundas_analytical.attribute_trees;

create view caelundas_analytical.calendar_event_tags as
select
    calendar_event_id,
    attribute_id as tag_id,
    "start"
from caelundas_analytical.calendar_event_attributes;

delete from attributes
where
    "key" in (
        'root_event',
        'root_body',
        'root_sign',
        'root_aspect',
        'root_solar',
        'root_lunar',
        'root_terrestrial',
        'root_planetary',
        'root_eclipse',
        'event-type',
        'sign-division'
    )
    or starts_with("key", 'event-type_')
    or starts_with("key", 'sign-division_');

update attributes set
    "key" = 'event-type', "name" = 'Event Type', slug = 'event-type', icon = 'tags', note = 'What kind of event it is.'
where "key" = 'event-subtype';

update attributes set "key" = 'event-type' || substr("key", length('event-subtype') + 1)
where starts_with("key", 'event-subtype_');

update attributes as leveled set
    rank = ranked.rank, section = ranked.section, is_default_group = ranked."key" = 'event-type'
from (
    values
        ('event-type', 1, 'Event'),
        ('body', 2, 'Body'),
        ('body-type', 3, 'Body'),
        ('body-class', 4, 'Body'),
        ('body-polarity', 5, 'Body'),
        ('sign', 6, 'Sign'),
        ('element', 7, 'Sign'),
        ('modality', 8, 'Sign'),
        ('sign-polarity', 9, 'Sign'),
        ('dignity', 10, 'Sign'),
        ('sign-portion', 11, 'Sign'),
        ('simple-aspect', 12, 'Aspect'),
        ('aspect-rank', 13, 'Aspect'),
        ('compound-aspect', 14, 'Aspect'),
        ('compound-size', 15, 'Aspect'),
        ('focal-body', 16, 'Aspect'),
        ('aspect-nature', 17, 'Aspect'),
        ('harmonic', 18, 'Aspect'),
        ('aspect-stage', 19, 'Aspect'),
        ('year-division', 20, 'Solar'),
        ('year-event', 21, 'Solar'),
        ('season', 22, 'Solar'),
        ('solar-apsis', 23, 'Solar'),
        ('moon-phase', 24, 'Lunar'),
        ('lunar-apsis', 25, 'Lunar'),
        ('solar-day', 26, 'Terrestrial'),
        ('lunar-day', 27, 'Terrestrial'),
        ('twilight', 28, 'Terrestrial'),
        ('direction', 29, 'Planetary'),
        ('station', 30, 'Planetary'),
        ('synodic-cycle', 31, 'Planetary'),
        ('synodic-stage', 32, 'Planetary'),
        ('synodic-phase', 33, 'Planetary'),
        ('eclipse', 34, 'Eclipse'),
        ('eclipse-type', 35, 'Eclipse'),
        ('eclipse-frame', 36, 'Eclipse'),
        ('eclipse-stage', 37, 'Eclipse'),
        ('temporality', 38, 'Time'),
        ('duration', 39, 'Time')
) as ranked ("key", rank, section)
where leveled."key" = ranked."key";

update measures set
    slug = 'unique-tags',
    "name" = 'Unique tags',
    note = 'The different tags events carry directly, each counted once.'
where slug = 'unique-attributes';

update metrics set slug = 'unique-tags', "name" = 'Unique tags', note = 'How many different tags the events carry.'
where slug = 'unique-attributes';

update attributes set note = replace(note, 'its attributes say how long', 'its tags say how long')
where "key" = 'temporality_progressive';

set constraints all immediate;

set constraints all deferred;

refresh materialized view concurrently attribute_trees;
