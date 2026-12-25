import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Links stored solar, twilight, lunar and eclipse events to their Sun or Moon and Luminary, from their event type.
 */
export class Migration1798600000000 implements MigrationInterface {
  name = "Migration1798600000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Inserts only, so no reader waits.
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE TEMPORARY TABLE "event_bodies" ON COMMIT DROP AS SELECT DISTINCT link."calendar_event_id" AS event_id, added.tag_key FROM (VALUES
  ('event-type_solar-day', 'body_sun'),
  ('event-type_twilight', 'body_sun'),
  ('event-type_solar-year', 'body_sun'),
  ('event-type_solar-apsis', 'body_sun'),
  ('event-type_lunar-day', 'body_moon'),
  ('event-type_lunar-phase', 'body_moon'),
  ('event-type_lunar-apsis', 'body_moon'),
  ('event-type_eclipse', 'body_sun'),
  ('event-type_eclipse', 'body_moon')
) AS kind(type_key, body_key) INNER JOIN "tags" AS typed ON typed."key" = kind.type_key INNER JOIN "calendar_event_tags" AS link ON link."tag_id" = typed."id" CROSS JOIN LATERAL (VALUES (kind.body_key), ('body-type_luminary')) AS added(tag_key)`,
    );
    await queryRunner.query(
      `DO $$ DECLARE missing text; BEGIN
  SELECT string_agg(DISTINCT tag_key, ', ') INTO missing FROM "event_bodies" WHERE tag_key NOT IN (SELECT "key" FROM "tags");
  IF missing IS NOT NULL THEN
    RAISE EXCEPTION 'no tag for: %', missing;
  END IF;
END $$`,
    );
    await queryRunner.query(
      `INSERT INTO "calendar_event_tags" ("calendar_event_id", "tag_id") SELECT body.event_id, tag."id" FROM "event_bodies" AS body INNER JOIN "tags" AS tag ON tag."key" = body.tag_key ON CONFLICT DO NOTHING`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    // No such event had a body before this release, so links its detector wrote go too.
    await queryRunner.query(
      `DELETE FROM "calendar_event_tags" AS link USING "tags" AS body, "calendar_event_tags" AS other, "tags" AS typed WHERE body."id" = link."tag_id" AND body."key" IN ('body_sun', 'body_moon', 'body-type_luminary') AND other."calendar_event_id" = link."calendar_event_id" AND typed."id" = other."tag_id" AND typed."key" IN ('event-type_solar-day', 'event-type_twilight', 'event-type_solar-year', 'event-type_solar-apsis', 'event-type_lunar-day', 'event-type_lunar-phase', 'event-type_lunar-apsis', 'event-type_eclipse')`,
    );
  }
}
