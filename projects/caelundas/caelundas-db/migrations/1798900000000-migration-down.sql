set local lock_timeout = '10s';

set local statement_timeout = '30min';

set local work_mem = '64MB';

lock table attributes, attribute_edges, calendar_event_attributes in exclusive mode;

set constraints all immediate;

set constraints all deferred;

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
            'event-subtype',
            'Event Subtype',
            'tag',
            'The finer kind of an event, such as a sign transit or a lunar phase.',
            2,
            null
        ),
        (
            'event-subtype_sign-transit',
            'Sign Transit',
            'route',
            'A body moving through a sign, a decan, or a half, as an instant or a span.',
            1,
            null
        ),
        ('event-subtype_simple-aspect', 'Simple Aspect', 'triangle', 'Aspects between two bodies.', 2, null),
        (
            'event-subtype_compound-aspect',
            'Compound Aspect',
            'hexagon',
            'Patterns of three or more bodies linked by aspects.',
            3,
            null
        ),
        (
            'event-subtype_direction',
            'Direction',
            'compass',
            'A planet''s apparent direction against the stars.',
            4,
            null
        ),
        (
            'event-subtype_synodic-phase',
            'Synodic Phase',
            'refresh-cw',
            'The phases of Mercury, Venus and Mars in their cycles with the Sun.',
            5,
            null
        ),
        ('event-subtype_solar-year', 'Solar Year', 'sun', 'The Sun''s year.', 6, null),
        (
            'event-subtype_solar-apsis',
            'Solar Apsis',
            'sun-dim',
            'The Earth''s distance from the Sun: its nearest and farthest points, and the spans between.',
            7,
            null
        ),
        ('event-subtype_lunar-phase', 'Lunar Phase', 'moon-star', 'The Moon''s phases through the month.', 8, null),
        (
            'event-subtype_lunar-apsis',
            'Lunar Apsis',
            'orbit',
            'The Moon''s nearest and farthest points from the Earth.',
            9,
            null
        ),
        ('event-subtype_solar-day', 'Solar Day', 'sun', 'The Sun''s day: rise, zenith, set and nadir.', 10, null),
        ('event-subtype_lunar-day', 'Lunar Day', 'moon', 'The Moon''s day: rise, zenith, set and nadir.', 11, null),
        ('event-subtype_twilight', 'Twilight', 'cloud-sun', 'The stages between day and night.', 12, null),
        ('event-subtype_eclipse', 'Eclipse', 'eclipse', 'Solar and lunar eclipses.', 13, null),
        (
            'sign-division',
            'Sign Division',
            'columns-3',
            'How a sign is divided: not at all, into decans or into halves.',
            14,
            null
        ),
        ('sign-division_whole-sign', 'Whole Sign', 'log-in', 'A body entering a whole sign or staying in it.', 1, null),
        ('sign-division_decans', 'Decans', 'layers', 'The thirds of a sign, ten degrees each.', 2, null),
        ('sign-division_halves', 'Halves', 'split', 'The halves of a sign, fifteen degrees each.', 3, null),
        ('station', 'Station', 'circle-dot', 'The instant a planet turns from one direction to the other.', 34, null),
        (
            'station_stations-retrograde',
            'Stations Retrograde',
            'rotate-ccw',
            'The planet turns to move backward.',
            1,
            null
        ),
        ('station_stations-prograde', 'Stations Prograde', 'rotate-cw', 'The planet turns to move forward.', 2, null),
        (
            'synodic-cycle',
            'Synodic Cycle',
            'refresh-cw',
            'Whose cycle of visibility with the Sun a phase belongs to.',
            35,
            null
        ),
        ('synodic-cycle_mercurian', 'Mercurian', 'refresh-cw', 'Mercury''s cycle of visibility with the Sun.', 1, null),
        ('synodic-cycle_venusian', 'Venusian', 'refresh-cw', 'Venus''s cycle of visibility with the Sun.', 2, null),
        ('synodic-cycle_martian', 'Martian', 'refresh-cw', 'Mars''s cycle of visibility with the Sun.', 3, null),
        ('synodic-stage', 'Synodic Stage', 'milestone', 'The stage of a planet''s cycle with the Sun.', 36, null),
        (
            'synodic-stage_conjunction',
            'Conjunction',
            'merge',
            'The planet lines up with the Sun, hidden in its glare.',
            1,
            null
        ),
        (
            'synodic-stage_rise-and-set',
            'Rise and Set',
            'sun-moon',
            'The planet rises or sets with the Sun''s light.',
            2,
            null
        ),
        (
            'synodic-stage_visibility',
            'Visibility',
            'eye',
            'The span the planet is seen at one end of the day.',
            3,
            null
        ),
        (
            'synodic-stage_widening',
            'Widening',
            'unfold-horizontal',
            'The span the planet widens from the Sun, from rise to greatest elongation or opposition.',
            4,
            null
        ),
        (
            'synodic-stage_elongation',
            'Elongation',
            'move-horizontal',
            'The planet stands farthest from the Sun.',
            5,
            null
        ),
        ('synodic-stage_brightest', 'Brightest', 'sparkles', 'The planet shines at its brightest.', 6, null),
        ('synodic-stage_opposition', 'Opposition', 'refresh-cw', 'The planet is opposite the Sun.', 7, null),
        (
            'synodic-stage_closing',
            'Closing',
            'fold-horizontal',
            'The span the planet closes on the Sun, from greatest elongation or opposition to set.',
            8,
            null
        ),
        ('eclipse', 'Eclipse', 'eclipse', 'Solar and lunar eclipses.', 38, null),
        ('eclipse_solar-eclipse', 'Solar Eclipse', 'sun', 'The Moon covers the Sun.', 1, null),
        ('eclipse_lunar-eclipse', 'Lunar Eclipse', 'moon', 'The Earth''s shadow falls on the Moon.', 2, null),
        ('eclipse-type_total', 'Total', 'circle', 'The whole Sun or Moon is covered.', 1, null),
        ('eclipse-type_annular', 'Annular', 'sun', 'The Moon is too far to cover the Sun, leaving a ring.', 2, null),
        (
            'eclipse-type_hybrid',
            'Hybrid',
            'sun',
            'The eclipse shifts between annular and total along its path.',
            3,
            null
        ),
        ('eclipse-type_partial', 'Partial', 'contrast', 'Only part of the Sun or Moon is covered.', 4, null),
        (
            'eclipse-type_penumbral',
            'Penumbral',
            'moon',
            'The Moon passes through the outer edge of the Earth''s shadow.',
            5,
            null
        ),
        (
            'year-division_wheel-eighths',
            'Wheel Eighths',
            'ship-wheel',
            'The eight spans between neighboring named points of the year.',
            4,
            null
        ),
        ('year-division_hexadecans', 'Hexadecans', 'grid-2x2', 'The sixteen divisions of the year.', 5, null),
        (
            'year-division_wheel-sixteenths',
            'Wheel Sixteenths',
            'ruler',
            'The sixteen spans between the year''s points, each after a named point or before the next.',
            6,
            null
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
        ('root_event', 'event-subtype'),
        ('event-subtype', 'event-subtype_sign-transit'),
        ('event-subtype', 'event-subtype_simple-aspect'),
        ('event-subtype', 'event-subtype_compound-aspect'),
        ('event-subtype', 'event-subtype_direction'),
        ('event-subtype', 'event-subtype_synodic-phase'),
        ('event-subtype', 'event-subtype_solar-year'),
        ('event-subtype', 'event-subtype_solar-apsis'),
        ('event-subtype', 'event-subtype_lunar-phase'),
        ('event-subtype', 'event-subtype_lunar-apsis'),
        ('event-subtype', 'event-subtype_solar-day'),
        ('event-subtype', 'event-subtype_lunar-day'),
        ('event-subtype', 'event-subtype_twilight'),
        ('event-subtype', 'event-subtype_eclipse'),
        ('root_sign', 'sign-division'),
        ('sign-division', 'sign-division_whole-sign'),
        ('sign-division', 'sign-division_decans'),
        ('sign-division', 'sign-division_halves'),
        ('root_planetary', 'station'),
        ('station', 'station_stations-retrograde'),
        ('station', 'station_stations-prograde'),
        ('root_planetary', 'synodic-cycle'),
        ('synodic-cycle', 'synodic-cycle_mercurian'),
        ('synodic-cycle', 'synodic-cycle_venusian'),
        ('synodic-cycle', 'synodic-cycle_martian'),
        ('root_planetary', 'synodic-stage'),
        ('synodic-stage', 'synodic-stage_conjunction'),
        ('synodic-stage', 'synodic-stage_rise-and-set'),
        ('synodic-stage', 'synodic-stage_visibility'),
        ('synodic-stage', 'synodic-stage_widening'),
        ('synodic-stage', 'synodic-stage_elongation'),
        ('synodic-stage', 'synodic-stage_brightest'),
        ('synodic-stage', 'synodic-stage_opposition'),
        ('synodic-stage', 'synodic-stage_closing'),
        ('root_eclipse', 'eclipse'),
        ('eclipse', 'eclipse_solar-eclipse'),
        ('eclipse', 'eclipse_lunar-eclipse'),
        ('eclipse-type', 'eclipse-type_total'),
        ('eclipse-type', 'eclipse-type_annular'),
        ('eclipse-type', 'eclipse-type_hybrid'),
        ('eclipse-type', 'eclipse-type_partial'),
        ('eclipse-type', 'eclipse-type_penumbral'),
        ('year-division', 'year-division_wheel-eighths'),
        ('year-division', 'year-division_hexadecans'),
        ('year-division', 'year-division_wheel-sixteenths')
) as edge (parent_key, child_key)
inner join attributes as parent on edge.parent_key = parent."key"
inner join attributes as child on edge.child_key = child."key" on conflict do nothing;

