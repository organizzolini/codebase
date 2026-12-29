SET LOCAL lock_timeout = '10s';

SET LOCAL statement_timeout = '30min';

SET LOCAL work_mem = '64MB';

LOCK TABLE "attributes", "attribute_edges", "calendar_event_attributes" IN EXCLUSIVE MODE;

SET CONSTRAINTS ALL IMMEDIATE;

SET CONSTRAINTS ALL DEFERRED;

UPDATE "attributes" AS renamed SET "key" = pair.new_key || substr(renamed."key", length(pair.old_key) + 1) FROM (VALUES
  ('aspect-rank', 'aspect-type'),
  ('solar-apsis', 'solar-apsides'),
  ('moon-phase', 'lunar-phase'),
  ('lunar-apsis', 'lunar-apsides'),
  ('eclipse-frame', 'eclipse-viewpoint'),
  ('year-division_hexadecans', 'year-division_sixteenths')
) AS pair(old_key, new_key) WHERE renamed."key" = pair.old_key OR starts_with(renamed."key", pair.old_key || '_');

UPDATE "attributes" AS described SET "name" = source."name", "slug" = split_part(source."key", '_', -1), "icon" = source."icon", "note" = source."note" FROM (VALUES
  ('solar-apsides', 'Solar Apsides', 'sun-dim', 'The Earth''s distance from the Sun: its nearest and farthest points, and the spans between.'),
  ('lunar-phase', 'Lunar Phase', 'moon-star', 'The Moon''s phases through the month.'),
  ('lunar-apsides', 'Lunar Apsides', 'orbit', 'The Moon''s nearest and farthest points from the Earth.'),
  ('eclipse-viewpoint', 'Eclipse Viewpoint', 'scan', 'Where an eclipse is seen from.'),
  ('year-division_quarters', 'Quarters', 'calendar-clock', 'The four turning points of the year, the solstices and equinoxes, and the seasons between them.'),
  ('solar-day_daylight', 'Daylight', 'sun', 'From civil dawn to civil dusk: the Sun is up, or no more than 6° below the horizon.')
) AS source("key", "name", "icon", "note") WHERE described."key" = source."key";

INSERT INTO "attributes" ("key", "name", "slug", "icon", "note", "rank", "section", "is_default_group", "is_filterable", "is_groupable", "is_selectable", "is_sortable") SELECT added."key", added."name", split_part(added."key", '_', -1), added."icon", added."note", added."rank", added."section", false, true, true, strpos(added."key", '_') = 0, strpos(added."key", '_') = 0 FROM (VALUES
  ('direction', 'Direction', 'compass', 'The way a planet moves against the stars, or turns to move at a station.', 31, NULL),
  ('direction_retrograde', 'Retrograde', 'rotate-ccw', 'The planet moves backward, or turns backward at a station.', 1, NULL),
  ('direction_prograde', 'Prograde', 'rotate-cw', 'The planet moves forward, or turns forward at a station.', 2, NULL),
  ('aspect-type', 'Aspect Type', 'medal', 'Whether an aspect is major, minor, specialty, of declination or compound.', 15, NULL),
  ('aspect-type_compound', 'Compound', 'hexagon', 'Patterns of three or more bodies linked by aspects.', 5, NULL),
  ('year-division', 'Year Division', 'divide', 'How finely the Sun''s year is cut.', 22, NULL),
  ('year-division_eighths', 'Eighths', 'calendar-check', 'The four days midway between a solstice and an equinox, and the eight spans between the year''s named points.', 3, NULL),
  ('year-division_sixteenths', 'Sixteenths', 'grid-2x2', 'The eight hexadecans, midway between the year''s named points, and the sixteen spans they bound.', 4, NULL),
  ('eclipse-type', 'Eclipse Type', 'blend', 'Whether the Sun or the Moon is eclipsed, and how much of it.', 33, NULL),
  ('eclipse-type_total-solar', 'Total Solar', 'circle', 'The Moon covers the whole Sun.', 1, 'Solar'),
  ('eclipse-type_annular-solar', 'Annular Solar', 'sun', 'The Moon is too far to cover the Sun, leaving a ring.', 2, 'Solar'),
  ('eclipse-type_hybrid-solar', 'Hybrid Solar', 'sun', 'The eclipse shifts between annular and total along its path.', 3, 'Solar'),
  ('eclipse-type_partial-solar', 'Partial Solar', 'contrast', 'The Moon covers part of the Sun.', 4, 'Solar'),
  ('eclipse-type_total-lunar', 'Total Lunar', 'circle', 'The Earth''s shadow covers the whole Moon.', 5, 'Lunar'),
  ('eclipse-type_partial-lunar', 'Partial Lunar', 'contrast', 'The Earth''s shadow covers part of the Moon.', 6, 'Lunar'),
  ('eclipse-type_penumbral-lunar', 'Penumbral Lunar', 'moon', 'The Moon passes through the outer edge of the Earth''s shadow.', 7, 'Lunar')
) AS added("key", "name", "icon", "note", "rank", "section") WHERE EXISTS (SELECT 1 FROM "attributes") ON CONFLICT ("key") DO UPDATE SET "name" = excluded."name", "slug" = excluded."slug", "icon" = excluded."icon", "note" = excluded."note", "rank" = excluded."rank", "section" = excluded."section";

