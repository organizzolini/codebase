import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Says each thing about an event once: drops the attributes others imply, merges the values that said the same, and renames the rest. No event is lost.
 */
export class Migration1798900000000 implements MigrationInterface {
  name = "Migration1798900000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '30min'`);
    await queryRunner.query(`SET LOCAL work_mem = '64MB'`);
    // Readers keep the old rows until commit; writers wait, so no link slips past.
    await queryRunner.query(
      `LOCK TABLE "attributes", "attribute_edges", "calendar_event_attributes" IN EXCLUSIVE MODE`,
    );
    // Earlier migrations in this transaction may leave attribute checks pending.
    await queryRunner.query(`SET CONSTRAINTS ALL IMMEDIATE`);
    await queryRunner.query(`SET CONSTRAINTS ALL DEFERRED`);
    // These keep their ids and links under their new names.
    await queryRunner.query(`UPDATE "attributes" AS renamed SET "key" = pair.new_key || substr(renamed."key", length(pair.old_key) + 1) FROM (VALUES
  ('aspect-rank', 'aspect-type'),
  ('solar-apsis', 'solar-apsides'),
  ('moon-phase', 'lunar-phase'),
  ('lunar-apsis', 'lunar-apsides'),
  ('eclipse-frame', 'eclipse-viewpoint'),
  ('year-division_hexadecans', 'year-division_sixteenths')
) AS pair(old_key, new_key) WHERE renamed."key" = pair.old_key OR starts_with(renamed."key", pair.old_key || '_')`);
    await queryRunner.query(`UPDATE "attributes" AS described SET "name" = renamed."name", "slug" = split_part(renamed."key", '_', -1), "icon" = renamed."icon", "note" = renamed."note" FROM (VALUES
  ('solar-apsides', 'Solar Apsides', 'sun-dim', 'The Earth''s distance from the Sun: its nearest and farthest points, and the spans between.'),
  ('lunar-phase', 'Lunar Phase', 'moon-star', 'The Moon''s phases through the month.'),
  ('lunar-apsides', 'Lunar Apsides', 'orbit', 'The Moon''s nearest and farthest points from the Earth.'),
  ('eclipse-viewpoint', 'Eclipse Viewpoint', 'scan', 'Where an eclipse is seen from.'),
  ('year-division_quarters', 'Quarters', 'calendar-clock', 'The four turning points of the year, the solstices and equinoxes, and the seasons between them.'),
  ('solar-day_daylight', 'Daylight', 'sun', 'From civil dawn to civil dusk: the Sun is up, or no more than 6° below the horizon.')
) AS renamed("key", "name", "icon", "note") WHERE described."key" = renamed."key"`);
    // Values several old ones merge into; a database with no attributes stays empty.
    await queryRunner.query(`INSERT INTO "attributes" ("key", "name", "slug", "icon", "note", "rank", "section", "is_default_group", "is_filterable", "is_groupable", "is_selectable", "is_sortable") SELECT added."key", added."name", split_part(added."key", '_', -1) AS "slug", added."icon", added."note", added."rank", added."section", false AS "is_default_group", true AS "is_filterable", true AS "is_groupable", strpos(added."key", '_') = 0 AS "is_selectable", strpos(added."key", '_') = 0 AS "is_sortable\" FROM (VALUES
  ('direction', 'Direction', 'compass', 'The way a planet moves against the stars, or turns to move at a station.', 31, NULL),
  ('direction_retrograde', 'Retrograde', 'rotate-ccw', 'The planet moves backward, or turns backward at a station.', 1, NULL),
  ('direction_prograde', 'Prograde', 'rotate-cw', 'The planet moves forward, or turns forward at a station.', 2, NULL),
  ('aspect-type', 'Aspect Type', 'medal', 'Whether an aspect is major, minor, specialty, of declination or compound.', 15, NULL),
  ('aspect-type_compound', 'Compound', 'hexagon', 'Patterns of three or more bodies linked by aspects.', 5, NULL),
  ('year-division', 'Year Division', 'divide', 'How finely the Sun''s year is cut.', 22, NULL),
  ('year-division_eighths', 'Eighths', 'calendar-check', 'The four days midway between a solstice and an equinox, ' || 'and the eight spans between the year''s named points.', 3, NULL),
  ('year-division_sixteenths', 'Sixteenths', 'grid-2x2', 'The eight hexadecans, midway between the year''s named points, and the sixteen spans they bound.', 4, NULL),
  ('eclipse-type', 'Eclipse Type', 'blend', 'Whether the Sun or the Moon is eclipsed, and how much of it.', 33, NULL),
  ('eclipse-type_total-solar', 'Total Solar', 'circle', 'The Moon covers the whole Sun.', 1, 'Solar'),
  ('eclipse-type_annular-solar', 'Annular Solar', 'sun', 'The Moon is too far to cover the Sun, leaving a ring.', 2, 'Solar'),
  ('eclipse-type_hybrid-solar', 'Hybrid Solar', 'sun', 'The eclipse shifts between annular and total along its path.', 3, 'Solar'),
  ('eclipse-type_partial-solar', 'Partial Solar', 'contrast', 'The Moon covers part of the Sun.', 4, 'Solar'),
  ('eclipse-type_total-lunar', 'Total Lunar', 'circle', 'The Earth''s shadow covers the whole Moon.', 5, 'Lunar'),
  ('eclipse-type_partial-lunar', 'Partial Lunar', 'contrast', 'The Earth''s shadow covers part of the Moon.', 6, 'Lunar'),
  ('eclipse-type_penumbral-lunar', 'Penumbral Lunar', 'moon', 'The Moon passes through the outer edge of the Earth''s shadow.', 7, 'Lunar')
) AS added("key", "name", "icon", "note", "rank", "section") WHERE EXISTS (SELECT 1 FROM "attributes") ON CONFLICT ("key") DO UPDATE SET "name" = excluded."name", "slug" = excluded."slug", "icon" = excluded."icon", "note" = excluded."note", "rank" = excluded."rank", "section" = excluded."section"`);
    await queryRunner.query(`INSERT INTO "attribute_edges" ("source_node", "target_node") SELECT parent."id" AS "source_node", child."id" AS "target_node" FROM (VALUES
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
) AS edge(parent_key, child_key) INNER JOIN "attributes" AS parent ON edge.parent_key = parent."key" INNER JOIN "attributes" AS child ON edge.child_key = child."key" ON CONFLICT DO NOTHING`);
    await queryRunner.query(`UPDATE "attributes" AS leveled SET "rank" = ranked.rank FROM (VALUES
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
) AS ranked("key", rank) WHERE leveled."key" = ranked."key"`);
    await queryRunner.query(
      `UPDATE "attributes" SET "section" = CASE "section" WHEN 'Wheel Eighths' THEN 'Eighths' ELSE 'Sixteenths' END WHERE starts_with("key", 'year-event_') AND "section" IN ('Wheel Eighths', 'Hexadecans', 'Wheel Sixteenths')`,
    );
    await queryRunner.query(`INSERT INTO "calendar_event_attributes" ("calendar_event_id", "attribute_id") SELECT DISTINCT link."calendar_event_id", added."id" FROM (VALUES
  ('station_stations-retrograde', 'direction_retrograde'),
  ('station_stations-prograde', 'direction_prograde'),
  ('event-subtype_compound-aspect', 'aspect-type_compound'),
  ('year-division_wheel-eighths', 'year-division_eighths'),
  ('year-division_wheel-sixteenths', 'year-division_sixteenths')
) AS implied(from_key, to_key) INNER JOIN "attributes" AS named ON implied.from_key = named."key" INNER JOIN "attributes" AS added ON implied.to_key = added."key" INNER JOIN "calendar_event_attributes" AS link ON named."id" = link."attribute_id" ON CONFLICT DO NOTHING`);
    await queryRunner.query(`INSERT INTO "calendar_event_attributes" ("calendar_event_id", "attribute_id") SELECT link."calendar_event_id", added."id" FROM (VALUES
  ('eclipse_solar-eclipse', 'eclipse-type_total', 'eclipse-type_total-solar'),
  ('eclipse_solar-eclipse', 'eclipse-type_annular', 'eclipse-type_annular-solar'),
  ('eclipse_solar-eclipse', 'eclipse-type_hybrid', 'eclipse-type_hybrid-solar'),
  ('eclipse_solar-eclipse', 'eclipse-type_partial', 'eclipse-type_partial-solar'),
  ('eclipse_lunar-eclipse', 'eclipse-type_total', 'eclipse-type_total-lunar'),
  ('eclipse_lunar-eclipse', 'eclipse-type_partial', 'eclipse-type_partial-lunar'),
  ('eclipse_lunar-eclipse', 'eclipse-type_penumbral', 'eclipse-type_penumbral-lunar')
) AS implied(from_key, and_key, to_key) INNER JOIN "attributes" AS named ON implied.from_key = named."key" INNER JOIN "attributes" AS beside ON implied.and_key = beside."key" INNER JOIN "attributes" AS added ON implied.to_key = added."key" INNER JOIN "calendar_event_attributes" AS link ON named."id" = link."attribute_id" INNER JOIN "calendar_event_attributes" AS other ON beside."id" = other."attribute_id" AND link."calendar_event_id" = other."calendar_event_id" ON CONFLICT DO NOTHING`);
    await queryRunner.query(`DO $$ DECLARE untyped bigint; partial bigint; BEGIN
  SELECT count(*) INTO untyped FROM "calendar_events" AS event WHERE (SELECT count(*) FROM "calendar_event_attributes" AS link INNER JOIN "attributes" AS type ON type."id" = link."attribute_id" WHERE link."calendar_event_id" = event."id" AND starts_with(type."key", 'event-type_')) <> 1;
  SELECT count(*) INTO partial FROM "calendar_event_attributes" AS link INNER JOIN "attributes" AS type ON type."id" = link."attribute_id" WHERE type."key" = 'event-type_eclipse' AND (SELECT count(*) FROM "calendar_event_attributes" AS other INNER JOIN "attributes" AS eclipse ON eclipse."id" = other."attribute_id" WHERE other."calendar_event_id" = link."calendar_event_id" AND eclipse."key" ~ '^eclipse-type_[a-z]+-(solar|lunar)$') <> 1;
  IF EXISTS (SELECT 1 FROM "attributes") AND untyped + partial > 0 THEN
    RAISE EXCEPTION '% events have not one event type and % eclipses not one eclipse type', untyped, partial;
  END IF;
END $$`);
    // Their links and edges go with them.
    await queryRunner.query(
      `DELETE FROM "attributes" WHERE split_part("key", '_', 1) IN ('event-subtype', 'sign-division', 'station', 'synodic-cycle', 'synodic-stage', 'eclipse') OR "key" IN ('year-division_wheel-eighths', 'year-division_wheel-sixteenths', 'eclipse-type_total', 'eclipse-type_annular', 'eclipse-type_hybrid', 'eclipse-type_partial', 'eclipse-type_penumbral')`,
    );
    await queryRunner.query(`SET CONSTRAINTS ALL IMMEDIATE`);
    await queryRunner.query(`SET CONSTRAINTS ALL DEFERRED`);
    await queryRunner.query(
      `REFRESH MATERIALIZED VIEW CONCURRENTLY "attribute_trees"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '30min'`);
    await queryRunner.query(`SET LOCAL work_mem = '64MB'`);
    // Readers keep the old rows until commit; writers wait, so no link slips past.
    await queryRunner.query(
      `LOCK TABLE "attributes", "attribute_edges", "calendar_event_attributes" IN EXCLUSIVE MODE`,
    );
    // Earlier migrations in this transaction may leave attribute checks pending.
    await queryRunner.query(`SET CONSTRAINTS ALL IMMEDIATE`);
    await queryRunner.query(`SET CONSTRAINTS ALL DEFERRED`);
    await queryRunner.query(`INSERT INTO "attributes" ("key", "name", "slug", "icon", "note", "rank", "section", "is_default_group", "is_filterable", "is_groupable", "is_selectable", "is_sortable") SELECT added."key", added."name", split_part(added."key", '_', -1) AS "slug", added."icon", added."note", added."rank", added."section", false AS "is_default_group", true AS "is_filterable", true AS "is_groupable", strpos(added."key", '_') = 0 AS "is_selectable", strpos(added."key", '_') = 0 AS "is_sortable\" FROM (VALUES
  ('event-subtype', 'Event Subtype', 'tag', 'The finer kind of an event, such as a sign transit or a lunar phase.', 2, NULL),
  ('event-subtype_sign-transit', 'Sign Transit', 'route', 'A body moving through a sign, a decan, or a half, as an instant or a span.', 1, NULL),
  ('event-subtype_simple-aspect', 'Simple Aspect', 'triangle', 'Aspects between two bodies.', 2, NULL),
  ('event-subtype_compound-aspect', 'Compound Aspect', 'hexagon', 'Patterns of three or more bodies linked by aspects.', 3, NULL),
  ('event-subtype_direction', 'Direction', 'compass', 'A planet''s apparent direction against the stars.', 4, NULL),
  ('event-subtype_synodic-phase', 'Synodic Phase', 'refresh-cw', 'The phases of Mercury, Venus and Mars in their cycles with the Sun.', 5, NULL),
  ('event-subtype_solar-year', 'Solar Year', 'sun', 'The Sun''s year.', 6, NULL),
  ('event-subtype_solar-apsis', 'Solar Apsis', 'sun-dim', 'The Earth''s distance from the Sun: its nearest and farthest points, and the spans between.', 7, NULL),
  ('event-subtype_lunar-phase', 'Lunar Phase', 'moon-star', 'The Moon''s phases through the month.', 8, NULL),
  ('event-subtype_lunar-apsis', 'Lunar Apsis', 'orbit', 'The Moon''s nearest and farthest points from the Earth.', 9, NULL),
  ('event-subtype_solar-day', 'Solar Day', 'sun', 'The Sun''s day: rise, zenith, set and nadir.', 10, NULL),
  ('event-subtype_lunar-day', 'Lunar Day', 'moon', 'The Moon''s day: rise, zenith, set and nadir.', 11, NULL),
  ('event-subtype_twilight', 'Twilight', 'cloud-sun', 'The stages between day and night.', 12, NULL),
  ('event-subtype_eclipse', 'Eclipse', 'eclipse', 'Solar and lunar eclipses.', 13, NULL),
  ('sign-division', 'Sign Division', 'columns-3', 'How a sign is divided: not at all, into decans or into halves.', 14, NULL),
  ('sign-division_whole-sign', 'Whole Sign', 'log-in', 'A body entering a whole sign or staying in it.', 1, NULL),
  ('sign-division_decans', 'Decans', 'layers', 'The thirds of a sign, ten degrees each.', 2, NULL),
  ('sign-division_halves', 'Halves', 'split', 'The halves of a sign, fifteen degrees each.', 3, NULL),
  ('station', 'Station', 'circle-dot', 'The instant a planet turns from one direction to the other.', 34, NULL),
  ('station_stations-retrograde', 'Stations Retrograde', 'rotate-ccw', 'The planet turns to move backward.', 1, NULL),
  ('station_stations-prograde', 'Stations Prograde', 'rotate-cw', 'The planet turns to move forward.', 2, NULL),
  ('synodic-cycle', 'Synodic Cycle', 'refresh-cw', 'Whose cycle of visibility with the Sun a phase belongs to.', 35, NULL),
  ('synodic-cycle_mercurian', 'Mercurian', 'refresh-cw', 'Mercury''s cycle of visibility with the Sun.', 1, NULL),
  ('synodic-cycle_venusian', 'Venusian', 'refresh-cw', 'Venus''s cycle of visibility with the Sun.', 2, NULL),
  ('synodic-cycle_martian', 'Martian', 'refresh-cw', 'Mars''s cycle of visibility with the Sun.', 3, NULL),
  ('synodic-stage', 'Synodic Stage', 'milestone', 'The stage of a planet''s cycle with the Sun.', 36, NULL),
  ('synodic-stage_conjunction', 'Conjunction', 'merge', 'The planet lines up with the Sun, hidden in its glare.', 1, NULL),
  ('synodic-stage_rise-and-set', 'Rise and Set', 'sun-moon', 'The planet rises or sets with the Sun''s light.', 2, NULL),
  ('synodic-stage_visibility', 'Visibility', 'eye', 'The span the planet is seen at one end of the day.', 3, NULL),
  ('synodic-stage_widening', 'Widening', 'unfold-horizontal', 'The span the planet widens from the Sun, from rise to greatest elongation or opposition.', 4, NULL),
  ('synodic-stage_elongation', 'Elongation', 'move-horizontal', 'The planet stands farthest from the Sun.', 5, NULL),
  ('synodic-stage_brightest', 'Brightest', 'sparkles', 'The planet shines at its brightest.', 6, NULL),
  ('synodic-stage_opposition', 'Opposition', 'refresh-cw', 'The planet is opposite the Sun.', 7, NULL),
  ('synodic-stage_closing', 'Closing', 'fold-horizontal', 'The span the planet closes on the Sun, from greatest elongation or opposition to set.', 8, NULL),
  ('eclipse', 'Eclipse', 'eclipse', 'Solar and lunar eclipses.', 38, NULL),
  ('eclipse_solar-eclipse', 'Solar Eclipse', 'sun', 'The Moon covers the Sun.', 1, NULL),
  ('eclipse_lunar-eclipse', 'Lunar Eclipse', 'moon', 'The Earth''s shadow falls on the Moon.', 2, NULL),
  ('eclipse-type_total', 'Total', 'circle', 'The whole Sun or Moon is covered.', 1, NULL),
  ('eclipse-type_annular', 'Annular', 'sun', 'The Moon is too far to cover the Sun, leaving a ring.', 2, NULL),
  ('eclipse-type_hybrid', 'Hybrid', 'sun', 'The eclipse shifts between annular and total along its path.', 3, NULL),
  ('eclipse-type_partial', 'Partial', 'contrast', 'Only part of the Sun or Moon is covered.', 4, NULL),
  ('eclipse-type_penumbral', 'Penumbral', 'moon', 'The Moon passes through the outer edge of the Earth''s shadow.', 5, NULL),
  ('year-division_wheel-eighths', 'Wheel Eighths', 'ship-wheel', 'The eight spans between neighboring named points of the year.', 4, NULL),
  ('year-division_hexadecans', 'Hexadecans', 'grid-2x2', 'The sixteen divisions of the year.', 5, NULL),
  ('year-division_wheel-sixteenths', 'Wheel Sixteenths', 'ruler', 'The sixteen spans between the year''s points, each after a named point or before the next.', 6, NULL)
) AS added("key", "name", "icon", "note", "rank", "section") WHERE EXISTS (SELECT 1 FROM "attributes") ON CONFLICT ("key") DO UPDATE SET "name" = excluded."name", "slug" = excluded."slug", "icon" = excluded."icon", "note" = excluded."note", "rank" = excluded."rank", "section" = excluded."section"`);
    await queryRunner.query(`INSERT INTO "attribute_edges" ("source_node", "target_node") SELECT parent."id" AS "source_node", child."id" AS "target_node" FROM (VALUES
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
) AS edge(parent_key, child_key) INNER JOIN "attributes" AS parent ON edge.parent_key = parent."key" INNER JOIN "attributes" AS child ON edge.child_key = child."key" ON CONFLICT DO NOTHING`);
    // Every removed value follows from one an event still has.
    await queryRunner.query(`INSERT INTO "calendar_event_attributes" ("calendar_event_id", "attribute_id") SELECT DISTINCT link."calendar_event_id", added."id" FROM (VALUES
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
) AS implied(from_key, to_key) INNER JOIN "attributes" AS named ON starts_with(named."key", implied.from_key) INNER JOIN "attributes" AS added ON implied.to_key = added."key" INNER JOIN "calendar_event_attributes" AS link ON named."id" = link."attribute_id" ON CONFLICT DO NOTHING`);
    await queryRunner.query(`INSERT INTO "calendar_event_attributes" ("calendar_event_id", "attribute_id") SELECT DISTINCT link."calendar_event_id", added."id" FROM (VALUES
  ('body_mercury', 'synodic-cycle_mercurian'),
  ('body_venus', 'synodic-cycle_venusian'),
  ('body_mars', 'synodic-cycle_martian')
) AS implied(from_key, to_key) INNER JOIN "attributes" AS named ON implied.from_key = named."key" INNER JOIN "attributes" AS added ON implied.to_key = added."key" INNER JOIN "calendar_event_attributes" AS link ON named."id" = link."attribute_id" INNER JOIN "calendar_event_attributes" AS other ON link."calendar_event_id" = other."calendar_event_id" INNER JOIN "attributes" AS phase ON other."attribute_id" = phase."id" AND starts_with(phase."key", 'synodic-phase_') ON CONFLICT DO NOTHING`);
    // A direction that does not progress is a station.
    await queryRunner.query(`INSERT INTO "calendar_event_attributes" ("calendar_event_id", "attribute_id") SELECT link."calendar_event_id", added."id" FROM (VALUES
  ('direction_retrograde', 'station_stations-retrograde'),
  ('direction_prograde', 'station_stations-prograde')
) AS implied(from_key, to_key) INNER JOIN "attributes" AS named ON implied.from_key = named."key" INNER JOIN "attributes" AS added ON implied.to_key = added."key" INNER JOIN "calendar_event_attributes" AS link ON named."id" = link."attribute_id" WHERE NOT EXISTS (SELECT 1 FROM "calendar_event_attributes" AS other INNER JOIN "attributes" AS temporality ON other."attribute_id" = temporality."id" WHERE other."calendar_event_id" = link."calendar_event_id" AND temporality."key" = 'temporality_progressive') ON CONFLICT DO NOTHING`);
    await queryRunner.query(`DELETE FROM "calendar_event_attributes" AS link USING "attributes" AS stale, "calendar_event_attributes" AS other, "attributes" AS kept, (VALUES
  ('direction_retrograde', 'station_stations-retrograde'),
  ('direction_prograde', 'station_stations-prograde'),
  ('year-division_eighths', 'year-division_wheel-eighths')
) AS split(stale_key, kept_key) WHERE stale."key" = split.stale_key AND kept."key" = split.kept_key AND link."attribute_id" = stale."id" AND other."attribute_id" = kept."id" AND other."calendar_event_id" = link."calendar_event_id"`);
    // Their links and edges go with them.
    await queryRunner.query(
      `DELETE FROM "attributes" WHERE "key" IN ('aspect-type_compound', 'year-division_sixteenths', 'eclipse-type_total-solar', 'eclipse-type_annular-solar', 'eclipse-type_hybrid-solar', 'eclipse-type_partial-solar', 'eclipse-type_total-lunar', 'eclipse-type_partial-lunar', 'eclipse-type_penumbral-lunar')`,
    );
    await queryRunner.query(`UPDATE "attributes" AS renamed SET "key" = pair.new_key || substr(renamed."key", length(pair.old_key) + 1) FROM (VALUES
  ('aspect-type', 'aspect-rank'),
  ('solar-apsides', 'solar-apsis'),
  ('lunar-phase', 'moon-phase'),
  ('lunar-apsides', 'lunar-apsis'),
  ('eclipse-viewpoint', 'eclipse-frame')
) AS pair(old_key, new_key) WHERE renamed."key" = pair.old_key OR starts_with(renamed."key", pair.old_key || '_')`);
    await queryRunner.query(`UPDATE "attributes" AS described SET "name" = renamed."name", "slug" = split_part(renamed."key", '_', -1), "icon" = renamed."icon", "note" = renamed."note" FROM (VALUES
  ('aspect-rank', 'Aspect Rank', 'medal', 'How much weight tradition gives a simple aspect.'),
  ('solar-apsis', 'Solar Apsis', 'sun-dim', 'The Earth''s distance from the Sun: its nearest and farthest points, and the spans between.'),
  ('moon-phase', 'Moon Phase', 'moon-star', 'The Moon''s phases through the month.'),
  ('lunar-apsis', 'Lunar Apsis', 'orbit', 'The Moon''s nearest and farthest points from the Earth.'),
  ('eclipse-frame', 'Eclipse Frame', 'scan', 'What an eclipse is measured from.'),
  ('year-division_quarters', 'Quarters', 'calendar-clock', 'The four turning points of the year: the solstices and equinoxes.'),
  ('year-division_eighths', 'Eighths', 'calendar-check', 'The four days midway between a solstice and an equinox.'),
  ('solar-day_daylight', 'Daylight', 'sun', 'The Sun is above the horizon.'),
  ('direction', 'Direction', 'compass', 'A planet''s apparent direction against the stars.'),
  ('direction_retrograde', 'Retrograde', 'rotate-ccw', 'The span a planet moves backward.'),
  ('direction_prograde', 'Prograde', 'rotate-cw', 'The span a planet moves forward.'),
  ('eclipse-type', 'Eclipse Type', 'blend', 'How much of the Sun or Moon is covered.')
) AS renamed("key", "name", "icon", "note") WHERE described."key" = renamed."key"`);
    await queryRunner.query(`UPDATE "attributes" AS leveled SET "rank" = ranked.rank FROM (VALUES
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
) AS ranked("key", rank) WHERE leveled."key" = ranked."key"`);
    await queryRunner.query(
      `UPDATE "attributes" SET "section" = CASE WHEN "key" LIKE '%-to-%' THEN 'Wheel Eighths' WHEN "key" LIKE '%-hexadecan' THEN 'Hexadecans' ELSE 'Wheel Sixteenths' END WHERE "key" ~ '^year-event_((pre|post)-|.*-to-|.*-hexadecan$)'`,
    );
    await queryRunner.query(`SET CONSTRAINTS ALL IMMEDIATE`);
    await queryRunner.query(`SET CONSTRAINTS ALL DEFERRED`);
    await queryRunner.query(
      `REFRESH MATERIALIZED VIEW CONCURRENTLY "attribute_trees"`,
    );
  }
}
