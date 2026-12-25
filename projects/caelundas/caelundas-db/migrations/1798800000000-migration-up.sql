set local lock_timeout = '10s';

set local statement_timeout = '30min';

set local work_mem = '64MB';

lock table attributes, attribute_edges, calendar_event_attributes in exclusive mode;

set constraints all immediate;

set constraints all deferred;

update attributes set
    "key" = 'event-subtype',
    "name" = 'Event Subtype',
    slug = 'event-subtype',
    icon = 'tag',
    note = 'The finer kind of an event, such as a sign transit or a lunar phase.'
where "key" = 'event-type';

update attributes set "key" = 'event-subtype' || substr("key", length('event-type') + 1)
where starts_with("key", 'event-type_');

do $$ DECLARE without bigint; several bigint; BEGIN
  SELECT count(*) FILTER (WHERE typed.subtypes IS NULL), count(*) FILTER (WHERE typed.subtypes > 1) INTO without, several
  FROM "calendar_events" AS event LEFT JOIN (SELECT link."calendar_event_id", count(*) AS subtypes FROM "calendar_event_attributes" AS link INNER JOIN "attributes" AS subtype ON subtype."id" = link."attribute_id" WHERE starts_with(subtype."key", 'event-subtype_') GROUP BY link."calendar_event_id") AS typed ON typed."calendar_event_id" = event."id";
  IF EXISTS (SELECT 1 FROM "attributes") AND without + several > 0 THEN
    RAISE EXCEPTION '% events have no event subtype and % have more than one', without, several;
  END IF;
END $$;

create temporary table new_attributes on commit drop as
select
    "key",
    "name",
    slug,
    icon,
    note,
    rank,
    is_default_group,
    is_filterable,
    is_groupable,
    is_selectable,
    is_sortable
from attributes
with no data;

insert into
    new_attributes (
        "key", "name", slug, icon, note, rank, is_default_group, is_filterable, is_groupable, is_selectable, is_sortable
    )
values
    (
        'root_event',
        'Event',
        'event',
        'calendar',
        'The event itself: its kind, how it unfolds and how long it lasts.',
        1,
        false,
        false,
        false,
        false,
        false
    ),
    (
        'root_body',
        'Body',
        'body',
        'globe',
        'The bodies an event involves and their kinds.',
        2,
        false,
        false,
        false,
        false,
        false
    ),
    (
        'root_sign',
        'Sign',
        'sign',
        'stars',
        'The signs of the zodiac and their qualities.',
        3,
        false,
        false,
        false,
        false,
        false
    ),
    (
        'root_aspect',
        'Aspect',
        'aspect',
        'triangle',
        'Angles between bodies and the patterns they make.',
        4,
        false,
        false,
        false,
        false,
        false
    ),
    ('root_solar', 'Solar', 'solar', 'sun', 'The Sun''s year.', 5, false, false, false, false, false),
    ('root_lunar', 'Lunar', 'lunar', 'moon', 'The Moon''s month.', 6, false, false, false, false, false),
    (
        'root_terrestrial',
        'Terrestrial',
        'terrestrial',
        'sunrise',
        'The days of the Sun and the Moon, and twilight.',
        7,
        false,
        false,
        false,
        false,
        false
    ),
    (
        'root_planetary',
        'Planetary',
        'planetary',
        'orbit',
        'The planets'' motions and their cycles with the Sun.',
        8,
        false,
        false,
        false,
        false,
        false
    ),
    (
        'root_eclipse',
        'Eclipse',
        'eclipse',
        'eclipse',
        'Eclipses of the Sun and the Moon.',
        9,
        false,
        false,
        false,
        false,
        false
    ),
    ('event-type', 'Event Type', 'event-type', 'tags', 'What kind of event it is.', 1, true, true, true, true, true),
    (
        'event-type_sign',
        'Sign',
        'sign',
        'stars',
        'Transits of bodies through the signs.',
        1,
        false,
        true,
        true,
        false,
        false
    ),
    (
        'event-type_aspect',
        'Aspect',
        'aspect',
        'triangle',
        'Simple aspects and compound aspect patterns.',
        2,
        false,
        true,
        true,
        false,
        false
    ),
    (
        'event-type_solar',
        'Solar',
        'solar',
        'sun',
        'The Sun''s year and the Earth''s distance from the Sun.',
        3,
        false,
        true,
        true,
        false,
        false
    ),
    (
        'event-type_lunar',
        'Lunar',
        'lunar',
        'moon',
        'The Moon''s phases and its distance from the Earth.',
        4,
        false,
        true,
        true,
        false,
        false
    ),
    (
        'event-type_terrestrial',
        'Terrestrial',
        'terrestrial',
        'sunrise',
        'The days of the Sun and the Moon, and twilight.',
        5,
        false,
        true,
        true,
        false,
        false
    ),
    (
        'event-type_planetary',
        'Planetary',
        'planetary',
        'orbit',
        'Planets'' directions and their phases with the Sun.',
        6,
        false,
        true,
        true,
        false,
        false
    ),
    (
        'event-type_eclipse',
        'Eclipse',
        'eclipse',
        'eclipse',
        'Solar and lunar eclipses.',
        7,
        false,
        true,
        true,
        false,
        false
    ),
    (
        'sign-division',
        'Sign Division',
        'sign-division',
        'columns-3',
        'How a sign is divided: not at all, into decans or into halves.',
        14,
        false,
        true,
        true,
        true,
        true
    ),
    (
        'sign-division_whole-sign',
        'Whole Sign',
        'whole-sign',
        'log-in',
        'A body entering a whole sign or staying in it.',
        1,
        false,
        true,
        true,
        false,
        false
    ),
    (
        'sign-division_decans',
        'Decans',
        'decans',
        'layers',
        'The thirds of a sign, ten degrees each.',
        2,
        false,
        true,
        true,
        false,
        false
    ),
    (
        'sign-division_halves',
        'Halves',
        'halves',
        'split',
        'The halves of a sign, fifteen degrees each.',
        3,
        false,
        true,
        true,
        false,
        false
    );