insert into calendar_event_attributes (calendar_event_id, attribute_id)
select distinct
    link.calendar_event_id,
    added.id
from (
    values
        ('event-type_sign', 'event-subtype_sign-transit'),
        ('simple-aspect_', 'event-subtype_simple-aspect'),
        ('aspect-type_compound', 'event-subtype_compound-aspect'),
        ('direction_', 'event-subtype_direction'),
        ('synodic-phase_', 'event-subtype_synodic-phase'),
        ('year-event_', 'event-subtype_solar-year'),
        ('solar-apsides_', 'event-subtype_solar-apsis'),
        ('lunar-phase_', 'event-subtype_lunar-phase'),
        ('lunar-apsides_', 'event-subtype_lunar-apsis'),
        ('solar-day_', 'event-subtype_solar-day'),
        ('lunar-day_', 'event-subtype_lunar-day'),
        ('twilight_', 'event-subtype_twilight'),
        ('event-type_eclipse', 'event-subtype_eclipse'),
        ('sign-portion_whole', 'sign-division_whole-sign'),
        ('sign-portion_first-decan', 'sign-division_decans'),
        ('sign-portion_second-decan', 'sign-division_decans'),
        ('sign-portion_third-decan', 'sign-division_decans'),
        ('sign-portion_first-half', 'sign-division_halves'),
        ('sign-portion_second-half', 'sign-division_halves'),
        ('synodic-phase_inferior-conjunction', 'synodic-stage_conjunction'),
        ('synodic-phase_solar-conjunction', 'synodic-stage_conjunction'),
        ('synodic-phase_superior-conjunction', 'synodic-stage_conjunction'),
        ('synodic-phase_evening-rise', 'synodic-stage_rise-and-set'),
        ('synodic-phase_evening-set', 'synodic-stage_rise-and-set'),
        ('synodic-phase_morning-rise', 'synodic-stage_rise-and-set'),
        ('synodic-phase_morning-set', 'synodic-stage_rise-and-set'),
        ('synodic-phase_evening-visibility', 'synodic-stage_visibility'),
        ('synodic-phase_morning-visibility', 'synodic-stage_visibility'),
        ('synodic-phase_evening-widening', 'synodic-stage_widening'),
        ('synodic-phase_morning-widening', 'synodic-stage_widening'),
        ('synodic-phase_eastern-elongation', 'synodic-stage_elongation'),
        ('synodic-phase_western-elongation', 'synodic-stage_elongation'),
        ('synodic-phase_eastern-brightest', 'synodic-stage_brightest'),
        ('synodic-phase_western-brightest', 'synodic-stage_brightest'),
        ('synodic-phase_solar-opposition', 'synodic-stage_opposition'),
        ('synodic-phase_evening-closing', 'synodic-stage_closing'),
        ('synodic-phase_morning-closing', 'synodic-stage_closing'),
        ('eclipse-type_total-solar', 'eclipse-type_total'),
        ('eclipse-type_total-solar', 'eclipse_solar-eclipse'),
        ('eclipse-type_annular-solar', 'eclipse-type_annular'),
        ('eclipse-type_annular-solar', 'eclipse_solar-eclipse'),
        ('eclipse-type_hybrid-solar', 'eclipse-type_hybrid'),
        ('eclipse-type_hybrid-solar', 'eclipse_solar-eclipse'),
        ('eclipse-type_partial-solar', 'eclipse-type_partial'),
        ('eclipse-type_partial-solar', 'eclipse_solar-eclipse'),
        ('eclipse-type_total-lunar', 'eclipse-type_total'),
        ('eclipse-type_total-lunar', 'eclipse_lunar-eclipse'),
        ('eclipse-type_partial-lunar', 'eclipse-type_partial'),
        ('eclipse-type_partial-lunar', 'eclipse_lunar-eclipse'),
        ('eclipse-type_penumbral-lunar', 'eclipse-type_penumbral'),
        ('eclipse-type_penumbral-lunar', 'eclipse_lunar-eclipse'),
        ('year-event_ostara-to-beltane', 'year-division_wheel-eighths'),
        ('year-event_beltane-to-litha', 'year-division_wheel-eighths'),
        ('year-event_litha-to-lammas', 'year-division_wheel-eighths'),
        ('year-event_lammas-to-mabon', 'year-division_wheel-eighths'),
        ('year-event_mabon-to-samhain', 'year-division_wheel-eighths'),
        ('year-event_samhain-to-yule', 'year-division_wheel-eighths'),
        ('year-event_yule-to-imbolc', 'year-division_wheel-eighths'),
        ('year-event_imbolc-to-ostara', 'year-division_wheel-eighths'),
        ('year-event_first-hexadecan', 'year-division_hexadecans'),
        ('year-event_third-hexadecan', 'year-division_hexadecans'),
        ('year-event_fifth-hexadecan', 'year-division_hexadecans'),
        ('year-event_seventh-hexadecan', 'year-division_hexadecans'),
        ('year-event_ninth-hexadecan', 'year-division_hexadecans'),
        ('year-event_eleventh-hexadecan', 'year-division_hexadecans'),
        ('year-event_thirteenth-hexadecan', 'year-division_hexadecans'),
        ('year-event_fifteenth-hexadecan', 'year-division_hexadecans'),
        ('year-event_pre-', 'year-division_wheel-sixteenths'),
        ('year-event_post-', 'year-division_wheel-sixteenths')
) as implied (from_key, to_key)
inner join attributes as named on starts_with(named."key", implied.from_key)
inner join attributes as added on implied.to_key = added."key"
inner join calendar_event_attributes as link on named.id = link.attribute_id on conflict do nothing;

