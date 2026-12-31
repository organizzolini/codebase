import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Adds the Earth to the bodies, between Venus and Mars, and links the stored events its turning, orbit, distance or shadow makes.
 */
export class Migration1799000000000 implements MigrationInterface {
  name = "Migration1799000000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Links are inserted, not rewritten, so no reader waits.
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '30min'`);
    // Earlier migrations in this transaction may leave attribute checks pending.
    await queryRunner.query(`SET CONSTRAINTS ALL IMMEDIATE`);
    await queryRunner.query(`SET CONSTRAINTS ALL DEFERRED`);
    await queryRunner.query(
      `UPDATE "attributes" SET "rank" = "rank" + 1 WHERE starts_with("key", 'body_') AND "rank" > 4 AND NOT EXISTS (SELECT 1 FROM "attributes" AS earth WHERE earth."key" = 'body_earth')`,
    );
    await queryRunner.query(
      `INSERT INTO "attributes" ("key", "name", "slug", "icon", "note", "rank", "section", "is_default_group", "is_filterable", "is_groupable", "is_selectable", "is_sortable") SELECT 'body_earth' AS "key", 'Earth' AS "name", 'earth' AS "slug", 'earth' AS "icon", 'The planet we stand on, whose turning and orbit make its days and years.' AS "note", 5 AS "rank", 'Planets' AS "section", false AS "is_default_group", true AS "is_filterable", true AS "is_groupable", false AS "is_selectable", false AS "is_sortable" FROM "attributes" AS field WHERE field."key" = 'body' ON CONFLICT DO NOTHING`,
    );
    await queryRunner.query(
      `INSERT INTO "attribute_edges" ("source_node", "target_node") SELECT field."id" AS source_node, earth."id" AS target_node FROM "attributes" AS field CROSS JOIN "attributes" AS earth WHERE field."key" = 'body' AND earth."key" = 'body_earth' ON CONFLICT DO NOTHING`,
    );
    await queryRunner.query(
      `CREATE TEMPORARY TABLE "earth_events" ON COMMIT DROP AS SELECT DISTINCT link."calendar_event_id" AS event_id FROM "attributes" AS kind INNER JOIN "calendar_event_attributes" AS link ON kind."id" = link."attribute_id" WHERE kind."key" IN ('event-type_solar', 'event-type_terrestrial', 'event-type_eclipse') OR starts_with(kind."key", 'lunar-apsides_')`,
    );
    await queryRunner.query(
      `DO $$ DECLARE missing text; BEGIN
  SELECT string_agg(needed.attribute_key, ', ') INTO missing FROM (VALUES ('body_earth'), ('body-type_planet')) AS needed(attribute_key) WHERE needed.attribute_key NOT IN (SELECT "key" FROM "attributes");
  IF missing IS NOT NULL AND EXISTS (SELECT 1 FROM "earth_events") THEN
    RAISE EXCEPTION 'no attribute for: %', missing;
  END IF;
END $$`,
    );
    await queryRunner.query(
      `INSERT INTO "calendar_event_attributes" ("calendar_event_id", "attribute_id") SELECT earth.event_id, added."id" FROM "earth_events" AS earth CROSS JOIN "attributes" AS added WHERE added."key" IN ('body_earth', 'body-type_planet') ON CONFLICT DO NOTHING`,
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
    await queryRunner.query(`SET CONSTRAINTS ALL IMMEDIATE`);
    await queryRunner.query(`SET CONSTRAINTS ALL DEFERRED`);
    // No event of the Earth has another planet, so its type goes with it.
    await queryRunner.query(
      `DELETE FROM "calendar_event_attributes" AS link USING "attributes" AS planet, "calendar_event_attributes" AS other, "attributes" AS earth WHERE planet."id" = link."attribute_id" AND planet."key" = 'body-type_planet' AND other."calendar_event_id" = link."calendar_event_id" AND earth."id" = other."attribute_id" AND earth."key" = 'body_earth'`,
    );
    await queryRunner.query(
      `UPDATE "attributes" SET "rank" = "rank" - 1 WHERE starts_with("key", 'body_') AND "rank" > 5 AND EXISTS (SELECT 1 FROM "attributes" AS earth WHERE earth."key" = 'body_earth')`,
    );
    await queryRunner.query(
      `DELETE FROM "attributes" WHERE "key" = 'body_earth'`,
    );
    await queryRunner.query(`SET CONSTRAINTS ALL IMMEDIATE`);
    await queryRunner.query(`SET CONSTRAINTS ALL DEFERRED`);
    await queryRunner.query(
      `REFRESH MATERIALIZED VIEW CONCURRENTLY "attribute_trees"`,
    );
  }
}
