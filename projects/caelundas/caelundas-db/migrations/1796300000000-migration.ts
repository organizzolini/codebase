import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Removes the quarter from the calendar: its dimension, its group and the facts rolled up by it, so a year sits directly over its months, and the quarter duration tag, whose events become months.
 */
export class Migration1796300000000 implements MigrationInterface {
  name = "Migration1796300000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `INSERT INTO "calendar_event_tags" ("calendar_event_id", "tag_id") SELECT et."calendar_event_id", months."id" FROM "calendar_event_tags" AS et INNER JOIN "tags" AS quarters ON et."tag_id" = quarters."id" INNER JOIN "tag_edges" AS quarter_edges ON quarters."id" = quarter_edges."target_node" INNER JOIN "tags" AS progressive ON quarter_edges."source_node" = progressive."id" INNER JOIN "tag_edges" AS month_edges ON progressive."id" = month_edges."source_node" INNER JOIN "tags" AS months ON month_edges."target_node" = months."id" WHERE quarters."name" = 'Quarters' AND progressive."name" = 'Progressive' AND months."name" = 'Months' ON CONFLICT DO NOTHING`,
    );
    await queryRunner.query(
      `DELETE FROM "tags" AS quarters USING "tag_edges" AS quarter_edges, "tags" AS progressive WHERE quarters."name" = 'Quarters' AND quarters."id" = quarter_edges."target_node" AND quarter_edges."source_node" = progressive."id" AND progressive."name" = 'Progressive'`,
    );
    await queryRunner.query(
      `DELETE FROM "filters" WHERE "group_id" IN (SELECT "id" FROM "groups" WHERE "slug" = 'quarter')`,
    );
    await queryRunner.query(`DELETE FROM "groups" WHERE "slug" = 'quarter'`);
    await queryRunner.query(
      `DELETE FROM "dimensions" WHERE "slug" = 'quarter'`,
    );
    await queryRunner.query(
      `INSERT INTO "dimension_edges" ("source_node", "target_node") VALUES ('01a215c3-1000-7000-8000-000000000006', '01a215c3-1000-7000-8000-000000000004')`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `DELETE FROM "dimension_edges" WHERE "source_node" = '01a215c3-1000-7000-8000-000000000006' AND "target_node" = '01a215c3-1000-7000-8000-000000000004'`,
    );
    await queryRunner.query(
      `INSERT INTO "dimensions" ("id", "slug", "name", "icon", "note", "rank") VALUES ('01a215c3-1000-7000-8000-000000000005', 'quarter', 'Quarter', 'calendar-fold', 'One quarter of local days.', 0)`,
    );
    await queryRunner.query(
      `INSERT INTO "groups" ("id", "slug", "name", "icon", "note", "rank") VALUES ('01a215c3-1002-7000-8000-000000000005', 'quarter', 'Quarter', 'calendar-fold', 'One quarter.', 0)`,
    );
    await queryRunner.query(
      `INSERT INTO "group_dimensions" ("group_id", "dimension_id") VALUES ('01a215c3-1002-7000-8000-000000000005', '01a215c3-1000-7000-8000-000000000005')`,
    );
    await queryRunner.query(
      `INSERT INTO "dimension_edges" ("source_node", "target_node") VALUES ('01a215c3-1000-7000-8000-000000000006', '01a215c3-1000-7000-8000-000000000005'), ('01a215c3-1000-7000-8000-000000000005', '01a215c3-1000-7000-8000-000000000004')`,
    );
  }
}