delete from new_attributes
where not exists (select 1 from attributes);

insert into
    attributes (
        "key", "name", slug, icon, note, rank, is_default_group, is_filterable, is_groupable, is_selectable, is_sortable
    )
select
    "key",
    "name",
    slug,
    icon,
    note,
    rank,
    is_default_group,
    is_filterable,
    is_groupable,
    is_selectable,
    is_sortable
from new_attributes;

insert into attribute_edges (source_node, target_node)
select
    parent.id as source_node,
    child.id as target_node
from (
    values
        ('root_event', 'event-type'),
        ('root_event', 'event-subtype'),
        ('root_event', 'temporality'),
        ('root_event', 'duration'),
        ('root_body', 'body'),
        ('root_body', 'body-type'),
        ('root_body', 'body-class'),
        ('root_body', 'body-polarity'),
        ('root_sign', 'sign'),
        ('root_sign', 'element'),
        ('root_sign', 'modality'),
        ('root_sign', 'sign-polarity'),
        ('root_sign', 'dignity'),
        ('root_sign', 'sign-division'),
        ('root_sign', 'sign-portion'),
        ('root_aspect', 'simple-aspect'),
        ('root_aspect', 'aspect-rank'),
        ('root_aspect', 'compound-aspect'),
        ('root_aspect', 'compound-size'),
        ('root_aspect', 'focal-body'),
        ('root_aspect', 'aspect-nature'),
        ('root_aspect', 'harmonic'),
        ('root_aspect', 'aspect-stage'),
        ('root_solar', 'year-division'),
        ('root_solar', 'year-event'),
        ('root_solar', 'season'),
        ('root_solar', 'solar-apsis'),
        ('root_lunar', 'moon-phase'),
        ('root_lunar', 'lunar-apsis'),
        ('root_terrestrial', 'solar-day'),
        ('root_terrestrial', 'lunar-day'),
        ('root_terrestrial', 'twilight'),
        ('root_planetary', 'direction'),
        ('root_planetary', 'station'),
        ('root_planetary', 'synodic-cycle'),
        ('root_planetary', 'synodic-stage'),
        ('root_planetary', 'synodic-phase'),
        ('root_eclipse', 'eclipse'),
        ('root_eclipse', 'eclipse-type'),
        ('root_eclipse', 'eclipse-frame'),
        ('root_eclipse', 'eclipse-stage'),
        ('event-type', 'event-type_sign'),
        ('event-type', 'event-type_aspect'),
        ('event-type', 'event-type_solar'),
        ('event-type', 'event-type_lunar'),
        ('event-type', 'event-type_terrestrial'),
        ('event-type', 'event-type_planetary'),
        ('event-type', 'event-type_eclipse'),
        ('sign-division', 'sign-division_whole-sign'),
        ('sign-division', 'sign-division_decans'),
        ('sign-division', 'sign-division_halves')
) as edge (parent_key, child_key)
inner join attributes as parent on edge.parent_key = parent."key"
inner join attributes as child on edge.child_key = child."key";

