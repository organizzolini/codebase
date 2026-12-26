import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Adds the root attributes and each attribute's value type and default value, moving stored attributes under their roots without drawing. Writes no link.
 */
export class Migration1798219404736 implements MigrationInterface {
  name = "Migration1798219404736";

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "meanderaw"."attributes" DROP CONSTRAINT "attributes_value_type"`,
    );
    // Before the roots go: deleting a parent deletes its children.
    await queryRunner.query(`UPDATE "meanderaw"."attributes" AS moved
      SET parent_id = NULL, rank = place.rank, section = place.section
      FROM (
        SELECT child.id,
          row_number() OVER (ORDER BY root.rank, child.rank, child.slug) AS rank,
          CASE
            WHEN root.slug = 'size' THEN 'Size'
            WHEN root.slug = 'letters' THEN child.section
            WHEN child.slug = 'pattern' THEN 'Patterns'
            WHEN child.slug = 'comparison' THEN 'Comparisons'
            WHEN child.slug = 'trait' THEN 'Traits'
            ELSE 'Measures'
          END AS section
        FROM "meanderaw"."attributes" AS child
        INNER JOIN "meanderaw"."attributes" AS root ON root.id = child.parent_id
        WHERE child.value_type IS NOT NULL
      ) AS place
      WHERE moved.id = place.id`);
    await queryRunner.query(`DELETE FROM "meanderaw"."attributes"
      WHERE parent_id IS NULL AND slug IN (
        'size', 'drawn-lines', 'corners-and-turns', 'junctions-and-ends', 'pieces', 'repeating', 'patterns', 'letters'
      )`);
    await queryRunner.query(
      `ALTER TABLE "meanderaw"."attributes" DROP COLUMN "default_value", DROP COLUMN "value_type"`,
    );
    await queryRunner.query(
      `ALTER TABLE meanderaw_analytical.attributes DROP COLUMN default_value`,
    );
    await queryRunner.query(
      `ALTER TABLE meanderaw_analytical.attributes DROP COLUMN value_type`,
    );
  }

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "meanderaw"."attributes" ADD COLUMN "default_value" double precision, ADD COLUMN "value_type" text`,
    );
    await queryRunner.query(
      `ALTER TABLE meanderaw_analytical.attributes ADD COLUMN default_value double precision`,
    );
    await queryRunner.query(
      `ALTER TABLE meanderaw_analytical.attributes ADD COLUMN value_type text`,
    );
    // A database holding no attribute gets none: the first draw writes them all.
    await queryRunner.query(`INSERT INTO "meanderaw"."attributes"
      (slug, "name", note, rank, is_filterable, is_selectable)
      SELECT root.slug, root."name", root.note, root.rank, FALSE AS is_filterable, FALSE AS is_selectable
      FROM (VALUES
        ('size', 'Size', 'How many rows and columns a meander''s drawing has.', 1),
        ('drawn-lines', 'Lines', 'How much ink a meander draws, which way its edges run and how long they run straight.', 2),
        ('corners-and-turns', 'Corners and turns', 'Where a meander''s lines turn, and how often.', 3),
        ('junctions-and-ends', 'Junctions and ends', 'Where a meander''s lines fork, cross or stop.', 4),
        ('pieces', 'Pieces', 'The separate pieces, loops and rectangles a meander''s drawing holds.', 5),
        ('repeating', 'Repeating', 'How a meander''s drawing meets its borders and carries on into the next tile.', 6),
        ('patterns', 'Patterns', 'The named patterns, comparisons and traits a meander shows.', 7),
        ('letters', 'Letters', 'How many times each letter of several scripts is drawn in a meander.', 8)
      ) AS root (slug, "name", note, rank)
      WHERE EXISTS (SELECT FROM "meanderaw"."attributes")`);
    await queryRunner.query(`UPDATE "meanderaw"."attributes" AS moved
      SET parent_id = root.id,
        rank = array_position(listed.slugs, moved.slug::text),
        section = NULL,
        value_type = CASE WHEN root.slug = 'patterns' THEN 'category' ELSE 'number' END,
        default_value = CASE WHEN moved.slug = 'rows' THEN 4 END
      FROM (VALUES
        ('size', ARRAY['rows', 'columns', 'unit-columns']),
        ('drawn-lines', ARRAY[
          'ink-point-count', 'dot-count', 'density', 'edge-count',
          'north-edge-count', 'east-edge-count', 'south-edge-count', 'west-edge-count',
          'double-horizontal-edge-count', 'double-vertical-edge-count',
          'longest-horizontal-run-length', 'longest-vertical-run-length'
        ]),
        ('corners-and-turns', ARRAY[
          'corner-count', 'north-east-corner-count', 'south-east-corner-count',
          'south-west-corner-count', 'north-west-corner-count', 'inflection-count',
          'total-turn-count', 'max-monotonic-turn-length', 'tightest-turn-count'
        ]),
        ('junctions-and-ends', ARRAY[
          'fork-count', 'north-fork-count', 'east-fork-count', 'south-fork-count',
          'west-fork-count', 'cross-count', 'free-end-count'
        ]),
        ('pieces', ARRAY[
          'betti-number-0-count', 'betti-number-1-count', 'embedded-u-count',
          'horizontal-rectangle-count', 'vertical-rectangle-count'
        ]),
        ('repeating', ARRAY[
          'top-border-touch-count', 'bottom-border-touch-count', 'tile-crossing-count',
          'tile-crossing-component-delta-count', 'tile-crossing-cycle-count'
        ]),
        ('patterns', ARRAY['pattern', 'comparison', 'trait'])
      ) AS listed (root, slugs)
      INNER JOIN "meanderaw"."attributes" AS root ON root.slug = listed.root
      WHERE moved.slug = ANY (listed.slugs)`);
    // Every other attribute counts a letter, filed under its script; their order stays.
    await queryRunner.query(`UPDATE "meanderaw"."attributes" AS moved
      SET parent_id = root.id, rank = letter.rank, value_type = 'number'
      FROM (
        SELECT id, row_number() OVER (ORDER BY rank, slug) AS rank
        FROM "meanderaw"."attributes"
        WHERE parent_id IS NULL
          AND section IN ('Arabic', 'Greek', 'Hangul', 'Hanzi', 'Hebrew', 'Katakana', 'Latin')
      ) AS letter, "meanderaw"."attributes" AS root
      WHERE root.slug = 'letters' AND moved.id = letter.id`);
    await queryRunner.query(
      `ALTER TABLE "meanderaw"."attributes" ADD CONSTRAINT "attributes_value_type" CHECK ("value_type" IS NULL OR ("value_type" IN ('category', 'number') AND "parent_id" IS NOT NULL)) NOT VALID`,
    );
    await queryRunner.query(
      `ALTER TABLE "meanderaw"."attributes" VALIDATE CONSTRAINT "attributes_value_type"`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "meanderaw"."attributes"."default_value" IS 'The number a required filter on it starts at'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "meanderaw"."attributes"."value_type" IS 'The kind of values an attribute holds: category or number'`,
    );
  }
}
