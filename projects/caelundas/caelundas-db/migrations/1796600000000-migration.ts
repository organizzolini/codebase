import type { MigrationInterface, QueryRunner } from "typeorm";

/** Fails the migration when a tag is unreachable or two share a key. */
function keyCheck(): string {
  return `DO $$ DECLARE unreachable integer; sharing integer; BEGIN SELECT count(*) INTO unreachable FROM "tags" WHERE "key" = ''; IF unreachable > 0 THEN RAISE EXCEPTION 'Cannot key tags: % tags are not reachable from a root through tag_edges. Fix the edges, then run the migration again.', unreachable; END IF; SELECT count(*) INTO sharing FROM (SELECT 1 FROM "tags" GROUP BY "key" HAVING count(*) > 1) AS duplicates; IF sharing > 0 THEN RAISE EXCEPTION 'Cannot key tags: % keys are shared by two or more tags (a slug repeats among siblings). Fix the slugs, then run the migration again.', sharing; END IF; END $$`;
}

/**
 * Keys each tag by `key`, its slugs joined by `/` along its shortest path, and makes `tags_natural_key` unique on it, so a merge matches tags. Deletes nothing; the new index is built before the old one is dropped.
 */
export class Migration1796600000000 implements MigrationInterface {
  name = "Migration1796600000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "tags" ADD "key" text NOT NULL DEFAULT ''`,
    );
    await queryRunner.query(`SET CONSTRAINTS "tags_root_guard" IMMEDIATE`);
    await queryRunner.query(
      `WITH RECURSIVE "walk" ("id", "key", "depth") AS (SELECT t."id", t."slug", 1 FROM "tags" AS t WHERE NOT EXISTS (SELECT 1 FROM "tag_edges" AS e WHERE e."target_node" = t."id") UNION ALL SELECT c."id", w."key" || '/' || c."slug", w."depth" + 1 FROM "walk" AS w INNER JOIN "tag_edges" AS e ON w."id" = e."source_node" INNER JOIN "tags" AS c ON e."target_node" = c."id") UPDATE "tags" SET "key" = "shortest"."key" FROM (SELECT DISTINCT ON ("id") "id", "key" FROM "walk" ORDER BY "id", "depth", "key" COLLATE "C") AS "shortest" WHERE "tags"."id" = "shortest"."id"`,
    );
    await queryRunner.query(keyCheck());
    await queryRunner.query(
      `ALTER TABLE "tags" ALTER COLUMN "key" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER INDEX "tags_natural_key" RENAME TO "tags_id_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "tags_natural_key" ON "tags"  ("key")`,
    );
    await queryRunner.query(`DROP INDEX "tags_id_key"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "tags_id_key" ON "tags"  ("id")`,
    );
    await queryRunner.query(`DROP INDEX "tags_natural_key"`);
    await queryRunner.query(
      `ALTER INDEX "tags_id_key" RENAME TO "tags_natural_key"`,
    );
    await queryRunner.query(`ALTER TABLE "tags" DROP COLUMN "key"`);
  }
}
