set local lock_timeout = '10s';

set local statement_timeout = '30min';

set local work_mem = '64MB';

lock table attributes, attribute_edges, calendar_event_attributes in exclusive mode;

set constraints all immediate;

set constraints all deferred;

update attributes as renamed set "key" = pair.new_key || substr(renamed."key", length(pair.old_key) + 1) from (
    values
        ('aspect-rank', 'aspect-type'),
        ('solar-apsis', 'solar-apsides'),
        ('moon-phase', 'lunar-phase'),
        ('lunar-apsis', 'lunar-apsides'),
        ('eclipse-frame', 'eclipse-viewpoint'),
        ('year-division_hexadecans', 'year-division_sixteenths')
) as pair (old_key, new_key)
where renamed."key" = pair.old_key or starts_with(renamed."key", pair.old_key || '_');

update attributes as described set
    "name" = renamed."name", slug = split_part(renamed."key", '_', -1), icon = renamed.icon, note = renamed.note
from (
    values
        (
            'solar-apsides',
            'Solar Apsides',
            'sun-dim',
            'The Earth''s distance from the Sun: its nearest and farthest points, and the spans between.'
        ),
        ('lunar-phase', 'Lunar Phase', 'moon-star', 'The Moon''s phases through the month.'),
        ('lunar-apsides', 'Lunar Apsides', 'orbit', 'The Moon''s nearest and farthest points from the Earth.'),
        ('eclipse-viewpoint', 'Eclipse Viewpoint', 'scan', 'Where an eclipse is seen from.'),
        (
            'year-division_quarters',
            'Quarters',
            'calendar-clock',
            'The four turning points of the year, the solstices and equinoxes, and the seasons between them.'
        ),
        (
            'solar-day_daylight',
            'Daylight',
            'sun',
            'From civil dawn to civil dusk: the Sun is up, or no more than 6° below the horizon.'
        )
) as renamed ("key", "name", icon, note)
where described."key" = renamed."key";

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
    added."key",
    added."name",
    split_part(added."key", '_', -1) as slug,
    added.icon,
    added.note,
    added.rank,
    added.section,
    false as is_default_group,
    true as is_filterable,
    true as is_groupable,
    strpos(added."key", '_') = 0 as is_selectable,
    strpos(added."key", '_') = 0 as is_sortable
from (
    values
        (
            'direction',
            'Direction',
            'compass',
            'The way a planet moves against the stars, or turns to move at a station.',
            31,
            null
        ),
        (
            'direction_retrograde',
            'Retrograde',
            'rotate-ccw',
            'The planet moves backward, or turns backward at a station.',
            1,
            null
        ),
        (
            'direction_prograde',
            'Prograde',
            'rotate-cw',
            'The planet moves forward, or turns forward at a station.',
            2,
            null
        ),
        (
            'aspect-type',
            'Aspect Type',
            'medal',
            'Whether an aspect is major, minor, specialty, of declination or compound.',
            15,
            null
        ),
        ('aspect-type_compound', 'Compound', 'hexagon', 'Patterns of three or more bodies linked by aspects.', 5, null),
        ('year-division', 'Year Division', 'divide', 'How finely the Sun''s year is cut.', 22, null),
        (
            'year-division_eighths',
            'Eighths',
            'calendar-check',
            'The four days midway between a solstice and an equinox, '
            || 'and the eight spans between the year''s named points.',
            3,
            null
        ),
        (
            'year-division_sixteenths',
            'Sixteenths',
            'grid-2x2',
            'The eight hexadecans, midway between the year''s named points, and the sixteen spans they bound.',
            4,
            null
        ),
        (
            'eclipse-type',
            'Eclipse Type',
            'blend',
            'Whether the Sun or the Moon is eclipsed, and how much of it.',
            33,
            null
        ),
        ('eclipse-type_total-solar', 'Total Solar', 'circle', 'The Moon covers the whole Sun.', 1, 'Solar'),
        (
            'eclipse-type_annular-solar',
            'Annular Solar',
            'sun',
            'The Moon is too far to cover the Sun, leaving a ring.',
            2,
            'Solar'
        ),
        (
            'eclipse-type_hybrid-solar',
            'Hybrid Solar',
            'sun',
            'The eclipse shifts between annular and total along its path.',
            3,
            'Solar'
        ),
        ('eclipse-type_partial-solar', 'Partial Solar', 'contrast', 'The Moon covers part of the Sun.', 4, 'Solar'),
        ('eclipse-type_total-lunar', 'Total Lunar', 'circle', 'The Earth''s shadow covers the whole Moon.', 5, 'Lunar'),
        (
            'eclipse-type_partial-lunar',
            'Partial Lunar',
            'contrast',
            'The Earth''s shadow covers part of the Moon.',
            6,
            'Lunar'
        ),
        (
            'eclipse-type_penumbral-lunar',
            'Penumbral Lunar',
            'moon',
            'The Moon passes through the outer edge of the Earth''s shadow.',
            7,
            'Lunar'
        )
) as added ("key", "name", icon, note, rank, section)
where exists (select 1 from attributes) on conflict ("key") do update
    set
        "name" = excluded."name",
        slug = excluded.slug,
        icon = excluded.icon,
        note = excluded.note,
        rank = excluded.rank,
        section = excluded.section;

