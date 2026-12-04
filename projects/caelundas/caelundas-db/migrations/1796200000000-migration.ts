import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Gives every facet one shape: a `rank` on dimensions, groups, measures and metrics, as on tags. Adds the source index a `@Graph` edge generates to
 * `dimension_edges`, and points each edge from the coarser dimension to the finer, so a parent
 * is the one it rolls up from, as in `tag_edges`.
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
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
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