insert into calendar_event_attributes (calendar_event_id, attribute_id)
select distinct
    link.calendar_event_id,
    added.id
from (
    values
        ('body_mercury', 'synodic-cycle_mercurian'),
        ('body_venus', 'synodic-cycle_venusian'),
        ('body_mars', 'synodic-cycle_martian')
) as implied (from_key, to_key)
inner join attributes as named on implied.from_key = named."key"
inner join attributes as added on implied.to_key = added."key"
inner join calendar_event_attributes as link on named.id = link.attribute_id
inner join calendar_event_attributes as other on link.calendar_event_id = other.calendar_event_id
inner join
    attributes as phase
    on other.attribute_id = phase.id and starts_with(phase."key", 'synodic-phase_')
on conflict do nothing;

insert into calendar_event_attributes (calendar_event_id, attribute_id)
select
    link.calendar_event_id,
    added.id
from (
    values
        ('direction_retrograde', 'station_stations-retrograde'),
        ('direction_prograde', 'station_stations-prograde')
) as implied (from_key, to_key)
inner join attributes as named on implied.from_key = named."key"
inner join attributes as added on implied.to_key = added."key"
inner join calendar_event_attributes as link on named.id = link.attribute_id
where
    not exists (
        select 1
        from calendar_event_attributes as other
        inner join attributes as temporality on other.attribute_id = temporality.id
        where other.calendar_event_id = link.calendar_event_id and temporality."key" = 'temporality_progressive'
    )
