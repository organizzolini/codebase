import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Accepts open-ended calendar events. `start_local_hour` becomes nullable, since an infinite date has no hour, and `window_events` returns a null duration for an open edge. The clipped edges already stored, a span starting at the 1900 limit or ending at the 2100 limit, become `-infinity` or `infinity`; instants are left alone. `down` restores the limits and the previous definitions.
 */
export class Migration1798000000000 implements MigrationInterface {
  name = "Migration1798000000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    // squawk-ignore ban-drop-not-null: an infinite start has no hour, and the API that reads the null ships in the same pull request.
    await queryRunner.query(
      `ALTER TABLE "calendar_events" ALTER COLUMN "start_local_hour" DROP NOT NULL`,
    );
    await queryRunner.query(
      `UPDATE "calendar_events" SET "start" = '-infinity' WHERE "start" = '1900-01-01T00:00:00Z' AND "start" < "end"`,
    );
    await queryRunner.query(
      `UPDATE "calendar_events" SET "end" = 'infinity' WHERE "end" = '2100-12-31T23:59:00Z' AND "start" < "end"`,
    );
    await queryRunner.query(WINDOW_EVENTS_FUNCTION);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `UPDATE "calendar_events" SET "end" = '2100-12-31T23:59:00Z' WHERE "end" = 'infinity'`,
    );
    await queryRunner.query(
      `UPDATE "calendar_events" SET "start" = '1900-01-01T00:00:00Z' WHERE "start" = '-infinity'`,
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
    await queryRunner.query(PREVIOUS_WINDOW_EVENTS_FUNCTION);
  }
}

const WINDOW_EVENTS_FUNCTION = `CREATE OR REPLACE FUNCTION "window_events"(p_start timestamptz, p_end timestamptz) RETURNS TABLE (calendar_event_id uuid, "name" text, note text, timezone text, "start" timestamptz, "end" timestamptz, "day" date, end_local_day date, "hour" smallint, duration_minutes integer, tag_ids uuid[], ancestor_tag_ids uuid[]) LANGUAGE plpgsql STABLE PARALLEL SAFE ROWS 1500 AS $$ #variable_conflict use_column BEGIN RETURN QUERY SELECT c.id, c."name", c.note, c.timezone, c."start", c."end", c.start_local_day, c.end_local_day, c.start_local_hour, CASE WHEN isfinite(c."start") AND isfinite(c."end") THEN floor(extract(epoch from c."end" - c."start") / 60)::integer END, s.tag_ids, s.ancestor_tag_ids FROM calendar_events c JOIN calendar_event_tag_sets s ON s.calendar_event_id = c.id WHERE c."start" < p_end AND c."end" >= p_start; END $$`;

const PREVIOUS_WINDOW_EVENTS_FUNCTION = `CREATE OR REPLACE FUNCTION "window_events"(p_start timestamptz, p_end timestamptz) RETURNS TABLE (calendar_event_id uuid, "name" text, note text, timezone text, "start" timestamptz, "end" timestamptz, "day" date, end_local_day date, "hour" smallint, duration_minutes integer, tag_ids uuid[], ancestor_tag_ids uuid[]) LANGUAGE plpgsql STABLE PARALLEL SAFE ROWS 1500 AS $$ #variable_conflict use_column BEGIN RETURN QUERY SELECT c.id, c."name", c.note, c.timezone, c."start", c."end", c.start_local_day, c.end_local_day, c.start_local_hour, floor(extract(epoch from c."end" - c."start") / 60)::integer, s.tag_ids, s.ancestor_tag_ids FROM calendar_events c JOIN calendar_event_tag_sets s ON s.calendar_event_id = c.id WHERE c."start" < p_end AND c."end" >= p_start; END $$`;