INSERT INTO "attribute_edges" ("source_node", "target_node") SELECT parent."id", child."id" FROM (VALUES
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
) AS edge(parent_key, child_key) INNER JOIN "attributes" AS parent ON edge.parent_key = parent."key" INNER JOIN "attributes" AS child ON edge.child_key = child."key" ON CONFLICT DO NOTHING;

UPDATE "attributes" AS leveled SET "rank" = ranked.rank FROM (VALUES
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
) AS ranked("key", rank) WHERE leveled."key" = ranked."key";

UPDATE "attributes" SET "section" = CASE "section" WHEN 'Wheel Eighths' THEN 'Eighths' ELSE 'Sixteenths' END WHERE starts_with("key", 'year-event_') AND "section" IN ('Wheel Eighths', 'Hexadecans', 'Wheel Sixteenths');

INSERT INTO "calendar_event_attributes" ("calendar_event_id", "attribute_id") SELECT DISTINCT link."calendar_event_id", added."id" FROM (VALUES
  ('station_stations-retrograde', 'direction_retrograde'),
  ('station_stations-prograde', 'direction_prograde'),
  ('event-subtype_compound-aspect', 'aspect-type_compound'),
  ('year-division_wheel-eighths', 'year-division_eighths'),
  ('year-division_wheel-sixteenths', 'year-division_sixteenths')
) AS implied(from_key, to_key) INNER JOIN "attributes" AS named ON implied.from_key = named."key" INNER JOIN "attributes" AS added ON implied.to_key = added."key" INNER JOIN "calendar_event_attributes" AS link ON named."id" = link."attribute_id" ON CONFLICT DO NOTHING;

INSERT INTO "calendar_event_attributes" ("calendar_event_id", "attribute_id") SELECT link."calendar_event_id", added."id" FROM (VALUES
  ('eclipse_solar-eclipse', 'eclipse-type_total', 'eclipse-type_total-solar'),
  ('eclipse_solar-eclipse', 'eclipse-type_annular', 'eclipse-type_annular-solar'),
  ('eclipse_solar-eclipse', 'eclipse-type_hybrid', 'eclipse-type_hybrid-solar'),
  ('eclipse_solar-eclipse', 'eclipse-type_partial', 'eclipse-type_partial-solar'),
  ('eclipse_lunar-eclipse', 'eclipse-type_total', 'eclipse-type_total-lunar'),
  ('eclipse_lunar-eclipse', 'eclipse-type_partial', 'eclipse-type_partial-lunar'),
  ('eclipse_lunar-eclipse', 'eclipse-type_penumbral', 'eclipse-type_penumbral-lunar')
) AS implied(from_key, and_key, to_key) INNER JOIN "attributes" AS named ON implied.from_key = named."key" INNER JOIN "attributes" AS beside ON implied.and_key = beside."key" INNER JOIN "attributes" AS added ON implied.to_key = added."key" INNER JOIN "calendar_event_attributes" AS link ON named."id" = link."attribute_id" INNER JOIN "calendar_event_attributes" AS other ON beside."id" = other."attribute_id" AND link."calendar_event_id" = other."calendar_event_id" ON CONFLICT DO NOTHING;

DO $$ DECLARE untyped bigint; partial bigint; BEGIN
  SELECT count(*) INTO untyped FROM "calendar_events" AS event WHERE (SELECT count(*) FROM "calendar_event_attributes" AS link INNER JOIN "attributes" AS type ON type."id" = link."attribute_id" WHERE link."calendar_event_id" = event."id" AND starts_with(type."key", 'event-type_')) <> 1;
  SELECT count(*) INTO partial FROM "calendar_event_attributes" AS link INNER JOIN "attributes" AS type ON type."id" = link."attribute_id" WHERE type."key" = 'event-type_eclipse' AND (SELECT count(*) FROM "calendar_event_attributes" AS other INNER JOIN "attributes" AS eclipse ON eclipse."id" = other."attribute_id" WHERE other."calendar_event_id" = link."calendar_event_id" AND eclipse."key" ~ '^eclipse-type_[a-z]+-(solar|lunar)$') <> 1;
  IF EXISTS (SELECT 1 FROM "attributes") AND untyped + partial > 0 THEN
    RAISE EXCEPTION '% events have not one event type and % eclipses not one eclipse type', untyped, partial;
  END IF;
END $$;

DELETE FROM "attributes" WHERE split_part("key", '_', 1) IN ('event-subtype', 'sign-division', 'station', 'synodic-cycle', 'synodic-stage', 'eclipse') OR "key" IN ('year-division_wheel-eighths', 'year-division_wheel-sixteenths', 'eclipse-type_total', 'eclipse-type_annular', 'eclipse-type_hybrid', 'eclipse-type_partial', 'eclipse-type_penumbral');

SET CONSTRAINTS ALL IMMEDIATE;

SET CONSTRAINTS ALL DEFERRED;

REFRESH MATERIALIZED VIEW CONCURRENTLY "attribute_trees";