on conflict do nothing;

delete from calendar_event_attributes as link using
    attributes as stale, calendar_event_attributes as other, attributes as kept, (
        values
            ('direction_retrograde', 'station_stations-retrograde'),
            ('direction_prograde', 'station_stations-prograde'),
            ('year-division_eighths', 'year-division_wheel-eighths')
    ) as split (stale_key, kept_key)
where
    stale."key" = split.stale_key
    and kept."key" = split.kept_key
    and link.attribute_id = stale.id
    and other.attribute_id = kept.id
    and other.calendar_event_id = link.calendar_event_id;

delete from attributes
where
    "key" in (
        'aspect-type_compound',
        'year-division_sixteenths',
        'eclipse-type_total-solar',
        'eclipse-type_annular-solar',
        'eclipse-type_hybrid-solar',
        'eclipse-type_partial-solar',
        'eclipse-type_total-lunar',
        'eclipse-type_partial-lunar',
        'eclipse-type_penumbral-lunar'
    );

update attributes as renamed set "key" = pair.new_key || substr(renamed."key", length(pair.old_key) + 1) from (
    values
        ('aspect-type', 'aspect-rank'),
        ('solar-apsides', 'solar-apsis'),
        ('lunar-phase', 'moon-phase'),
        ('lunar-apsides', 'lunar-apsis'),
        ('eclipse-viewpoint', 'eclipse-frame')
) as pair (old_key, new_key)
where renamed."key" = pair.old_key or starts_with(renamed."key", pair.old_key || '_');

