import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Gives every facet one shape: a `rank` on dimensions, groups, measures and metrics, as on tags. Adds the source index a `@Graph` edge generates to
 * `dimension_edges`, points each edge from the coarser dimension to the finer, gives measures the SQL that computes them, and names the day a filter pins `date`, not `period`.
 */
export class Migration1796200000000 implements MigrationInterface {
  name = "Migration1796200000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "dimensions" ADD "rank" smallint NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "groups" ADD "rank" smallint NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "measures" ADD "rank" smallint NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "metrics" ADD "rank" smallint NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `CREATE INDEX "dimension_edges_source_node" ON "dimension_edges"  ("source_node") `,
    );
    await queryRunner.query(
      `UPDATE "dimension_edges" SET "source_node" = "target_node", "target_node" = "source_node"`,
    );
    await queryRunner.query(`ALTER TABLE "measures" ADD "aggregate" text`);
    await queryRunner.query(`ALTER TABLE "measures" ADD "expression" text`);
    await queryRunner.query(`ALTER TABLE "measures" ADD "predicate" text`);
    await queryRunner.query(
      `ALTER TABLE "measures" ADD CONSTRAINT "measures_aggregate" CHECK ("aggregate" in ('max', 'min', 'sum'))`,
    );
    await queryRunner.query(
      `UPDATE "measures" AS m SET "aggregate" = v.aggregate, "expression" = v.expression, "predicate" = v.predicate FROM (VALUES
('events', 'sum', '1', NULL),
('perfective-events', 'sum', '1', 'e."start" = e."end"'),
('progressive-events', 'sum', '1', 'e."start" < e."end"'),
('duration', 'sum', 'floor(extract(epoch from e."end" - e."start") / 60)', NULL),
('first-start', 'min', 'extract(epoch from e."start") * 1000', NULL),
('last-start', 'max', 'extract(epoch from e."start") * 1000', NULL)
) AS v (slug, aggregate, expression, predicate) WHERE m.slug = v.slug`,
    );
    await queryRunner.query(`ALTER TABLE "filters" ADD "date" date`);
    await queryRunner.query(`UPDATE "filters" SET "date" = "period"`);
    await queryRunner.query(`DROP INDEX "filters_key"`);
    await queryRunner.query(`ALTER TABLE "filters" DROP COLUMN "period"`);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "filters_key" ON "filters"  ("group_id", "date", "tag_id", "event_name", "slug") NULLS NOT DISTINCT `,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(`ALTER TABLE "filters" ADD "period" date`);
    await queryRunner.query(`UPDATE "filters" SET "period" = "date"`);
    await queryRunner.query(`DROP INDEX "filters_key"`);
    await queryRunner.query(`ALTER TABLE "filters" DROP COLUMN "date"`);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "filters_key" ON "filters"  ("group_id", "period", "tag_id", "event_name", "slug") NULLS NOT DISTINCT `,
    );
    await queryRunner.query(
      `ALTER TABLE "measures" DROP CONSTRAINT "measures_aggregate"`,
    );
    await queryRunner.query(`ALTER TABLE "measures" DROP COLUMN "predicate"`);
    await queryRunner.query(`ALTER TABLE "measures" DROP COLUMN "expression"`);
    await queryRunner.query(`ALTER TABLE "measures" DROP COLUMN "aggregate"`);
    await queryRunner.query(
      `UPDATE "dimension_edges" SET "source_node" = "target_node", "target_node" = "source_node"`,
    );
    await queryRunner.query(`DROP INDEX "dimension_edges_source_node"`);
    await queryRunner.query(`ALTER TABLE "dimensions" DROP COLUMN "rank"`);
    await queryRunner.query(`ALTER TABLE "groups" DROP COLUMN "rank"`);
    await queryRunner.query(`ALTER TABLE "measures" DROP COLUMN "rank"`);
    await queryRunner.query(`ALTER TABLE "metrics" DROP COLUMN "rank"`);
  }
}
