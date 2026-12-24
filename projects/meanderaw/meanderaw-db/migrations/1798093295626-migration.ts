import { DataSource } from "typeorm";

import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Adds the attributes, their expression trees and each meander's links, with the DuckLake copies of the meanders, links, attributes and trees, and the ingest that keeps them current. Only adds: the characteristic tables stay.
 */
export class Migration1798093295626 implements MigrationInterface {
  name = "Migration1798093295626";

  /**
   * Runs `sql` in pg_cron's database, with this database's name as `$1`.
   */
  private async queryCronDatabase(
    queryRunner: QueryRunner,
    sql: string,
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
      await cron.query(sql, [database]);
    } finally {
      await cron.destroy();
    }
  }

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE TABLE "meanderaw"."attributes" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "slug" character varying(128) NOT NULL, "note" text, "rank" bigint NOT NULL, "expression_id" uuid, "icon" text, "is_filterable" boolean NOT NULL DEFAULT true, "is_filter_required" boolean NOT NULL DEFAULT false, "is_groupable" boolean NOT NULL DEFAULT false, "is_group_default" boolean NOT NULL DEFAULT false, "is_selectable" boolean NOT NULL DEFAULT true, "is_selected_default" boolean NOT NULL DEFAULT false, "is_sortable" boolean NOT NULL DEFAULT false, "is_sorted_default" boolean NOT NULL DEFAULT false, "link" text, "name" text NOT NULL, "parent_id" uuid, "section" text, "value" double precision, CONSTRAINT "attributes_natural_key" UNIQUE ("slug"), CONSTRAINT "slug_kebab_case" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), CONSTRAINT "PK_32216e2e61830211d3a5d7fa72c" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "meanderaw"."attributes"."id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "meanderaw"."attributes"."created_at" IS 'Timestamp when the record was created'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "meanderaw"."attributes"."created_by" IS 'Identifier of the user or process that created the record'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "meanderaw"."attributes"."updated_at" IS 'Timestamp when the record was last updated'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "meanderaw"."attributes"."updated_by" IS 'Identifier of the user or process that last updated the record'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "meanderaw"."attributes"."slug" IS 'The identifier, lower kebab case'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "meanderaw"."attributes"."note" IS 'A short note on what the row is or stands for'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "meanderaw"."attributes"."rank" IS 'The rank among the rows of its table'`,
    );
    await queryRunner.query(
      `CREATE INDEX "attributes_parent_id" ON "meanderaw"."attributes"  ("parent_id") `,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "attributes_expression_id" ON "meanderaw"."attributes"  ("expression_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "meanderaw"."attribute_expressions" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "attribute_id" uuid, "kind" text NOT NULL, "operator" text, "parent_id" uuid, "position" smallint NOT NULL, "value" double precision, CONSTRAINT "attribute_expressions_kind" CHECK (("kind" = 'attribute' AND "attribute_id" IS NOT NULL) OR ("kind" = 'number' AND "value" IS NOT NULL) OR ("kind" = 'operator' AND "operator" IS NOT NULL)), CONSTRAINT "PK_fbcc29fb6913162e1c56b0e1354" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "meanderaw"."attribute_expressions"."id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "meanderaw"."attribute_expressions"."created_at" IS 'Timestamp when the record was created'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "meanderaw"."attribute_expressions"."created_by" IS 'Identifier of the user or process that created the record'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "meanderaw"."attribute_expressions"."updated_at" IS 'Timestamp when the record was last updated'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "meanderaw"."attribute_expressions"."updated_by" IS 'Identifier of the user or process that last updated the record'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "attribute_expressions_natural_key" ON "meanderaw"."attribute_expressions"  ("id") `,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "attribute_expressions_parent_position" ON "meanderaw"."attribute_expressions"  ("parent_id", "position") WHERE "parent_id" IS NOT NULL`,
    );
    await queryRunner.query(
      `CREATE TABLE "meanderaw"."meander_attributes" ("meander_id" uuid NOT NULL, "attribute_id" uuid NOT NULL, CONSTRAINT "PK_3aad027c542d95504a1bfd90658" PRIMARY KEY ("meander_id", "attribute_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_f7dc01230ff00f8bbec34ade0b" ON "meanderaw"."meander_attributes"  ("meander_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_da0cb35ee4019b7cc8256b6d98" ON "meanderaw"."meander_attributes"  ("attribute_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "meanderaw"."attribute_expressions_closure" ("ancestor_id" uuid NOT NULL, "descendant_id" uuid NOT NULL, CONSTRAINT "PK_949f0412df424d1f2b77ac72bc1" PRIMARY KEY ("ancestor_id", "descendant_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_993c332aad7f6c95a516d824f1" ON "meanderaw"."attribute_expressions_closure"  ("ancestor_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_374f86c48d9072c1c3bd39787e" ON "meanderaw"."attribute_expressions_closure"  ("descendant_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "meanderaw"."attributes" ADD CONSTRAINT "FK_2c77e1833671241eac14c044ca4" FOREIGN KEY ("expression_id") REFERENCES "meanderaw"."attribute_expressions"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "meanderaw"."attributes" ADD CONSTRAINT "FK_0702649871193d82dcd49ee358d" FOREIGN KEY ("parent_id") REFERENCES "meanderaw"."attributes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "meanderaw"."attribute_expressions" ADD CONSTRAINT "FK_4bcb57d9ba3e3a241fee4e91877" FOREIGN KEY ("attribute_id") REFERENCES "meanderaw"."attributes"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "meanderaw"."attribute_expressions" ADD CONSTRAINT "FK_8f3f2d1ad2f0f2e2d5737cf3828" FOREIGN KEY ("parent_id") REFERENCES "meanderaw"."attribute_expressions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "meanderaw"."meander_attributes" ADD CONSTRAINT "FK_f7dc01230ff00f8bbec34ade0be" FOREIGN KEY ("meander_id") REFERENCES "meanders"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "meanderaw"."meander_attributes" ADD CONSTRAINT "FK_da0cb35ee4019b7cc8256b6d989" FOREIGN KEY ("attribute_id") REFERENCES "meanderaw"."attributes"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "meanderaw"."attribute_expressions_closure" ADD CONSTRAINT "FK_993c332aad7f6c95a516d824f1d" FOREIGN KEY ("ancestor_id") REFERENCES "meanderaw"."attribute_expressions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "meanderaw"."attribute_expressions_closure" ADD CONSTRAINT "FK_374f86c48d9072c1c3bd39787e8" FOREIGN KEY ("descendant_id") REFERENCES "meanderaw"."attribute_expressions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    // Before the first DuckLake table: each database keeps its files apart.
    await queryRunner.query(`DO $path$
      DECLARE
        path text;
      BEGIN
        SELECT split_part(setting, '=', 2) INTO path
          FROM pg_db_role_setting AS configured
          JOIN pg_database AS catalog ON catalog.oid = configured.setdatabase,
            unnest(configured.setconfig) AS setting
          WHERE catalog.datname = current_database() AND configured.setrole = 0
            AND setting LIKE 'ducklake.default_table_path=%';
        IF path IS NULL THEN
          IF EXISTS (SELECT FROM pg_class JOIN pg_am ON pg_am.oid = pg_class.relam
              WHERE pg_am.amname = 'ducklake') THEN
            RAISE EXCEPTION 'A DuckLake table already shares the other databases'' directory';
          END IF;
          path := current_setting('ducklake.default_table_path') || '/' || current_database();
          EXECUTE format('ALTER DATABASE %I SET ducklake.default_table_path = %L', current_database(), path);
        END IF;
        PERFORM set_config('ducklake.default_table_path', path, false);
      END
      $path$`);
    // Delta-encoded, uncompressed Parquet reads a column in half the time. Set for
    // the whole catalog: a rebuilt table drops its own options.
    await queryRunner.query(`CALL ducklake.set_option('parquet_version', 2)`);
    await queryRunner.query(
      `CALL ducklake.set_option('parquet_compression', 'uncompressed')`,
    );
    await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS meanderaw_analytical`);
    await queryRunner.query(`CREATE TABLE meanderaw_analytical.meanders (
        id uuid,
        code text,
        "columns" bigint,
        "rows" bigint,
        repeats bigint,
        lattice text,
        is_hardcoded boolean,
        symmetrical_codes text
      ) USING ducklake`);
    await queryRunner.query(`CREATE TABLE meanderaw_analytical.meander_attributes (
        meander_id uuid,
        attribute_id uuid
      ) USING ducklake`);
    await queryRunner.query(`CREATE TABLE meanderaw_analytical.attributes (
        id uuid,
        created_at timestamptz,
        created_by uuid,
        updated_at timestamptz,
        updated_by uuid,
        slug text,
        "name" text,
        note text,
        rank bigint,
        section text,
        parent_id uuid,
        "value" double precision,
        expression_id uuid,
        icon text,
        link text,
        is_filterable boolean,
        is_filter_required boolean,
        is_groupable boolean,
        is_group_default boolean,
        is_selectable boolean,
        is_selected_default boolean,
        is_sortable boolean,
        is_sorted_default boolean
      ) USING ducklake`);
    await queryRunner.query(`CREATE TABLE meanderaw_analytical.attribute_expressions (
        id uuid,
        created_at timestamptz,
        created_by uuid,
        updated_at timestamptz,
        updated_by uuid,
        kind text,
        "operator" text,
        "value" double precision,
        attribute_id uuid,
        parent_id uuid,
        "position" smallint
      ) USING ducklake`);
    await queryRunner.query(
      `CALL ducklake.set_sort('meanderaw_analytical.meanders'::regclass, 'rows', 'columns', 'code')`,
    );
    await queryRunner.query(
      `CALL ducklake.set_sort('meanderaw_analytical.meander_attributes'::regclass, 'attribute_id', 'meander_id')`,
    );
    // The ingest: a mark on every write to a source table, the procedure that
    // copies, and its job. Frozen here, not imported from persistence.
    await queryRunner.query(
      `CREATE TABLE meanderaw_analytical.ingest_changes (changed_at timestamptz NOT NULL DEFAULT now())`,
    );
    await queryRunner.query(`CREATE OR REPLACE FUNCTION meanderaw_analytical.mark_analytical_change() RETURNS trigger
      LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $function$
      BEGIN INSERT INTO meanderaw_analytical.ingest_changes DEFAULT VALUES; RETURN NULL; END
      $function$`);
    await queryRunner.query(`CREATE TRIGGER mark_analytical_change
      AFTER INSERT OR UPDATE OR DELETE OR TRUNCATE ON meanderaw.meanders
      FOR EACH STATEMENT EXECUTE FUNCTION meanderaw_analytical.mark_analytical_change()`);
    await queryRunner.query(`CREATE TRIGGER mark_analytical_change
      AFTER INSERT OR UPDATE OR DELETE OR TRUNCATE ON meanderaw.meander_attributes
      FOR EACH STATEMENT EXECUTE FUNCTION meanderaw_analytical.mark_analytical_change()`);
    await queryRunner.query(`CREATE TRIGGER mark_analytical_change
      AFTER INSERT OR UPDATE OR DELETE OR TRUNCATE ON meanderaw.attributes
      FOR EACH STATEMENT EXECUTE FUNCTION meanderaw_analytical.mark_analytical_change()`);
    await queryRunner.query(`CREATE TRIGGER mark_analytical_change
      AFTER INSERT OR UPDATE OR DELETE OR TRUNCATE ON meanderaw.attribute_expressions
      FOR EACH STATEMENT EXECUTE FUNCTION meanderaw_analytical.mark_analytical_change()`);
    await queryRunner.query(`CREATE OR REPLACE PROCEDURE meanderaw_analytical.ingest_analytical_data(
  schema text,
  tables text[],
  only_if_changed boolean DEFAULT false,
  rebuild boolean DEFAULT false
) LANGUAGE plpgsql AS $procedure$
DECLARE
  analytical constant text := schema || '_analytical';
  target text;
  relation text;
  source regclass;
  columns text;
  files text[];
  partitions text[];
  sorting text[];
  found bigint;
  changes bigint;
  lost boolean := false;
  spill text;
BEGIN
  -- One ingest at a time, so two never insert the same rows twice.
  PERFORM pg_advisory_xact_lock(hashtext(analytical));
  PERFORM ducklake.raw_query(format('SET memory_limit = %L', '256MB'));
  -- pg_ducklake's DuckDB has nowhere to spill by default, and refuses a second
  -- directory once one has been used.
  SELECT configured['directory']::text INTO spill
    FROM ducklake.query('SELECT current_setting(''temp_directory'') AS directory') AS configured;
  IF coalesce(spill, '') = '' THEN
    PERFORM ducklake.raw_query(
      format('SET temp_directory = %L', current_setting('ducklake.default_table_path') || '/.spill')
    );
  END IF;
  -- Consumed first: a write committed later keeps its mark for the next run.
  EXECUTE format('DELETE FROM %I.ingest_changes', analytical);
  GET DIAGNOSTICS changes = ROW_COUNT;

  FOREACH target IN ARRAY tables LOOP
    relation := format('%I.%I', analytical, target);
    -- Dynamic, since pg_duckdb cannot type a PL/pgSQL parameter here.
    EXECUTE format(
      $query$SELECT array_agg(file) FROM ducklake.list_files(%L, %L) AS listed,
        LATERAL unnest(ARRAY[listed['data_file']::text, listed['delete_file']::text]) AS file
        WHERE file <> ''$query$,
      analytical, target
    ) INTO files;
    found := 0;
    IF files IS NOT NULL THEN
      EXECUTE format(
        'SELECT count(*) FROM ducklake.query(%L)',
        (SELECT string_agg(format('SELECT file FROM glob(%L)', file), ' UNION ALL ') FROM unnest(files) AS file)
      ) INTO found;
    END IF;
    CONTINUE WHEN NOT rebuild AND found >= coalesce(cardinality(files), 0);

    -- TRUNCATE reads the files, so a lost or rebuilt table is replaced by an
    -- empty one like it, with the same partition and sort keys.
    lost := true;
    partitions := ARRAY(
      SELECT CASE partitioned.transform
          WHEN 'identity' THEN quote_ident(attribute.column_name)
          ELSE format('%s(%I)', partitioned.transform, attribute.column_name)
        END
      FROM ducklake.ducklake_partition_column AS partitioned
      JOIN ducklake.ducklake_partition_info AS info USING (partition_id, table_id)
      JOIN ducklake.ducklake_table AS lake USING (table_id)
      JOIN ducklake.ducklake_schema AS namespace USING (schema_id)
      JOIN ducklake.ducklake_column AS attribute USING (table_id, column_id)
      WHERE namespace.schema_name = analytical AND lake.table_name = target
        AND namespace.end_snapshot IS NULL AND lake.end_snapshot IS NULL
        AND info.end_snapshot IS NULL AND attribute.end_snapshot IS NULL
      ORDER BY partitioned.partition_key_index
    );
    sorting := ARRAY(
      SELECT format('%s %s NULLS %s', sorted.expression, sorted.sort_direction, split_part(sorted.null_order, '_', 2))
      FROM ducklake.ducklake_sort_expression AS sorted
      JOIN ducklake.ducklake_sort_info AS info USING (sort_id, table_id)
      JOIN ducklake.ducklake_table AS lake USING (table_id)
      JOIN ducklake.ducklake_schema AS namespace USING (schema_id)
      WHERE namespace.schema_name = analytical AND lake.table_name = target
        AND namespace.end_snapshot IS NULL AND lake.end_snapshot IS NULL
        AND info.end_snapshot IS NULL
      ORDER BY sorted.sort_key_index
    );
    EXECUTE format('ALTER TABLE %s RENAME TO %I', relation, target || '_replaced');
    EXECUTE format(
      'CREATE TABLE %s (LIKE %I.%I INCLUDING DEFAULTS) USING ducklake',
      relation, analytical, target || '_replaced'
    );
    EXECUTE format('DROP TABLE %I.%I', analytical, target || '_replaced');
    IF cardinality(partitions) > 0 THEN
      EXECUTE format('CALL ducklake.set_partition(%L::regclass, VARIADIC %L::text[])', relation, partitions);
    END IF;
    IF cardinality(sorting) > 0 THEN
      EXECUTE format('CALL ducklake.set_sort(%L::regclass, VARIADIC %L::text[])', relation, sorting);
    END IF;
  END LOOP;

  IF NOT only_if_changed OR changes > 0 OR lost THEN
    -- Every rewrite leaves the old files behind. Delete what earlier runs expired,
    -- then expire: files go a run after their snapshot, never uncommitted.
    PERFORM ducklake.raw_query('CALL ducklake_cleanup_old_files(''pgducklake'', cleanup_all => true)');
    PERFORM ducklake.raw_query(
      'CALL ducklake_expire_snapshots(''pgducklake'', older_than => now() - INTERVAL ''10 minutes'')'
    );
    FOREACH target IN ARRAY tables LOOP
      relation := format('%I.%I', analytical, target);
      -- A \`<table>_source\` view, when there is one, adds columns the source lacks.
      source := coalesce(
        to_regclass(format('%I.%I', analytical, target || '_source')),
        format('%I.%I', schema, target)::regclass
      );
      SELECT string_agg(quote_ident(attname), ', ' ORDER BY attnum) INTO columns
        FROM pg_attribute
        WHERE attrelid = relation::regclass AND attnum > 0 AND NOT attisdropped;
      EXECUTE format('TRUNCATE %s', relation);
      EXECUTE format('INSERT INTO %s (%s) SELECT %s FROM %s', relation, columns, columns, source);
    END LOOP;
  END IF;

  PERFORM ducklake.raw_query(format('SET memory_limit = %L', current_setting('duckdb.max_memory')));
END
$procedure$`);
    // So the first run ingests the rows already there.
    await queryRunner.query(
      `INSERT INTO meanderaw_analytical.ingest_changes DEFAULT VALUES`,
    );
    // Last, since the cron database commits it at once, whatever happens here.
    await this.queryCronDatabase(
      queryRunner,
      `SELECT cron.schedule_in_database('ingest_analytical_data/' || $1::text || '/meanderaw', '* * * * *', $command$SET TRANSACTION ISOLATION LEVEL REPEATABLE READ; CALL meanderaw_analytical.ingest_analytical_data('meanderaw', ARRAY['meanders', 'meander_attributes', 'attributes', 'attribute_expressions'], only_if_changed => true)$command$, $1::text)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    // The schema, function and procedure stay: up replaces them.
    await queryRunner.query(
      `DROP TRIGGER IF EXISTS mark_analytical_change ON meanderaw.meanders`,
    );
    await queryRunner.query(
      `DROP TRIGGER IF EXISTS mark_analytical_change ON meanderaw.meander_attributes`,
    );
    await queryRunner.query(
      `DROP TRIGGER IF EXISTS mark_analytical_change ON meanderaw.attributes`,
    );
    await queryRunner.query(
      `DROP TRIGGER IF EXISTS mark_analytical_change ON meanderaw.attribute_expressions`,
    );
    await queryRunner.query(
      `DROP TABLE IF EXISTS meanderaw_analytical.ingest_changes`,
    );
    await queryRunner.query(
      `DROP TABLE IF EXISTS meanderaw_analytical.meanders`,
    );
    await queryRunner.query(
      `DROP TABLE IF EXISTS meanderaw_analytical.meander_attributes`,
    );
    await queryRunner.query(
      `DROP TABLE IF EXISTS meanderaw_analytical.attributes`,
    );
    await queryRunner.query(
      `DROP TABLE IF EXISTS meanderaw_analytical.attribute_expressions`,
    );
    await queryRunner.query(`CALL ducklake.set_option('parquet_version', 1)`);
    await queryRunner.query(
      `CALL ducklake.set_option('parquet_compression', 'snappy')`,
    );
    await queryRunner.query(
      `ALTER TABLE "meanderaw"."attribute_expressions_closure" DROP CONSTRAINT "FK_374f86c48d9072c1c3bd39787e8"`,
    );
    await queryRunner.query(
      `ALTER TABLE "meanderaw"."attribute_expressions_closure" DROP CONSTRAINT "FK_993c332aad7f6c95a516d824f1d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "meanderaw"."meander_attributes" DROP CONSTRAINT "FK_da0cb35ee4019b7cc8256b6d989"`,
    );
    await queryRunner.query(
      `ALTER TABLE "meanderaw"."meander_attributes" DROP CONSTRAINT "FK_f7dc01230ff00f8bbec34ade0be"`,
    );
    await queryRunner.query(
      `ALTER TABLE "meanderaw"."attribute_expressions" DROP CONSTRAINT "FK_8f3f2d1ad2f0f2e2d5737cf3828"`,
    );
    await queryRunner.query(
      `ALTER TABLE "meanderaw"."attribute_expressions" DROP CONSTRAINT "FK_4bcb57d9ba3e3a241fee4e91877"`,
    );
    await queryRunner.query(
      `ALTER TABLE "meanderaw"."attributes" DROP CONSTRAINT "FK_0702649871193d82dcd49ee358d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "meanderaw"."attributes" DROP CONSTRAINT "FK_2c77e1833671241eac14c044ca4"`,
    );
    await queryRunner.query(
      `DROP INDEX "meanderaw"."IDX_374f86c48d9072c1c3bd39787e"`,
    );
    await queryRunner.query(
      `DROP INDEX "meanderaw"."IDX_993c332aad7f6c95a516d824f1"`,
    );
    await queryRunner.query(
      `DROP TABLE "meanderaw"."attribute_expressions_closure"`,
    );
    await queryRunner.query(
      `DROP INDEX "meanderaw"."IDX_da0cb35ee4019b7cc8256b6d98"`,
    );
    await queryRunner.query(
      `DROP INDEX "meanderaw"."IDX_f7dc01230ff00f8bbec34ade0b"`,
    );
    await queryRunner.query(`DROP TABLE "meanderaw"."meander_attributes"`);
    await queryRunner.query(
      `DROP INDEX "meanderaw"."attribute_expressions_parent_position"`,
    );
    await queryRunner.query(
      `DROP INDEX "meanderaw"."attribute_expressions_natural_key"`,
    );
    await queryRunner.query(`DROP TABLE "meanderaw"."attribute_expressions"`);
    await queryRunner.query(
      `DROP INDEX "meanderaw"."attributes_expression_id"`,
    );
    await queryRunner.query(`DROP INDEX "meanderaw"."attributes_parent_id"`);
    await queryRunner.query(`DROP TABLE "meanderaw"."attributes"`);
    // Last, since the cron database commits it at once, whatever happens here.
    await this.queryCronDatabase(
      queryRunner,
      `SELECT cron.unschedule(jobid) FROM cron.job WHERE jobname = 'ingest_analytical_data/' || $1::text || '/meanderaw'`,
    );
  }
}
