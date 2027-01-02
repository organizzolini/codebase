import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Turns the four natural keys that were unique indexes into unique constraints over the same indexes, and comments each table. No row changes.
 */
export class Migration1799400000000 implements MigrationInterface {
  name = "Migration1799400000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // No reader queues behind the advisory lock, and a full ingest takes minutes.
    await queryRunner.query(`SET LOCAL lock_timeout = '10min'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '15min'`);
    // Holds off the analytical ingest, which reads attributes.
    await queryRunner.query(
      `SELECT pg_advisory_xact_lock(hashtext('caelundas_analytical'))`,
    );
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    // Earlier migrations in this transaction may leave attribute checks pending.
    await queryRunner.query(`SET CONSTRAINTS ALL IMMEDIATE`);
    await queryRunner.query(`SET CONSTRAINTS ALL DEFERRED`);
    // A comment blocks neither readers nor writers.
    await queryRunner.query(
      `COMMENT ON TABLE "calendar_events" IS 'An astronomical event detected for one observer location'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "calendar_event_attributes" IS 'An attribute that a calendar event carries'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "constellation_boundaries" IS 'A segment of the border between two constellations'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "constellation_edges" IS 'A line between two stars in the figure of a constellation'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "constellations" IS 'One of the 88 IAU constellations'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "stars" IS 'A star of the HYG catalog'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "measures" IS 'A seeded measure of a group of events, such as a count'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "metrics" IS 'A seeded number shown for a group of events'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "metric_expressions" IS 'A node of the expression tree that computes a metric'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "attributes" IS 'A field that describes calendar events, or one of its values'`,
    );
    // Adopts each index as it is. Attributes go last, so its readers wait least.
    await queryRunner.query(
      `ALTER TABLE "measures" ADD CONSTRAINT "measures_natural_key" UNIQUE USING INDEX "measures_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "metrics" ADD CONSTRAINT "metrics_natural_key" UNIQUE USING INDEX "metrics_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "metric_expressions"
  ADD CONSTRAINT "metric_expressions_natural_key" UNIQUE USING INDEX "metric_expressions_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attributes" ADD CONSTRAINT "attributes_natural_key" UNIQUE USING INDEX "attributes_natural_key"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // No reader queues behind the advisory lock, and a full ingest takes minutes.
    await queryRunner.query(`SET LOCAL lock_timeout = '10min'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '15min'`);
    // Holds off the analytical ingest, which reads attributes.
    await queryRunner.query(
      `SELECT pg_advisory_xact_lock(hashtext('caelundas_analytical'))`,
    );
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    // Earlier migrations in this transaction may leave attribute checks pending.
    await queryRunner.query(`SET CONSTRAINTS ALL IMMEDIATE`);
    await queryRunner.query(`SET CONSTRAINTS ALL DEFERRED`);
    await queryRunner.query(`COMMENT ON TABLE "calendar_events" IS NULL`);
    await queryRunner.query(
      `COMMENT ON TABLE "calendar_event_attributes" IS NULL`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "constellation_boundaries" IS NULL`,
    );
    await queryRunner.query(`COMMENT ON TABLE "constellation_edges" IS NULL`);
    await queryRunner.query(`COMMENT ON TABLE "constellations" IS NULL`);
    await queryRunner.query(`COMMENT ON TABLE "stars" IS NULL`);
    await queryRunner.query(`COMMENT ON TABLE "measures" IS NULL`);
    await queryRunner.query(`COMMENT ON TABLE "metrics" IS NULL`);
    await queryRunner.query(`COMMENT ON TABLE "metric_expressions" IS NULL`);
    await queryRunner.query(`COMMENT ON TABLE "attributes" IS NULL`);
    // Dropping a constraint drops its index, so each is built again.
    await queryRunner.query(
      `ALTER TABLE "measures" DROP CONSTRAINT "measures_natural_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "measures_natural_key" ON "measures" ("slug")`,
    );
    await queryRunner.query(
      `ALTER TABLE "metrics" DROP CONSTRAINT "metrics_natural_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "metrics_natural_key" ON "metrics" ("slug")`,
    );
    await queryRunner.query(
      `ALTER TABLE "metric_expressions" DROP CONSTRAINT "metric_expressions_natural_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "metric_expressions_natural_key" ON "metric_expressions" ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "attributes" DROP CONSTRAINT "attributes_natural_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "attributes_natural_key" ON "attributes" ("key")`,
    );
  }
}