insert into attribute_edges (source_node, target_node) select
    parent.id as source_node,
    child.id as target_node
from (
    values
        ('root_planetary', 'direction'),
        ('direction', 'direction_retrograde'),
        ('direction', 'direction_prograde'),
        ('root_aspect', 'aspect-type'),
        ('aspect-type', 'aspect-type_compound'),
        ('root_solar', 'year-division'),
        ('year-division', 'year-division_eighths'),
        ('year-division', 'year-division_sixteenths'),
        ('root_eclipse', 'eclipse-type'),
        ('eclipse-type', 'eclipse-type_total-solar'),
        ('eclipse-type', 'eclipse-type_annular-solar'),
        ('eclipse-type', 'eclipse-type_hybrid-solar'),
        ('eclipse-type', 'eclipse-type_partial-solar'),
        ('eclipse-type', 'eclipse-type_total-lunar'),
        ('eclipse-type', 'eclipse-type_partial-lunar'),
        ('eclipse-type', 'eclipse-type_penumbral-lunar')
) as edge (parent_key, child_key)
inner join attributes as parent on edge.parent_key = parent."key"
inner join attributes as child on edge.child_key = child."key" on conflict do nothing;

update attributes as leveled set rank = ranked.rank from (
    values
        ('event-type', 1),
        ('temporality', 2),
        ('duration', 3),
        ('body', 4),
        ('body-type', 5),
        ('body-class', 6),
        ('body-polarity', 7),
        ('sign', 8),
        ('element', 9),
        ('modality', 10),
        ('sign-polarity', 11),
        ('dignity', 12),
        ('sign-portion', 13),
        ('simple-aspect', 14),
        ('aspect-type', 15),
        ('compound-aspect', 16),
        ('compound-size', 17),
        ('focal-body', 18),
        ('aspect-nature', 19),
        ('harmonic', 20),
        ('aspect-stage', 21),
        ('year-division', 22),
        ('year-event', 23),
        ('season', 24),
        ('solar-apsides', 25),
        ('lunar-phase', 26),
        ('lunar-apsides', 27),
        ('solar-day', 28),
        ('lunar-day', 29),
        ('twilight', 30),
        ('direction', 31),
        ('synodic-phase', 32),
        ('eclipse-type', 33),
        ('eclipse-viewpoint', 34),
        ('eclipse-stage', 35)
) as ranked ("key", rank)
where leveled."key" = ranked."key";

update attributes set section = case section when 'Wheel Eighths' then 'Eighths' else 'Sixteenths' end
where starts_with("key", 'year-event_') and section in ('Wheel Eighths', 'Hexadecans', 'Wheel Sixteenths');

