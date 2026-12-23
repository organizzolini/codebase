import { DataSource } from "typeorm";

import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Adds the number tags, the tag trees view and disabled tags, with their DuckLake copies in `enumerrans_analytical` and the ingest that keeps them current.
 */
export class Migration1798004906293 implements MigrationInterface {
  name = "Migration1798004906293";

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
      `CREATE TABLE "number_tags" ("value" bigint NOT NULL, "tag_id" uuid NOT NULL, CONSTRAINT "PK_059e62b3abdedd0008f9f26e528" PRIMARY KEY ("value", "tag_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "number_tags_tag_id_value" ON "number_tags" ("tag_id", "value")`,
    );
    await queryRunner.query(
      `ALTER TABLE "tags" ADD "is_disabled" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "number_tags" ADD CONSTRAINT "FK_f5995a08dae5df7d2d98d205f65" FOREIGN KEY ("tag_id") REFERENCES "tags"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(`CREATE VIEW "tag_trees" AS with recursive walk as (
    select id as ancestor_id, id as descendant_id from tags
    union
    select w.ancestor_id, e.target_node
    from walk as w
    inner join tag_edges as e on e.source_node = w.descendant_id
)
select ancestor_id, descendant_id from walk`);
    // TypeORM records the view in `typeorm_metadata` but never creates the table.
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "enumerrans"."typeorm_metadata" ("type" character varying NOT NULL, "database" character varying, "schema" character varying, "table" character varying, "name" character varying, "value" text)`,
    );
    await queryRunner.query(
      `INSERT INTO "enumerrans"."typeorm_metadata"("database", "schema", "table", "type", "name", "value") VALUES (DEFAULT, $1, DEFAULT, $2, $3, $4)`,
      [
        "enumerrans",
        "VIEW",
        "tag_trees",
        "with recursive walk as (\n    select id as ancestor_id, id as descendant_id from tags\n    union\n    select w.ancestor_id, e.target_node\n    from walk as w\n    inner join tag_edges as e on e.source_node = w.descendant_id\n)\nselect ancestor_id, descendant_id from walk",
      ],
    );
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
    await queryRunner.query(
      `CREATE SCHEMA IF NOT EXISTS enumerrans_analytical`,
    );
    await queryRunner.query(`CREATE TABLE enumerrans_analytical.numbers (
        abundancy double precision,
        abundancy_denominator bigint,
        abundancy_numerator bigint,
        aliquot_length smallint,
        aliquot_sum bigint,
        bi_unitary_divisor_sum bigint,
        divisor_count smallint,
        divisor_sum bigint,
        infinitary_divisor_sum bigint,
        quasi_aliquot_length smallint,
        quasi_aliquot_sum bigint,
        unitary_aliquot_sum bigint,
        unitary_divisor_count smallint,
        unitary_divisor_sum bigint,
        "value" bigint
      ) USING ducklake`);
    await queryRunner.query(`CREATE TABLE enumerrans_analytical.number_tags (
        "value" bigint,
        tag_id uuid
      ) USING ducklake`);
    await queryRunner.query(`CREATE TABLE enumerrans_analytical.tags (
        id uuid,
        created_at timestamptz,
        created_by uuid,
        updated_at timestamptz,
        updated_by uuid,
        "name" text,
        note text,
        rank smallint,
        slug text,
        is_disabled boolean,
        is_filterable boolean,
        is_groupable boolean,
        is_selectable boolean,
        is_sortable boolean
      ) USING ducklake`);
    await queryRunner.query(`CREATE TABLE enumerrans_analytical.tag_edges (
        source_node uuid,
        target_node uuid
      ) USING ducklake`);
    await queryRunner.query(`CREATE TABLE enumerrans_analytical.tag_trees (
        ancestor_id uuid,
        descendant_id uuid
      ) USING ducklake`);
    await queryRunner.query(
      `CALL ducklake.set_sort('enumerrans_analytical.numbers'::regclass, 'value')`,
    );
    await queryRunner.query(
      `CALL ducklake.set_sort('enumerrans_analytical.number_tags'::regclass, 'tag_id', 'value')`,
    );
    // The ingest: a mark on every write to a source table, the procedure that
    // copies, and its job. Frozen here, not imported from persistence.
    await queryRunner.query(
      `CREATE TABLE enumerrans_analytical.ingest_changes (changed_at timestamptz NOT NULL DEFAULT now())`,
    );
    await queryRunner.query(`CREATE OR REPLACE FUNCTION enumerrans_analytical.mark_analytical_change() RETURNS trigger
      LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $function$
      BEGIN INSERT INTO enumerrans_analytical.ingest_changes DEFAULT VALUES; RETURN NULL; END
      $function$`);
    await queryRunner.query(`CREATE TRIGGER mark_analytical_change
      AFTER INSERT OR UPDATE OR DELETE OR TRUNCATE ON enumerrans.numbers
      FOR EACH STATEMENT EXECUTE FUNCTION enumerrans_analytical.mark_analytical_change()`);
    await queryRunner.query(`CREATE TRIGGER mark_analytical_change
      AFTER INSERT OR UPDATE OR DELETE OR TRUNCATE ON enumerrans.number_tags
      FOR EACH STATEMENT EXECUTE FUNCTION enumerrans_analytical.mark_analytical_change()`);
    await queryRunner.query(`CREATE TRIGGER mark_analytical_change
      AFTER INSERT OR UPDATE OR DELETE OR TRUNCATE ON enumerrans.tags
      FOR EACH STATEMENT EXECUTE FUNCTION enumerrans_analytical.mark_analytical_change()`);
    await queryRunner.query(`CREATE TRIGGER mark_analytical_change
      AFTER INSERT OR UPDATE OR DELETE OR TRUNCATE ON enumerrans.tag_edges
      FOR EACH STATEMENT EXECUTE FUNCTION enumerrans_analytical.mark_analytical_change()`);
    await queryRunner.query(`CREATE OR REPLACE PROCEDURE enumerrans_analytical.ingest_analytical_data(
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
      `INSERT INTO enumerrans_analytical.ingest_changes DEFAULT VALUES`,
    );
    // Last, since the cron database commits it at once, whatever happens here.
    await this.queryCronDatabase(
      queryRunner,
      `SELECT cron.schedule_in_database('ingest_analytical_data/' || $1::text || '/enumerrans', '* * * * *', $command$SET TRANSACTION ISOLATION LEVEL REPEATABLE READ; CALL enumerrans_analytical.ingest_analytical_data('enumerrans', ARRAY['numbers', 'number_tags', 'tags', 'tag_edges', 'tag_trees'], only_if_changed => true)$command$, $1::text)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    // The schema, function and procedure stay: up replaces them.
    await queryRunner.query(
      `DROP TRIGGER IF EXISTS mark_analytical_change ON enumerrans.numbers`,
    );
    await queryRunner.query(
      `DROP TRIGGER IF EXISTS mark_analytical_change ON enumerrans.number_tags`,
    );
    await queryRunner.query(
      `DROP TRIGGER IF EXISTS mark_analytical_change ON enumerrans.tags`,
    );
    await queryRunner.query(
      `DROP TRIGGER IF EXISTS mark_analytical_change ON enumerrans.tag_edges`,
    );
    await queryRunner.query(
      `DROP TABLE IF EXISTS enumerrans_analytical.ingest_changes`,
    );
    await queryRunner.query(
      `DROP TABLE IF EXISTS enumerrans_analytical.numbers`,
    );
    await queryRunner.query(
      `DROP TABLE IF EXISTS enumerrans_analytical.number_tags`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS enumerrans_analytical.tags`);
    await queryRunner.query(
      `DROP TABLE IF EXISTS enumerrans_analytical.tag_edges`,
    );
    await queryRunner.query(
      `DROP TABLE IF EXISTS enumerrans_analytical.tag_trees`,
    );
    await queryRunner.query(
      `DELETE FROM "enumerrans"."typeorm_metadata" WHERE "type" = $1 AND "name" = $2 AND "schema" = $3`,
      ["VIEW", "tag_trees", "enumerrans"],
    );
    await queryRunner.query(`DROP VIEW "tag_trees"`);
    await queryRunner.query(`ALTER TABLE "tags" DROP COLUMN "is_disabled"`);
    await queryRunner.query(`DROP TABLE "number_tags"`);
    // Last, since the cron database commits it at once, whatever happens here.
    await this.queryCronDatabase(
      queryRunner,
      `SELECT cron.unschedule(jobid) FROM cron.job WHERE jobname = 'ingest_analytical_data/' || $1::text || '/enumerrans'`,
    );
  }
}
