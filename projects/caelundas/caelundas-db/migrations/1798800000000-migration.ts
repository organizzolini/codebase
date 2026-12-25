import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Puts stored attributes on three levels: roots, attributes and values. Renames Event Type to Event Subtype, links each event's type and sign division, and drops the old tag views.
 */
export class Migration1798800000000 implements MigrationInterface {
  name = "Migration1798800000000";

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
    // Today's Event Type keeps its ids and links under its new name.
    await queryRunner.query(
      `UPDATE "attributes" SET "key" = 'event-subtype', "name" = 'Event Subtype', "slug" = 'event-subtype', "icon" = 'tag', "note" = 'The finer kind of an event, such as a sign transit or a lunar phase.' WHERE "key" = 'event-type'`,
    );
    await queryRunner.query(
      `UPDATE "attributes" SET "key" = 'event-subtype' || substr("key", length('event-type') + 1) WHERE starts_with("key", 'event-type_')`,
    );
    // Each event takes one type from its one subtype, so any other number fails.
    await queryRunner.query(
      `DO $$ DECLARE without bigint; several bigint; BEGIN
  SELECT count(*) FILTER (WHERE typed.subtypes IS NULL), count(*) FILTER (WHERE typed.subtypes > 1) INTO without, several
  FROM "calendar_events" AS event LEFT JOIN (SELECT link."calendar_event_id", count(*) AS subtypes FROM "calendar_event_attributes" AS link INNER JOIN "attributes" AS subtype ON subtype."id" = link."attribute_id" WHERE starts_with(subtype."key", 'event-subtype_') GROUP BY link."calendar_event_id") AS typed ON typed."calendar_event_id" = event."id";
  IF EXISTS (SELECT 1 FROM "attributes") AND without + several > 0 THEN
    RAISE EXCEPTION '% events have no event subtype and % have more than one', without, several;
  END IF;
END $$`,
    );
    await queryRunner.query(
      `CREATE TEMPORARY TABLE "new_attributes" ON COMMIT DROP AS SELECT "key", "name", "slug", "icon", "note", "rank", "is_default_group", "is_filterable", "is_groupable", "is_selectable", "is_sortable" FROM "attributes" WITH NO DATA`,
    );
    await queryRunner.query(
      `INSERT INTO "new_attributes" ("key", "name", "slug", "icon", "note", "rank", "is_default_group", "is_filterable", "is_groupable", "is_selectable", "is_sortable") VALUES
  ('root_event', 'Event', 'event', 'calendar', 'The event itself: its kind, how it unfolds and how long it lasts.', 1, false, false, false, false, false),
  ('root_body', 'Body', 'body', 'globe', 'The bodies an event involves and their kinds.', 2, false, false, false, false, false),
  ('root_sign', 'Sign', 'sign', 'stars', 'The signs of the zodiac and their qualities.', 3, false, false, false, false, false),
  ('root_aspect', 'Aspect', 'aspect', 'triangle', 'Angles between bodies and the patterns they make.', 4, false, false, false, false, false),
  ('root_solar', 'Solar', 'solar', 'sun', 'The Sun''s year.', 5, false, false, false, false, false),
  ('root_lunar', 'Lunar', 'lunar', 'moon', 'The Moon''s month.', 6, false, false, false, false, false),
  ('root_terrestrial', 'Terrestrial', 'terrestrial', 'sunrise', 'The days of the Sun and the Moon, and twilight.', 7, false, false, false, false, false),
  ('root_planetary', 'Planetary', 'planetary', 'orbit', 'The planets'' motions and their cycles with the Sun.', 8, false, false, false, false, false),
  ('root_eclipse', 'Eclipse', 'eclipse', 'eclipse', 'Eclipses of the Sun and the Moon.', 9, false, false, false, false, false),
  ('event-type', 'Event Type', 'event-type', 'tags', 'What kind of event it is.', 1, true, true, true, true, true),
  ('event-type_sign', 'Sign', 'sign', 'stars', 'Transits of bodies through the signs.', 1, false, true, true, false, false),
  ('event-type_aspect', 'Aspect', 'aspect', 'triangle', 'Simple aspects and compound aspect patterns.', 2, false, true, true, false, false),
  ('event-type_solar', 'Solar', 'solar', 'sun', 'The Sun''s year and the Earth''s distance from the Sun.', 3, false, true, true, false, false),
  ('event-type_lunar', 'Lunar', 'lunar', 'moon', 'The Moon''s phases and its distance from the Earth.', 4, false, true, true, false, false),
  ('event-type_terrestrial', 'Terrestrial', 'terrestrial', 'sunrise', 'The days of the Sun and the Moon, and twilight.', 5, false, true, true, false, false),
  ('event-type_planetary', 'Planetary', 'planetary', 'orbit', 'Planets'' directions and their phases with the Sun.', 6, false, true, true, false, false),
  ('event-type_eclipse', 'Eclipse', 'eclipse', 'eclipse', 'Solar and lunar eclipses.', 7, false, true, true, false, false),
  ('sign-division', 'Sign Division', 'sign-division', 'columns-3', 'How a sign is divided: not at all, into decans or into halves.', 14, false, true, true, true, true),
  ('sign-division_whole-sign', 'Whole Sign', 'whole-sign', 'log-in', 'A body entering a whole sign or staying in it.', 1, false, true, true, false, false),
  ('sign-division_decans', 'Decans', 'decans', 'layers', 'The thirds of a sign, ten degrees each.', 2, false, true, true, false, false),
  ('sign-division_halves', 'Halves', 'halves', 'split', 'The halves of a sign, fifteen degrees each.', 3, false, true, true, false, false)`,
    );
    // A database with no attributes yet takes them from `caelundas-cli` instead.
    await queryRunner.query(
      `DELETE FROM "new_attributes" WHERE NOT EXISTS (SELECT 1 FROM "attributes")`,
    );
    await queryRunner.query(
      `INSERT INTO "attributes" ("key", "name", "slug", "icon", "note", "rank", "is_default_group", "is_filterable", "is_groupable", "is_selectable", "is_sortable") SELECT "key", "name", "slug", "icon", "note", "rank", "is_default_group", "is_filterable", "is_groupable", "is_selectable", "is_sortable" FROM "new_attributes"`,
    );
    await queryRunner.query(
      `INSERT INTO "attribute_edges" ("source_node", "target_node") SELECT parent."id" AS source_node, child."id" AS target_node FROM (VALUES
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
) AS edge(parent_key, child_key) INNER JOIN "attributes" AS parent ON edge.parent_key = parent."key" INNER JOIN "attributes" AS child ON edge.child_key = child."key"`,
    );
    // A field this migration does not know would be left outside every root.
    await queryRunner.query(
      `DO $$ DECLARE stray text; BEGIN
  SELECT string_agg(attribute."key", ', ' ORDER BY attribute."key") INTO stray
  FROM "attributes" AS attribute
  WHERE attribute."key" NOT IN ('root_event', 'root_body', 'root_sign', 'root_aspect', 'root_solar', 'root_lunar', 'root_terrestrial', 'root_planetary', 'root_eclipse')
    AND NOT EXISTS (SELECT 1 FROM "attribute_edges" AS edge WHERE edge."target_node" = attribute."id");
  IF stray IS NOT NULL THEN
    RAISE EXCEPTION 'attributes with no parent: %', stray;
  END IF;
END $$`,
    );
    // An attribute's heading is now its root, and grouping starts as Event Type, then Body.
    await queryRunner.query(
      `UPDATE "attributes" AS leveled SET "rank" = ranked.rank, "section" = NULL, "is_default_group" = ranked."key" IN ('event-type', 'body') FROM (VALUES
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
) AS ranked("key", rank) WHERE leveled."key" = ranked."key"`,
    );
    await queryRunner.query(
      `INSERT INTO "calendar_event_attributes" ("calendar_event_id", "attribute_id") SELECT link."calendar_event_id", added."id" FROM (VALUES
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
) AS implied(from_key, to_key) INNER JOIN "attributes" AS named ON implied.from_key = named."key" INNER JOIN "attributes" AS added ON implied.to_key = added."key" INNER JOIN "calendar_event_attributes" AS link ON named."id" = link."attribute_id" ON CONFLICT DO NOTHING`,
    );
    await queryRunner.query(`SET CONSTRAINTS ALL IMMEDIATE`);
    await queryRunner.query(`SET CONSTRAINTS ALL DEFERRED`);
    await queryRunner.query(
      `REFRESH MATERIALIZED VIEW CONCURRENTLY "attribute_trees"`,
    );
    // The metrics and notes that still said tags say attributes.
    await queryRunner.query(
      `UPDATE "measures" SET "slug" = 'unique-attributes', "name" = 'Unique attributes', "note" = 'The different attributes events carry directly, each counted once.' WHERE "slug" = 'unique-tags'`,
    );
    await queryRunner.query(
      `UPDATE "metrics" SET "slug" = 'unique-attributes', "name" = 'Unique attributes', "note" = 'How many different attributes the events carry.' WHERE "slug" = 'unique-tags'`,
    );
    await queryRunner.query(
      `UPDATE "attributes" SET "note" = replace("note", 'its tags say how long', 'its attributes say how long') WHERE "key" = 'temporality_progressive'`,
    );
    // Last, as no reader of the old names is left to wait for.
    await queryRunner.query(
      `DROP VIEW "tags", "tag_edges", "tag_trees", "calendar_event_tags"`,
    );
    await queryRunner.query(
      `DROP VIEW "caelundas_analytical"."tags", "caelundas_analytical"."tag_edges", "caelundas_analytical"."tag_trees", "caelundas_analytical"."calendar_event_tags"`,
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
    await queryRunner.query(
      `CREATE VIEW "tags" AS SELECT "id", "created_at", "created_by", "updated_at", "updated_by", "icon", "is_default_group", "is_filterable", "is_groupable", "is_selectable", "is_sortable", "name", "note", "rank", "slug", "key", "section" FROM "attributes"`,
    );
    await queryRunner.query(
      `CREATE VIEW "tag_edges" AS SELECT "source_node", "target_node" FROM "attribute_edges"`,
    );
    await queryRunner.query(
      `CREATE VIEW "tag_trees" AS SELECT "ancestor_id", "descendant_id" FROM "attribute_trees"`,
    );
    await queryRunner.query(
      `CREATE VIEW "calendar_event_tags" AS SELECT "calendar_event_id", "attribute_id" AS "tag_id" FROM "calendar_event_attributes"`,
    );
    await queryRunner.query(
      `CREATE VIEW "caelundas_analytical"."tags" AS SELECT "id", "created_at", "created_by", "updated_at", "updated_by", "icon", "is_default_group", "is_filterable", "is_groupable", "is_selectable", "is_sortable", "key", "name", "note", "rank", "slug", "section" FROM "caelundas_analytical"."attributes"`,
    );
    await queryRunner.query(
      `CREATE VIEW "caelundas_analytical"."tag_edges" AS SELECT "source_node", "target_node" FROM "caelundas_analytical"."attribute_edges"`,
    );
    await queryRunner.query(
      `CREATE VIEW "caelundas_analytical"."tag_trees" AS SELECT "ancestor_id", "descendant_id" FROM "caelundas_analytical"."attribute_trees"`,
    );
    await queryRunner.query(
      `CREATE VIEW "caelundas_analytical"."calendar_event_tags" AS SELECT "calendar_event_id", "attribute_id" AS "tag_id", "start" FROM "caelundas_analytical"."calendar_event_attributes"`,
    );
    // Their links and edges go with them.
    await queryRunner.query(
      `DELETE FROM "attributes" WHERE "key" IN ('root_event', 'root_body', 'root_sign', 'root_aspect', 'root_solar', 'root_lunar', 'root_terrestrial', 'root_planetary', 'root_eclipse', 'event-type', 'sign-division') OR starts_with("key", 'event-type_') OR starts_with("key", 'sign-division_')`,
    );
    await queryRunner.query(
      `UPDATE "attributes" SET "key" = 'event-type', "name" = 'Event Type', "slug" = 'event-type', "icon" = 'tags', "note" = 'What kind of event it is.' WHERE "key" = 'event-subtype'`,
    );
    await queryRunner.query(
      `UPDATE "attributes" SET "key" = 'event-type' || substr("key", length('event-subtype') + 1) WHERE starts_with("key", 'event-subtype_')`,
    );
    await queryRunner.query(
      `UPDATE "attributes" AS leveled SET "rank" = ranked.rank, "section" = ranked.section, "is_default_group" = ranked."key" = 'event-type' FROM (VALUES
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
) AS ranked("key", rank, section) WHERE leveled."key" = ranked."key"`,
    );
    await queryRunner.query(
      `UPDATE "measures" SET "slug" = 'unique-tags', "name" = 'Unique tags', "note" = 'The different tags events carry directly, each counted once.' WHERE "slug" = 'unique-attributes'`,
    );
    await queryRunner.query(
      `UPDATE "metrics" SET "slug" = 'unique-tags', "name" = 'Unique tags', "note" = 'How many different tags the events carry.' WHERE "slug" = 'unique-attributes'`,
    );
    await queryRunner.query(
      `UPDATE "attributes" SET "note" = replace("note", 'its attributes say how long', 'its tags say how long') WHERE "key" = 'temporality_progressive'`,
    );
    await queryRunner.query(`SET CONSTRAINTS ALL IMMEDIATE`);
    await queryRunner.query(`SET CONSTRAINTS ALL DEFERRED`);
    await queryRunner.query(
      `REFRESH MATERIALIZED VIEW CONCURRENTLY "attribute_trees"`,
    );
  }
}