update attributes as described set
    "name" = renamed."name", slug = split_part(renamed."key", '_', -1), icon = renamed.icon, note = renamed.note
from (
    values
        ('aspect-rank', 'Aspect Rank', 'medal', 'How much weight tradition gives a simple aspect.'),
        (
            'solar-apsis',
            'Solar Apsis',
            'sun-dim',
            'The Earth''s distance from the Sun: its nearest and farthest points, and the spans between.'
        ),
        ('moon-phase', 'Moon Phase', 'moon-star', 'The Moon''s phases through the month.'),
        ('lunar-apsis', 'Lunar Apsis', 'orbit', 'The Moon''s nearest and farthest points from the Earth.'),
        ('eclipse-frame', 'Eclipse Frame', 'scan', 'What an eclipse is measured from.'),
        (
            'year-division_quarters',
            'Quarters',
            'calendar-clock',
            'The four turning points of the year: the solstices and equinoxes.'
        ),
        (
            'year-division_eighths',
            'Eighths',
            'calendar-check',
            'The four days midway between a solstice and an equinox.'
        ),
        ('solar-day_daylight', 'Daylight', 'sun', 'The Sun is above the horizon.'),
        ('direction', 'Direction', 'compass', 'A planet''s apparent direction against the stars.'),
        ('direction_retrograde', 'Retrograde', 'rotate-ccw', 'The span a planet moves backward.'),
        ('direction_prograde', 'Prograde', 'rotate-cw', 'The span a planet moves forward.'),
        ('eclipse-type', 'Eclipse Type', 'blend', 'How much of the Sun or Moon is covered.')
) as renamed ("key", "name", icon, note)
where described."key" = renamed."key";

update attributes as leveled set rank = ranked.rank from (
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

update attributes set
    section
    = case
        when "key" like '%-to-%' then 'Wheel Eighths' when "key" like '%-hexadecan' then 'Hexadecans' else
            'Wheel Sixteenths'
    end
where "key" ~ '^year-event_((pre|post)-|.*-to-|.*-hexadecan$)';

set constraints all immediate;

set constraints all deferred;

refresh materialized view concurrently attribute_trees;