insert into calendar_event_attributes (calendar_event_id, attribute_id)
select distinct
    link.calendar_event_id,
    added.id
from (
    values
        ('station_stations-retrograde', 'direction_retrograde'),
        ('station_stations-prograde', 'direction_prograde'),
        ('event-subtype_compound-aspect', 'aspect-type_compound'),
        ('year-division_wheel-eighths', 'year-division_eighths'),
        ('year-division_wheel-sixteenths', 'year-division_sixteenths')
) as implied (from_key, to_key)
inner join attributes as named on implied.from_key = named."key"
inner join attributes as added on implied.to_key = added."key"
inner join calendar_event_attributes as link on named.id = link.attribute_id on conflict do nothing;

insert into calendar_event_attributes (calendar_event_id, attribute_id)
select
    link.calendar_event_id,
    added.id
from (
    values
        ('eclipse_solar-eclipse', 'eclipse-type_total', 'eclipse-type_total-solar'),
        ('eclipse_solar-eclipse', 'eclipse-type_annular', 'eclipse-type_annular-solar'),
        ('eclipse_solar-eclipse', 'eclipse-type_hybrid', 'eclipse-type_hybrid-solar'),
        ('eclipse_solar-eclipse', 'eclipse-type_partial', 'eclipse-type_partial-solar'),
        ('eclipse_lunar-eclipse', 'eclipse-type_total', 'eclipse-type_total-lunar'),
        ('eclipse_lunar-eclipse', 'eclipse-type_partial', 'eclipse-type_partial-lunar'),
        ('eclipse_lunar-eclipse', 'eclipse-type_penumbral', 'eclipse-type_penumbral-lunar')
) as implied (from_key, and_key, to_key)
inner join attributes as named on implied.from_key = named."key"
inner join attributes as beside on implied.and_key = beside."key"
inner join attributes as added on implied.to_key = added."key"
inner join calendar_event_attributes as link on named.id = link.attribute_id
inner join
    calendar_event_attributes as other
    on beside.id = other.attribute_id and link.calendar_event_id = other.calendar_event_id
on conflict do nothing;

do $$ DECLARE untyped bigint; partial bigint; BEGIN
  SELECT count(*) INTO untyped FROM "calendar_events" AS event WHERE (SELECT count(*) FROM "calendar_event_attributes" AS link INNER JOIN "attributes" AS type ON type."id" = link."attribute_id" WHERE link."calendar_event_id" = event."id" AND starts_with(type."key", 'event-type_')) <> 1;
  SELECT count(*) INTO partial FROM "calendar_event_attributes" AS link INNER JOIN "attributes" AS type ON type."id" = link."attribute_id" WHERE type."key" = 'event-type_eclipse' AND (SELECT count(*) FROM "calendar_event_attributes" AS other INNER JOIN "attributes" AS eclipse ON eclipse."id" = other."attribute_id" WHERE other."calendar_event_id" = link."calendar_event_id" AND eclipse."key" ~ '^eclipse-type_[a-z]+-(solar|lunar)$') <> 1;
  IF EXISTS (SELECT 1 FROM "attributes") AND untyped + partial > 0 THEN
    RAISE EXCEPTION '% events have not one event type and % eclipses not one eclipse type', untyped, partial;
  END IF;
END $$;

delete from attributes
where
    split_part("key", '_', 1) in (
        'event-subtype', 'sign-division', 'station', 'synodic-cycle', 'synodic-stage', 'eclipse'
    )
    or "key" in (
        'year-division_wheel-eighths',
        'year-division_wheel-sixteenths',
        'eclipse-type_total',
        'eclipse-type_annular',
        'eclipse-type_hybrid',
        'eclipse-type_partial',
        'eclipse-type_penumbral'
    );

set constraints all immediate;

set constraints all deferred;

refresh materialized view concurrently attribute_trees;
