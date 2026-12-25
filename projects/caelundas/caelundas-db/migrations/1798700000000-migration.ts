import { DataSource } from "typeorm";

import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Renames the tag tables, their analytical copies and the ingest job to attributes, leaving the old names as views.
 */
export class Migration1798700000000 implements MigrationInterface {
  name = "Migration1798700000000";

  /**
   * Gives the ingest job the `tables` to copy, through pg_cron's database. A run before the commit waits for the lock.
   */
  private async scheduleIngest(
    queryRunner: QueryRunner,
    tables: string,
  ): Promise<void> {
    const { options } = queryRunner.dataSource;
    if (options.type !== "postgres") {
      throw new Error("The analytical ingest needs a Postgres data source");
    }
    const [{ database }] = (await queryRunner.query(
      "SELECT current_database() AS database",
    )) as [{ database: string }];
    // The name is pinned by cron.database_name in analytical.conf.
    const cron = new DataSource({
      ...options,
      database: "cron",
      entities: [],
      migrations: [],
      schema: "public",
      subscribers: [],
    });
    await cron.initialize();
    try {
      // The same job name replaces the command, and keeps a paused job paused.
      await cron.query(
        `SELECT cron.schedule_in_database('ingest_analytical_data/' || $1::text || '/caelundas', '* * * * *', $2::text, $1::text)`,
        [
          database,
          `SET TRANSACTION ISOLATION LEVEL REPEATABLE READ; CALL caelundas_analytical.ingest_analytical_data('caelundas', ARRAY[${tables}], only_if_changed => true)`,
        ],
      );
    } finally {
      await cron.destroy();
    }
  }

