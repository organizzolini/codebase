import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Merges per-cycle synodic stages beneath `planetary_synodic`, moves sign dimensions beneath `sign_zodiac`, drops stale filters, refreshes the tag views, and rewrites `/` tag keys to `_`. `down` restores `/` keys only; the merges and moves are one-way.
 */
export class Migration1797400000000 implements MigrationInterface {
  name = "Migration1797400000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `DELETE FROM "filters" WHERE "tag_id" IN (SELECT t."id" FROM "tags" AS t WHERE t."key" ~ '^planetary/synodic/(mercurian|venusian|martian)/.+' OR t."key" IN (SELECT regexp_replace(s."key", '^planetary/synodic/(mercurian|venusian|martian)/', 'planetary/synodic/') FROM "tags" AS s WHERE s."key" ~ '^planetary/synodic/(mercurian|venusian|martian)/.+'))`,
    );
    await queryRunner.query(
      `INSERT INTO "calendar_event_tags" ("calendar_event_id", "tag_id") SELECT et."calendar_event_id", m."id" FROM "calendar_event_tags" AS et INNER JOIN "tags" AS t ON et."tag_id" = t."id" INNER JOIN "tags" AS m ON m."key" = substring(t."key" FROM '^planetary/synodic/(?:mercurian|venusian|martian)') WHERE t."key" ~ '^planetary/synodic/(mercurian|venusian|martian)/.+' ON CONFLICT DO NOTHING`,
    );
    await queryRunner.query(
      `UPDATE "tags" SET "is_filterable" = true, "is_sortable" = false WHERE "key" IN ('planetary/synodic/mercurian', 'planetary/synodic/venusian', 'planetary/synodic/martian')`,
    );
    await queryRunner.query(
      `WITH "scoped" AS (SELECT t."id", t."key", regexp_replace(t."key", '^planetary/synodic/(mercurian|venusian|martian)/', 'planetary/synodic/') AS "target_key" FROM "tags" AS t WHERE t."key" ~ '^planetary/synodic/(mercurian|venusian|martian)/.+'), "candidates" AS (SELECT "id", "key", "target_key" FROM "scoped" UNION ALL SELECT t."id", t."key", t."key" AS "target_key" FROM "tags" AS t WHERE t."key" IN (SELECT s."target_key" FROM "scoped" AS s)), "survivors" AS (SELECT DISTINCT ON ("target_key") "target_key", "id" AS "survivor_id" FROM "candidates" ORDER BY "target_key" ASC, ("key" = "target_key") DESC, "key" COLLATE "C" ASC, "id" ASC) INSERT INTO "calendar_event_tags" ("calendar_event_id", "tag_id") SELECT et."calendar_event_id", s."survivor_id" FROM "calendar_event_tags" AS et INNER JOIN "candidates" AS c ON et."tag_id" = c."id" INNER JOIN "survivors" AS s ON c."target_key" = s."target_key" WHERE c."id" <> s."survivor_id" ON CONFLICT DO NOTHING`,
    );
    await queryRunner.query(
      `WITH "scoped" AS (SELECT t."id", t."key", regexp_replace(t."key", '^planetary/synodic/(mercurian|venusian|martian)/', 'planetary/synodic/') AS "target_key" FROM "tags" AS t WHERE t."key" ~ '^planetary/synodic/(mercurian|venusian|martian)/.+'), "candidates" AS (SELECT "id", "key", "target_key" FROM "scoped" UNION ALL SELECT t."id", t."key", t."key" AS "target_key" FROM "tags" AS t WHERE t."key" IN (SELECT s."target_key" FROM "scoped" AS s)), "survivors" AS (SELECT DISTINCT ON ("target_key") "target_key", "id" AS "survivor_id" FROM "candidates" ORDER BY "target_key" ASC, ("key" = "target_key") DESC, "key" COLLATE "C" ASC, "id" ASC) DELETE FROM "calendar_event_tags" AS et USING "candidates" AS c, "survivors" AS s WHERE et."tag_id" = c."id" AND c."target_key" = s."target_key" AND c."id" <> s."survivor_id"`,
    );
    await queryRunner.query(
      `WITH "scoped" AS (SELECT t."id", t."key", regexp_replace(t."key", '^planetary/synodic/(mercurian|venusian|martian)/', 'planetary/synodic/') AS "target_key" FROM "tags" AS t WHERE t."key" ~ '^planetary/synodic/(mercurian|venusian|martian)/.+'), "candidates" AS (SELECT "id", "key", "target_key" FROM "scoped" UNION ALL SELECT t."id", t."key", t."key" AS "target_key" FROM "tags" AS t WHERE t."key" IN (SELECT s."target_key" FROM "scoped" AS s)), "survivors" AS (SELECT DISTINCT ON ("target_key") "target_key", "id" AS "survivor_id" FROM "candidates" ORDER BY "target_key" ASC, ("key" = "target_key") DESC, "key" COLLATE "C" ASC, "id" ASC) DELETE FROM "tags" AS t USING "candidates" AS c, "survivors" AS s WHERE t."id" = c."id" AND c."target_key" = s."target_key" AND c."id" <> s."survivor_id"`,
    );
    await queryRunner.query(
      `UPDATE "tags" SET "key" = regexp_replace("key", '^planetary/synodic/(mercurian|venusian|martian)/', 'planetary/synodic/') WHERE "key" ~ '^planetary/synodic/(mercurian|venusian|martian)/.+'`,
    );
    await queryRunner.query(
      `UPDATE "tags" SET "rank" = CASE "key" WHEN 'planetary/synodic/conjunction' THEN 4 WHEN 'planetary/synodic/rise-and-set' THEN 5 WHEN 'planetary/synodic/visibility' THEN 6 WHEN 'planetary/synodic/widening' THEN 7 WHEN 'planetary/synodic/elongation' THEN 8 WHEN 'planetary/synodic/brightest' THEN 9 WHEN 'planetary/synodic/opposition' THEN 10 WHEN 'planetary/synodic/closing' THEN 11 END WHERE "key" IN ('planetary/synodic/conjunction', 'planetary/synodic/rise-and-set', 'planetary/synodic/visibility', 'planetary/synodic/widening', 'planetary/synodic/elongation', 'planetary/synodic/brightest', 'planetary/synodic/opposition', 'planetary/synodic/closing')`,
    );
    await queryRunner.query(
      `DELETE FROM "tag_edges" AS e USING "tags" AS p, "tags" AS c WHERE e."source_node" = p."id" AND e."target_node" = c."id" AND (p."key" IN ('planetary/synodic/mercurian', 'planetary/synodic/venusian', 'planetary/synodic/martian') OR (c."key" ~ '^planetary/synodic/[^/]+$' AND c."key" NOT IN ('planetary/synodic/mercurian', 'planetary/synodic/venusian', 'planetary/synodic/martian') AND p."key" <> 'planetary/synodic'))`,
    );
    await queryRunner.query(
      `INSERT INTO "tag_edges" ("source_node", "target_node") SELECT p."id" AS "source_node", c."id" AS "target_node" FROM "tags" AS c INNER JOIN "tags" AS p ON regexp_replace(c."key", '/[^/]+$', '') = p."key" WHERE c."key" ~ '^planetary/synodic/.+' AND c."key" NOT IN ('planetary/synodic/mercurian', 'planetary/synodic/venusian', 'planetary/synodic/martian') ON CONFLICT DO NOTHING`,
    );
    await queryRunner.query(
      `UPDATE "tags" SET "key" = regexp_replace("key", '^sign/(element|modality|polarity)(/|$)', 'sign/zodiac/\\1\\2') WHERE "key" ~ '^sign/(element|modality|polarity)(/|$)' AND EXISTS (SELECT 1 FROM "tags" AS z WHERE z."key" = 'sign/zodiac')`,
    );
    await queryRunner.query(
      `DELETE FROM "tag_edges" AS e USING "tags" AS p, "tags" AS c WHERE e."source_node" = p."id" AND e."target_node" = c."id" AND p."key" = 'sign' AND c."key" IN ('sign/zodiac/element', 'sign/zodiac/modality', 'sign/zodiac/polarity')`,
    );
    await queryRunner.query(
      `INSERT INTO "tag_edges" ("source_node", "target_node") SELECT p."id" AS "source_node", c."id" AS "target_node" FROM "tags" AS c INNER JOIN "tags" AS p ON p."key" = 'sign/zodiac' WHERE c."key" IN ('sign/zodiac/element', 'sign/zodiac/modality', 'sign/zodiac/polarity') ON CONFLICT DO NOTHING`,
    );
    await queryRunner.query(
      `UPDATE "tags" SET "rank" = CASE "key" WHEN 'sign/dignity' THEN 3 WHEN 'sign/zodiac/element' THEN 13 WHEN 'sign/zodiac/modality' THEN 14 WHEN 'sign/zodiac/polarity' THEN 15 END WHERE "key" IN ('sign/dignity', 'sign/zodiac/element', 'sign/zodiac/modality', 'sign/zodiac/polarity')`,
    );
    await queryRunner.query(`REFRESH MATERIALIZED VIEW "tag_trees"`);
    await queryRunner.query(
      `REFRESH MATERIALIZED VIEW "calendar_event_tag_sets"`,
    );
    await queryRunner.query(
      `UPDATE "tags" SET "key" = replace("key", '/', '_')`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `UPDATE "tags" SET "key" = replace("key", '_', '/')`,
    );
  }
}
