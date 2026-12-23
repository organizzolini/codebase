import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Opens the edges of stored spans that reach an ephemeris limit, once each: `-infinity` or `infinity`, with no local hour and no part in the measures that need a date.
 */
export class Migration1798100000000 implements MigrationInterface {
  name = "Migration1798100000000";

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
    await queryRunner.query(
      `UPDATE measures SET predicate = 'isfinite(e."start") and isfinite(e."end")' WHERE slug = 'duration'`,
    );
    await queryRunner.query(
      `UPDATE measures SET predicate = 'e."start" < e."end" and isfinite(e."start") and isfinite(e."end")' WHERE slug = 'progressive-events'`,
    );
    await queryRunner.query(
      `UPDATE measures SET predicate = 'isfinite(e."start")' WHERE slug IN ('first-start', 'last-start')`,
    );
    await queryRunner.query(
      `CREATE OR REPLACE FUNCTION "window_events"(p_start timestamptz, p_end timestamptz) RETURNS TABLE (calendar_event_id uuid, "name" text, note text, timezone text, "start" timestamptz, "end" timestamptz, "day" date, end_local_day date, "hour" smallint, duration_minutes integer, tag_ids uuid[], ancestor_tag_ids uuid[]) LANGUAGE plpgsql STABLE PARALLEL SAFE ROWS 1500 AS $$
#variable_conflict use_column
BEGIN
RETURN QUERY SELECT c.id, c."name", c.note, c.timezone, c."start", c."end", c.start_local_day, c.end_local_day, c.start_local_hour,
CASE WHEN isfinite(c."start") AND isfinite(c."end")
THEN floor(extract(epoch from c."end" - c."start") / 60)::integer END,
s.tag_ids, s.ancestor_tag_ids
FROM calendar_events c
JOIN calendar_event_tag_sets s ON s.calendar_event_id = c.id
WHERE c."start" < p_end AND c."end" >= p_start;
END $$`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `UPDATE measures SET predicate = NULL WHERE slug IN ('duration', 'first-start', 'last-start')`,
    );
    await queryRunner.query(
      `UPDATE measures SET predicate = 'e."start" < e."end"' WHERE slug = 'progressive-events'`,
    );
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
    await queryRunner.query(
      `CREATE OR REPLACE FUNCTION "window_events"(p_start timestamptz, p_end timestamptz) RETURNS TABLE (calendar_event_id uuid, "name" text, note text, timezone text, "start" timestamptz, "end" timestamptz, "day" date, end_local_day date, "hour" smallint, duration_minutes integer, tag_ids uuid[], ancestor_tag_ids uuid[]) LANGUAGE plpgsql STABLE PARALLEL SAFE ROWS 1500 AS $$
#variable_conflict use_column
BEGIN
RETURN QUERY SELECT c.id, c."name", c.note, c.timezone, c."start", c."end", c.start_local_day, c.end_local_day, c.start_local_hour,
floor(extract(epoch from c."end" - c."start") / 60)::integer,
s.tag_ids, s.ancestor_tag_ids
FROM calendar_events c
JOIN calendar_event_tag_sets s ON s.calendar_event_id = c.id
WHERE c."start" < p_end AND c."end" >= p_start;
END $$`,
    );
  }
}