do $$ DECLARE stray text; BEGIN
  SELECT string_agg(attribute."key", ', ' ORDER BY attribute."key") INTO stray
  FROM "attributes" AS attribute
  WHERE attribute."key" NOT IN ('root_event', 'root_body', 'root_sign', 'root_aspect', 'root_solar', 'root_lunar', 'root_terrestrial', 'root_planetary', 'root_eclipse')
    AND NOT EXISTS (SELECT 1 FROM "attribute_edges" AS edge WHERE edge."target_node" = attribute."id");
  IF stray IS NOT NULL THEN
    RAISE EXCEPTION 'attributes with no parent: %', stray;
  END IF;
END $$;

update attributes as leveled set
    rank = ranked.rank, section = null, is_default_group = ranked."key" in ('event-type', 'body')
from (
    values
        ('event-type', 1),
        ('event-subtype', 2),
        ('temporality', 3),
        ('duration', 4),
        ('body', 5),
        ('body-type', 6),
        ('body-class', 7),
        ('body-polarity', 8),
        ('sign', 9),
        ('element', 10),
        ('modality', 11),
        ('sign-polarity', 12),
        ('dignity', 13),
        ('sign-division', 14),
        ('sign-portion', 15),
        ('simple-aspect', 16),
        ('aspect-rank', 17),
        ('compound-aspect', 18),
        ('compound-size', 19),
        ('focal-body', 20),
        ('aspect-nature', 21),
        ('harmonic', 22),
        ('aspect-stage', 23),
        ('year-division', 24),
        ('year-event', 25),
        ('season', 26),
        ('solar-apsis', 27),
        ('moon-phase', 28),
        ('lunar-apsis', 29),
        ('solar-day', 30),
        ('lunar-day', 31),
        ('twilight', 32),
        ('direction', 33),
        ('station', 34),
        ('synodic-cycle', 35),
        ('synodic-stage', 36),
        ('synodic-phase', 37),
        ('eclipse', 38),
        ('eclipse-type', 39),
        ('eclipse-frame', 40),
        ('eclipse-stage', 41)
) as ranked ("key", rank)
where leveled."key" = ranked."key";

insert into calendar_event_attributes (calendar_event_id, attribute_id)
select
    link.calendar_event_id,
    added.id
from (
    values
        ('event-subtype_sign-transit', 'event-type_sign'),
        ('event-subtype_simple-aspect', 'event-type_aspect'),
        ('event-subtype_compound-aspect', 'event-type_aspect'),
        ('event-subtype_solar-year', 'event-type_solar'),
        ('event-subtype_solar-apsis', 'event-type_solar'),
        ('event-subtype_lunar-phase', 'event-type_lunar'),
        ('event-subtype_lunar-apsis', 'event-type_lunar'),
        ('event-subtype_solar-day', 'event-type_terrestrial'),
        ('event-subtype_lunar-day', 'event-type_terrestrial'),
        ('event-subtype_twilight', 'event-type_terrestrial'),
        ('event-subtype_direction', 'event-type_planetary'),
        ('event-subtype_synodic-phase', 'event-type_planetary'),
        ('event-subtype_eclipse', 'event-type_eclipse'),
        ('sign-portion_whole', 'sign-division_whole-sign'),
        ('sign-portion_first-decan', 'sign-division_decans'),
        ('sign-portion_second-decan', 'sign-division_decans'),
        ('sign-portion_third-decan', 'sign-division_decans'),
        ('sign-portion_first-half', 'sign-division_halves'),
        ('sign-portion_second-half', 'sign-division_halves')
) as implied (from_key, to_key)
inner join attributes as named on implied.from_key = named."key"
inner join attributes as added on implied.to_key = added."key"
inner join calendar_event_attributes as link on named.id = link.attribute_id on conflict do nothing;

set constraints all immediate;

set constraints all deferred;

refresh materialized view concurrently attribute_trees;

update measures set
    slug = 'unique-attributes',
    "name" = 'Unique attributes',
    note = 'The different attributes events carry directly, each counted once.'
where slug = 'unique-tags';

update metrics set
    slug = 'unique-attributes', "name" = 'Unique attributes', note = 'How many different attributes the events carry.'
where slug = 'unique-tags';

update attributes set note = replace(note, 'its tags say how long', 'its attributes say how long')
where "key" = 'temporality_progressive';

drop view tags, tag_edges, tag_trees, calendar_event_tags;

drop view caelundas_analytical.tags,
caelundas_analytical.tag_edges,
caelundas_analytical.tag_trees,
caelundas_analytical.calendar_event_tags;
