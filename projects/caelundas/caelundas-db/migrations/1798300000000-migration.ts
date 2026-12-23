import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Opens the edges of stored spans that reach an ephemeris limit, once each: `-infinity` or `infinity`, with no local hour.
 */
export class Migration1798300000000 implements MigrationInterface {
  name = "Migration1798300000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `-- An open start has no hour, and the API that reads the null ships with this.
-- squawk-ignore ban-drop-not-null
ALTER TABLE "calendar_events" ALTER COLUMN "start_local_hour" DROP NOT NULL`,
    );
    await queryRunner.query(
      `WITH open_spans AS (SELECT id, row_number() OVER (PARTITION BY "name", latitude, longitude, CASE WHEN "start" > '1900-01-01T00:00:00Z' THEN "start" END, CASE WHEN "end" < '2100-12-31T23:59:00Z' THEN "end" END ORDER BY id) AS place FROM calendar_events WHERE "start" < "end" AND ("start" <= '1900-01-01T00:00:00Z' OR "end" >= '2100-12-31T23:59:00Z')) DELETE FROM calendar_events WHERE id IN (SELECT id FROM open_spans WHERE place > 1)`,
    );
    await queryRunner.query(
      `UPDATE calendar_events SET "start" = '-infinity' WHERE "start" <= '1900-01-01T00:00:00Z' AND "start" < "end"`,
    );
    await queryRunner.query(
      `UPDATE calendar_events SET "end" = 'infinity' WHERE "end" >= '2100-12-31T23:59:00Z' AND "start" < "end"`,
    );
    await queryRunner.query(
      `UPDATE calendar_event_tags AS link SET tag_id = progressive.id FROM calendar_events AS e, tags AS unit, tags AS progressive WHERE e.id = link.calendar_event_id AND (e."start" = '-infinity' OR e."end" = 'infinity') AND unit.id = link.tag_id AND starts_with(unit."key", 'temporality_progressive_') AND progressive."key" = 'temporality_progressive'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `UPDATE calendar_events SET "end" = greatest('2100-12-31T23:59:00Z'::timestamptz, "start" + INTERVAL '1 minute') WHERE "end" = 'infinity'`,
    );
    await queryRunner.query(
      `UPDATE calendar_events SET "start" = least('1900-01-01T00:00:00Z'::timestamptz, "end" - INTERVAL '1 minute') WHERE "start" = '-infinity'`,
    );
    await queryRunner.query(
      `ALTER TABLE "calendar_events" ADD CONSTRAINT "calendar_events_start_local_hour_not_null" CHECK ("start_local_hour" IS NOT NULL) NOT VALID`,
    );
    await queryRunner.query(
      `ALTER TABLE "calendar_events" VALIDATE CONSTRAINT "calendar_events_start_local_hour_not_null"`,
    );
    await queryRunner.query(
      `ALTER TABLE "calendar_events" ALTER COLUMN "start_local_hour" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "calendar_events" DROP CONSTRAINT "calendar_events_start_local_hour_not_null"`,
    );
  }
}