  public async up(queryRunner: QueryRunner): Promise<void> {
    // No reader queues behind the advisory lock, and a full ingest takes minutes.
    await queryRunner.query(`SET LOCAL lock_timeout = '10min'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '15min'`);
    // Holds off the analytical ingest.
    await queryRunner.query(
      `SELECT pg_advisory_xact_lock(hashtext('caelundas_analytical'))`,
    );
    // Outlasts a 30 second analytical read.
    await queryRunner.query(`SET LOCAL lock_timeout = '45s'`);
    // Earlier migrations in this transaction may leave attribute checks pending.
    await queryRunner.query(`SET CONSTRAINTS ALL IMMEDIATE`);
    await queryRunner.query(`SET CONSTRAINTS ALL DEFERRED`);
    // The copies first, so no tag reader waits while an analytical read ends.
    await queryRunner.query(
      `-- The old name stays readable as a view until #3992 drops it.
-- squawk-ignore renaming-table
ALTER TABLE "caelundas_analytical"."tags" RENAME TO "attributes"`,
    );
    await queryRunner.query(
      `-- The old name stays readable as a view until #3992 drops it.
-- squawk-ignore renaming-table
ALTER TABLE "caelundas_analytical"."tag_edges" RENAME TO "attribute_edges"`,
    );
    await queryRunner.query(
      `-- The old name stays readable as a view until #3992 drops it.
-- squawk-ignore renaming-table
ALTER TABLE "caelundas_analytical"."tag_trees" RENAME TO "attribute_trees"`,
    );
    await queryRunner.query(
      `-- The old name stays readable as a view until #3992 drops it.
-- squawk-ignore renaming-table
ALTER TABLE "caelundas_analytical"."calendar_event_tags" RENAME TO "calendar_event_attributes"`,
    );
    await queryRunner.query(
      `-- The old name stays readable as a view until #3992 drops it.
-- squawk-ignore renaming-column
ALTER TABLE "caelundas_analytical"."calendar_event_attributes" RENAME COLUMN "tag_id" TO "attribute_id"`,
    );
    // Postgres named the index after its table.
    await queryRunner.query(
      `DO $$ DECLARE index_name name; BEGIN
  FOR index_name IN SELECT c.relname FROM pg_index AS i INNER JOIN pg_class AS c ON c.oid = i.indexrelid
    WHERE i.indrelid = 'caelundas_analytical.calendar_event_attributes'::regclass LOOP
    EXECUTE format('ALTER INDEX caelundas_analytical.%I RENAME TO %I', index_name,
      replace(index_name, 'calendar_event_tags', 'calendar_event_attributes'));
  END LOOP;
END $$`,
    );
    await queryRunner.query(
      `ALTER VIEW "caelundas_analytical"."tag_trees_source" RENAME TO "attribute_trees_source"`,
    );
    // The previous release reads the old names until #3992 drops them.
    await queryRunner.query(
      `CREATE VIEW "caelundas_analytical"."tags" AS SELECT "id", "created_at", "created_by", "updated_at", "updated_by", "icon", "is_default_group", "is_filterable", "is_groupable", "is_selectable", "is_sortable", "key", "name", "note", "rank", "slug", "section" FROM "caelundas_analytical"."attributes"`,
    );
    await queryRunner.query(
      `CREATE VIEW "caelundas_analytical"."tag_edges" AS SELECT "source_node", "target_node" FROM "caelundas_analytical"."attribute_edges"`,
    );
    await queryRunner.query(
      `CREATE VIEW "caelundas_analytical"."tag_trees" AS SELECT "ancestor_id", "descendant_id" FROM "caelundas_analytical"."attribute_trees"`,
    );
    await queryRunner.query(
      `CREATE VIEW "caelundas_analytical"."calendar_event_tags" AS SELECT "calendar_event_id", "attribute_id" AS "tag_id", "start" FROM "caelundas_analytical"."calendar_event_attributes"`,
    );
    await queryRunner.query(`-- The old name stays readable as a view until #3992 drops it.
-- squawk-ignore renaming-table
ALTER TABLE "tags" RENAME TO "attributes"`);
    await queryRunner.query(
      `-- The old name stays readable as a view until #3992 drops it.
-- squawk-ignore renaming-table
ALTER TABLE "tag_edges" RENAME TO "attribute_edges"`,
    );
    await queryRunner.query(
      `ALTER MATERIALIZED VIEW "tag_trees" RENAME TO "attribute_trees"`,
    );
    await queryRunner.query(
      `-- The old name stays readable as a view until #3992 drops it.
-- squawk-ignore renaming-table
ALTER TABLE "calendar_event_tags" RENAME TO "calendar_event_attributes"`,
    );
    await queryRunner.query(
      `-- The old name stays readable as a view until #3992 drops it.
-- squawk-ignore renaming-column
ALTER TABLE "calendar_event_attributes" RENAME COLUMN "tag_id" TO "attribute_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attributes" RENAME CONSTRAINT "PK_e7dc17249a1148a1970748eda99" TO "PK_32216e2e61830211d3a5d7fa72c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attribute_edges" RENAME CONSTRAINT "PK_tag_edges" TO "PK_7c201cc8380675fa0caaea4603d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "calendar_event_attributes"
  RENAME CONSTRAINT "PK_e9cd6a8835a055d90f7d2df0ed7" TO "PK_5352ea51b0089f7afc3121f9a7a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attribute_edges" RENAME CONSTRAINT "FK_57008c88a60a908ca4b8bbf5807" TO "FK_8387c99283a014e096643ce21b4"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attribute_edges" RENAME CONSTRAINT "FK_4ebc4574b20762da23f596a8303" TO "FK_1e8a430410b7b336a3801c9a404"`,
    );
    await queryRunner.query(
      `ALTER TABLE "calendar_event_attributes"
  RENAME CONSTRAINT "FK_146237171c57f84a0ff62036294" TO "FK_d9fc7e78d445a81af0bab13e97a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "calendar_event_attributes"
  RENAME CONSTRAINT "FK_6f0520ed07726fe729a882a6928" TO "FK_ffe08d2193b11653d19fb53b076"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attributes" RENAME CONSTRAINT "tags_id_not_null" TO "attributes_id_not_null"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attributes" RENAME CONSTRAINT "tags_created_at_not_null" TO "attributes_created_at_not_null"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attributes" RENAME CONSTRAINT "tags_updated_at_not_null" TO "attributes_updated_at_not_null"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attributes" RENAME CONSTRAINT "tags_is_default_group_not_null" TO "attributes_is_default_group_not_null"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attributes" RENAME CONSTRAINT "tags_is_filterable_not_null" TO "attributes_is_filterable_not_null"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attributes" RENAME CONSTRAINT "tags_is_groupable_not_null" TO "attributes_is_groupable_not_null"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attributes" RENAME CONSTRAINT "tags_is_selectable_not_null" TO "attributes_is_selectable_not_null"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attributes" RENAME CONSTRAINT "tags_is_sortable_not_null" TO "attributes_is_sortable_not_null"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attributes" RENAME CONSTRAINT "tags_key_not_null" TO "attributes_key_not_null"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attributes" RENAME CONSTRAINT "tags_name_not_null" TO "attributes_name_not_null"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attributes" RENAME CONSTRAINT "tags_rank_not_null" TO "attributes_rank_not_null"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attributes" RENAME CONSTRAINT "tags_slug_not_null" TO "attributes_slug_not_null"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attribute_edges"
  RENAME CONSTRAINT "tag_edges_source_node_not_null" TO "attribute_edges_source_node_not_null"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attribute_edges"
  RENAME CONSTRAINT "tag_edges_target_node_not_null" TO "attribute_edges_target_node_not_null"`,
    );
    await queryRunner.query(
      `ALTER TABLE "calendar_event_attributes"
  RENAME CONSTRAINT "calendar_event_tags_calendar_event_id_not_null"
  TO "calendar_event_attributes_calendar_event_id_not_null"`,
    );
    await queryRunner.query(
      `ALTER TABLE "calendar_event_attributes"
  RENAME CONSTRAINT "calendar_event_tags_tag_id_not_null" TO "calendar_event_attributes_attribute_id_not_null"`,
    );
    await queryRunner.query(
      `ALTER INDEX "tags_slug" RENAME TO "attributes_slug"`,
    );
    await queryRunner.query(
      `ALTER INDEX "tags_natural_key" RENAME TO "attributes_natural_key"`,
    );
    await queryRunner.query(
      `ALTER INDEX "tag_edges_source_node" RENAME TO "attribute_edges_source_node"`,
    );
    await queryRunner.query(
      `ALTER INDEX "tag_edges_target_node" RENAME TO "attribute_edges_target_node"`,
    );
    await queryRunner.query(
      `ALTER INDEX "tag_trees_ancestor_id_descendant_id" RENAME TO "attribute_trees_ancestor_id_descendant_id"`,
    );
    await queryRunner.query(
      `ALTER INDEX "tag_trees_descendant_id" RENAME TO "attribute_trees_descendant_id"`,
    );
    await queryRunner.query(
      `ALTER INDEX "calendar_event_tags_tag_id_calendar_event_id"
  RENAME TO "calendar_event_attributes_attribute_id_calendar_event_id"`,
    );
    await queryRunner.query(
      `ALTER TRIGGER "tag_edges_guard" ON "attribute_edges" RENAME TO "attribute_edges_guard"`,
    );
    await queryRunner.query(
      `ALTER TRIGGER "tags_root_guard" ON "attributes" RENAME TO "attributes_root_guard"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attributes" RENAME CONSTRAINT "tags_root_guard" TO "attributes_root_guard"`,
    );
    await queryRunner.query(
      `ALTER FUNCTION "tag_edges_guard"() RENAME TO "attribute_edges_guard"`,
    );
    await queryRunner.query(
      `ALTER FUNCTION "tags_root_guard"() RENAME TO "attributes_root_guard"`,
    );
    // Recreated, since pg_duckdb misses a renamed view column.
    await queryRunner.query(
      `DROP VIEW "caelundas_analytical"."calendar_event_tags_source"`,
    );
    await queryRunner.query(
      `CREATE VIEW "caelundas_analytical"."calendar_event_attributes_source" AS SELECT link."calendar_event_id", link."attribute_id", calendar_event."start" FROM "caelundas"."calendar_event_attributes" AS link INNER JOIN "caelundas"."calendar_events" AS calendar_event ON link."calendar_event_id" = calendar_event."id"`,
    );
    // The guards name their tables, which no rename follows.
    await queryRunner.query(
      `CREATE OR REPLACE FUNCTION "attribute_edges_guard"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN IF NEW.source_node = NEW.target_node OR EXISTS (WITH RECURSIVE below AS (SELECT NEW.target_node AS id
  UNION
  SELECT e.target_node
  FROM below AS b
  INNER JOIN attribute_edges AS e ON e.source_node = b.id)
  SELECT 1
  FROM below
  WHERE id = NEW.source_node)
  THEN RAISE check_violation
    USING MESSAGE = format('attribute edge %s to %s would make the attribute graph cyclic',
    NEW.source_node, NEW.target_node); END IF;
  IF EXISTS (SELECT 1
  FROM attribute_edges AS e
  INNER JOIN attributes AS sibling ON sibling.id = e.target_node
  INNER JOIN attributes AS child ON child.id = NEW.target_node
  WHERE e.source_node = NEW.source_node
  AND e.target_node <> NEW.target_node
  AND (sibling.name = child.name OR sibling.slug = child.slug))
  THEN RAISE unique_violation
    USING MESSAGE = format('attribute %s has a sibling with the same name or slug under %s',
    NEW.target_node, NEW.source_node); END IF;
  RETURN NEW; END
$$`,
    );
    await queryRunner.query(
      `CREATE OR REPLACE FUNCTION "attributes_root_guard"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NOT EXISTS (SELECT 1
  FROM attribute_edges
  WHERE target_node = NEW.id)
  AND EXISTS (SELECT 1
  FROM attributes AS other
  WHERE other.id <> NEW.id
  AND (other.name = NEW.name OR other.slug = NEW.slug)
  AND NOT EXISTS (SELECT 1
  FROM attribute_edges
  WHERE target_node = other.id))
  THEN RAISE unique_violation
    USING MESSAGE = format('attribute %s shares its name or slug with another root',
    NEW.id); END IF;
  RETURN NULL; END
$$`,
    );
    await queryRunner.query(
      `UPDATE "caelundas"."typeorm_metadata" SET "name" = 'attribute_trees', "value" = 'with recursive walk as (
    select id as ancestor_id, id as descendant_id from attributes
    union
    select w.ancestor_id, e.target_node
    from walk as w
    inner join attribute_edges as e on e.source_node = w.descendant_id
)
select ancestor_id, descendant_id from walk' WHERE "type" = 'MATERIALIZED_VIEW' AND "name" = 'tag_trees'`,
    );
    await queryRunner.query(
      `CREATE VIEW "tags" AS SELECT "id", "created_at", "created_by", "updated_at", "updated_by", "icon", "is_default_group", "is_filterable", "is_groupable", "is_selectable", "is_sortable", "name", "note", "rank", "slug", "key", "section" FROM "attributes"`,
    );
    await queryRunner.query(
      `CREATE VIEW "tag_edges" AS SELECT "source_node", "target_node" FROM "attribute_edges"`,
    );
    await queryRunner.query(
      `CREATE VIEW "tag_trees" AS SELECT "ancestor_id", "descendant_id" FROM "attribute_trees"`,
    );
    await queryRunner.query(
      `CREATE VIEW "calendar_event_tags" AS SELECT "calendar_event_id", "attribute_id" AS "tag_id" FROM "calendar_event_attributes"`,
    );
    // So the next ingest runs.
    await queryRunner.query(
      `INSERT INTO "caelundas_analytical"."ingest_changes" DEFAULT VALUES`,
    );
    // Last, since the cron database commits it at once, whatever happens here.
    await this.scheduleIngest(
      queryRunner,
      "'calendar_events', 'calendar_event_attributes', 'attributes', 'attribute_edges', 'attribute_trees'",
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // No reader queues behind the advisory lock, and a full ingest takes minutes.
    await queryRunner.query(`SET LOCAL lock_timeout = '10min'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '15min'`);
    // Holds off the analytical ingest.
    await queryRunner.query(
      `SELECT pg_advisory_xact_lock(hashtext('caelundas_analytical'))`,
    );
    // Outlasts a 30 second analytical read.
    await queryRunner.query(`SET LOCAL lock_timeout = '45s'`);
    await queryRunner.query(`SET CONSTRAINTS ALL IMMEDIATE`);
    await queryRunner.query(`SET CONSTRAINTS ALL DEFERRED`);
    await queryRunner.query(
      `DROP VIEW "caelundas_analytical"."tags", "caelundas_analytical"."tag_edges", "caelundas_analytical"."tag_trees", "caelundas_analytical"."calendar_event_tags"`,
    );
    await queryRunner.query(
      `ALTER VIEW "caelundas_analytical"."attribute_trees_source" RENAME TO "tag_trees_source"`,
    );
    // Postgres named the index after its table.
    await queryRunner.query(
      `DO $$ DECLARE index_name name; BEGIN
  FOR index_name IN SELECT c.relname FROM pg_index AS i INNER JOIN pg_class AS c ON c.oid = i.indexrelid
    WHERE i.indrelid = 'caelundas_analytical.calendar_event_attributes'::regclass LOOP
    EXECUTE format('ALTER INDEX caelundas_analytical.%I RENAME TO %I', index_name,
      replace(index_name, 'calendar_event_attributes', 'calendar_event_tags'));
  END LOOP;
END $$`,
    );
    await queryRunner.query(
      `-- A revert goes with the previous release, which reads the old name.
-- squawk-ignore renaming-column
ALTER TABLE "caelundas_analytical"."calendar_event_attributes" RENAME COLUMN "attribute_id" TO "tag_id"`,
    );
    await queryRunner.query(
      `-- A revert goes with the previous release, which reads the old name.
-- squawk-ignore renaming-table
ALTER TABLE "caelundas_analytical"."calendar_event_attributes" RENAME TO "calendar_event_tags"`,
    );
    await queryRunner.query(
      `-- A revert goes with the previous release, which reads the old name.
-- squawk-ignore renaming-table
ALTER TABLE "caelundas_analytical"."attribute_trees" RENAME TO "tag_trees"`,
    );
    await queryRunner.query(
      `-- A revert goes with the previous release, which reads the old name.
-- squawk-ignore renaming-table
ALTER TABLE "caelundas_analytical"."attribute_edges" RENAME TO "tag_edges"`,
    );
    await queryRunner.query(
      `-- A revert goes with the previous release, which reads the old name.
-- squawk-ignore renaming-table
ALTER TABLE "caelundas_analytical"."attributes" RENAME TO "tags"`,
    );
    await queryRunner.query(
      `DROP VIEW "tags", "tag_edges", "tag_trees", "calendar_event_tags"`,
    );
    await queryRunner.query(
      `ALTER FUNCTION "attributes_root_guard"() RENAME TO "tags_root_guard"`,
    );
    await queryRunner.query(
      `ALTER FUNCTION "attribute_edges_guard"() RENAME TO "tag_edges_guard"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attributes" RENAME CONSTRAINT "attributes_root_guard" TO "tags_root_guard"`,
    );
    await queryRunner.query(
      `ALTER TRIGGER "attributes_root_guard" ON "attributes" RENAME TO "tags_root_guard"`,
    );
    await queryRunner.query(
      `ALTER TRIGGER "attribute_edges_guard" ON "attribute_edges" RENAME TO "tag_edges_guard"`,
    );
    await queryRunner.query(
      `ALTER INDEX "calendar_event_attributes_attribute_id_calendar_event_id"
  RENAME TO "calendar_event_tags_tag_id_calendar_event_id"`,
    );
    await queryRunner.query(
      `ALTER INDEX "attribute_trees_descendant_id" RENAME TO "tag_trees_descendant_id"`,
    );
    await queryRunner.query(
      `ALTER INDEX "attribute_trees_ancestor_id_descendant_id" RENAME TO "tag_trees_ancestor_id_descendant_id"`,
    );
    await queryRunner.query(
      `ALTER INDEX "attribute_edges_target_node" RENAME TO "tag_edges_target_node"`,
    );
    await queryRunner.query(
      `ALTER INDEX "attribute_edges_source_node" RENAME TO "tag_edges_source_node"`,
    );
    await queryRunner.query(
      `ALTER INDEX "attributes_natural_key" RENAME TO "tags_natural_key"`,
    );
    await queryRunner.query(
      `ALTER INDEX "attributes_slug" RENAME TO "tags_slug"`,
    );
    await queryRunner.query(
      `ALTER TABLE "calendar_event_attributes"
  RENAME CONSTRAINT "calendar_event_attributes_attribute_id_not_null" TO "calendar_event_tags_tag_id_not_null"`,
    );
    await queryRunner.query(
      `ALTER TABLE "calendar_event_attributes"
  RENAME CONSTRAINT "calendar_event_attributes_calendar_event_id_not_null"
  TO "calendar_event_tags_calendar_event_id_not_null"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attribute_edges"
  RENAME CONSTRAINT "attribute_edges_target_node_not_null" TO "tag_edges_target_node_not_null"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attribute_edges"
  RENAME CONSTRAINT "attribute_edges_source_node_not_null" TO "tag_edges_source_node_not_null"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attributes" RENAME CONSTRAINT "attributes_slug_not_null" TO "tags_slug_not_null"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attributes" RENAME CONSTRAINT "attributes_rank_not_null" TO "tags_rank_not_null"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attributes" RENAME CONSTRAINT "attributes_name_not_null" TO "tags_name_not_null"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attributes" RENAME CONSTRAINT "attributes_key_not_null" TO "tags_key_not_null"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attributes" RENAME CONSTRAINT "attributes_is_sortable_not_null" TO "tags_is_sortable_not_null"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attributes" RENAME CONSTRAINT "attributes_is_selectable_not_null" TO "tags_is_selectable_not_null"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attributes" RENAME CONSTRAINT "attributes_is_groupable_not_null" TO "tags_is_groupable_not_null"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attributes" RENAME CONSTRAINT "attributes_is_filterable_not_null" TO "tags_is_filterable_not_null"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attributes" RENAME CONSTRAINT "attributes_is_default_group_not_null" TO "tags_is_default_group_not_null"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attributes" RENAME CONSTRAINT "attributes_updated_at_not_null" TO "tags_updated_at_not_null"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attributes" RENAME CONSTRAINT "attributes_created_at_not_null" TO "tags_created_at_not_null"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attributes" RENAME CONSTRAINT "attributes_id_not_null" TO "tags_id_not_null"`,
    );
    await queryRunner.query(
      `ALTER TABLE "calendar_event_attributes"
  RENAME CONSTRAINT "FK_ffe08d2193b11653d19fb53b076" TO "FK_6f0520ed07726fe729a882a6928"`,
    );
    await queryRunner.query(
      `ALTER TABLE "calendar_event_attributes"
  RENAME CONSTRAINT "FK_d9fc7e78d445a81af0bab13e97a" TO "FK_146237171c57f84a0ff62036294"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attribute_edges" RENAME CONSTRAINT "FK_1e8a430410b7b336a3801c9a404" TO "FK_4ebc4574b20762da23f596a8303"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attribute_edges" RENAME CONSTRAINT "FK_8387c99283a014e096643ce21b4" TO "FK_57008c88a60a908ca4b8bbf5807"`,
    );
    await queryRunner.query(
      `ALTER TABLE "calendar_event_attributes"
  RENAME CONSTRAINT "PK_5352ea51b0089f7afc3121f9a7a" TO "PK_e9cd6a8835a055d90f7d2df0ed7"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attribute_edges" RENAME CONSTRAINT "PK_7c201cc8380675fa0caaea4603d" TO "PK_tag_edges"`,
    );
    await queryRunner.query(
      `ALTER TABLE "attributes" RENAME CONSTRAINT "PK_32216e2e61830211d3a5d7fa72c" TO "PK_e7dc17249a1148a1970748eda99"`,
    );
    await queryRunner.query(
      `-- A revert goes with the previous release, which reads the old name.
-- squawk-ignore renaming-column
ALTER TABLE "calendar_event_attributes" RENAME COLUMN "attribute_id" TO "tag_id"`,
    );
    await queryRunner.query(
      `-- A revert goes with the previous release, which reads the old name.
-- squawk-ignore renaming-table
ALTER TABLE "calendar_event_attributes" RENAME TO "calendar_event_tags"`,
    );
    await queryRunner.query(
      `ALTER MATERIALIZED VIEW "attribute_trees" RENAME TO "tag_trees"`,
    );
    await queryRunner.query(
      `-- A revert goes with the previous release, which reads the old name.
-- squawk-ignore renaming-table
ALTER TABLE "attribute_edges" RENAME TO "tag_edges"`,
    );
    await queryRunner.query(`-- A revert goes with the previous release, which reads the old name.
-- squawk-ignore renaming-table
ALTER TABLE "attributes" RENAME TO "tags"`);
    await queryRunner.query(
      `DROP VIEW "caelundas_analytical"."calendar_event_attributes_source"`,
    );
    await queryRunner.query(
      `CREATE VIEW "caelundas_analytical"."calendar_event_tags_source" AS SELECT link."calendar_event_id", link."tag_id", calendar_event."start" FROM "caelundas"."calendar_event_tags" AS link INNER JOIN "caelundas"."calendar_events" AS calendar_event ON link."calendar_event_id" = calendar_event."id"`,
    );
    await queryRunner.query(
      `CREATE OR REPLACE FUNCTION "tag_edges_guard"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN IF NEW.source_node = NEW.target_node OR EXISTS (WITH RECURSIVE below AS (SELECT NEW.target_node AS id
  UNION
  SELECT e.target_node
  FROM below AS b
  INNER JOIN tag_edges AS e ON e.source_node = b.id)
  SELECT 1
  FROM below
  WHERE id = NEW.source_node)
  THEN RAISE check_violation
    USING MESSAGE = format('tag edge %s to %s would make the tag graph cyclic',
    NEW.source_node, NEW.target_node); END IF;
  IF EXISTS (SELECT 1
  FROM tag_edges AS e
  INNER JOIN tags AS sibling ON sibling.id = e.target_node
  INNER JOIN tags AS child ON child.id = NEW.target_node
  WHERE e.source_node = NEW.source_node
  AND e.target_node <> NEW.target_node
  AND (sibling.name = child.name OR sibling.slug = child.slug))
  THEN RAISE unique_violation
    USING MESSAGE = format('tag %s has a sibling with the same name or slug under %s',
    NEW.target_node, NEW.source_node); END IF;
  RETURN NEW; END
$$`,
    );
    await queryRunner.query(
      `CREATE OR REPLACE FUNCTION "tags_root_guard"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NOT EXISTS (SELECT 1
  FROM tag_edges
  WHERE target_node = NEW.id)
  AND EXISTS (SELECT 1
  FROM tags AS other
  WHERE other.id <> NEW.id
  AND (other.name = NEW.name OR other.slug = NEW.slug)
  AND NOT EXISTS (SELECT 1
  FROM tag_edges
  WHERE target_node = other.id))
  THEN RAISE unique_violation
    USING MESSAGE = format('tag %s shares its name or slug with another root',
    NEW.id); END IF;
  RETURN NULL; END
$$`,
    );
    await queryRunner.query(
      `UPDATE "caelundas"."typeorm_metadata" SET "name" = 'tag_trees', "value" = 'with recursive walk as (
    select id as ancestor_id, id as descendant_id from tags
    union
    select w.ancestor_id, e.target_node
    from walk as w
    inner join tag_edges as e on e.source_node = w.descendant_id
)
select ancestor_id, descendant_id from walk' WHERE "type" = 'MATERIALIZED_VIEW' AND "name" = 'attribute_trees'`,
    );
    await queryRunner.query(
      `INSERT INTO "caelundas_analytical"."ingest_changes" DEFAULT VALUES`,
    );
    // Last, since the cron database commits it at once, whatever happens here.
    await this.scheduleIngest(
      queryRunner,
      "'calendar_events', 'calendar_event_tags', 'tags', 'tag_edges', 'tag_trees'",
    );
  }
}
