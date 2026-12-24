import { DataSource } from "typeorm";

import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Adds the DuckLake copies of the lexemes and inflections in `lexico_analytical`, with the ingest that keeps them current.
 */
export class Migration1798200000000 implements MigrationInterface {
  name = "Migration1798200000000";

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
    await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS lexico_analytical`);
    await queryRunner.query(`CREATE TABLE lexico_analytical.lexemes (
        id uuid,
        created_at timestamptz,
        created_by uuid,
        updated_at timestamptz,
        updated_by uuid,
        deleted_at timestamptz,
        deleted_by uuid,
        disambiguator bigint,
        etymology text,
        lemma text,
        part_of_speech text,
        first_letter text,
        frequency bigint
      ) USING ducklake`);
    await queryRunner.query(`CREATE TABLE lexico_analytical.inflections (
        id uuid,
        lexeme_id uuid,
        "type" text,
        declension text,
        conjugation text,
        gender text,
        degree text,
        adverb_type text,
        "case" text,
        other text
      ) USING ducklake`);
    // The ingest: a mark on every write to a source table, the procedure that
    // copies, and its job. Frozen here, not imported from persistence.
    await queryRunner.query(
      `CREATE TABLE lexico_analytical.ingest_changes (changed_at timestamptz NOT NULL DEFAULT now())`,
    );
    await queryRunner.query(`CREATE OR REPLACE FUNCTION lexico_analytical.mark_analytical_change() RETURNS trigger
      LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $function$
      BEGIN INSERT INTO lexico_analytical.ingest_changes DEFAULT VALUES; RETURN NULL; END
      $function$`);
    await queryRunner.query(`CREATE TRIGGER mark_analytical_change
      AFTER INSERT OR UPDATE OR DELETE OR TRUNCATE ON lexico.inflections
      FOR EACH STATEMENT EXECUTE FUNCTION lexico_analytical.mark_analytical_change()`);
    await queryRunner.query(`CREATE TRIGGER mark_analytical_change
      AFTER INSERT OR UPDATE OR DELETE OR TRUNCATE ON lexico.lexemes
      FOR EACH STATEMENT EXECUTE FUNCTION lexico_analytical.mark_analytical_change()`);
    await queryRunner.query(`CREATE OR REPLACE PROCEDURE lexico_analytical.ingest_analytical_data(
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
  staged text;
  enumerated boolean;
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
      -- A <table>_source view, when there is one, adds columns the source lacks.
      source := coalesce(
        to_regclass(format('%I.%I', analytical, target || '_source')),
        format('%I.%I', schema, target)::regclass
      );
      SELECT string_agg(quote_ident(copy.attname), ', ' ORDER BY copy.attnum),
          string_agg(
            format(CASE WHEN enum.found THEN '%I::text AS %1$I' ELSE '%I' END, copy.attname),
            ', ' ORDER BY copy.attnum
          ),
          count(*) FILTER (WHERE enum.found) > 0
        INTO columns, staged, enumerated
        FROM pg_attribute AS copy
        LEFT JOIN pg_attribute AS origin
          ON origin.attrelid = source AND origin.attname = copy.attname AND NOT origin.attisdropped
        CROSS JOIN LATERAL (
          SELECT EXISTS (SELECT FROM pg_enum WHERE enumtypid = origin.atttypid) AS found
        ) AS enum
        WHERE copy.attrelid = relation::regclass AND copy.attnum > 0 AND NOT copy.attisdropped;
      EXECUTE format('TRUNCATE %s', relation);
      -- DuckDB cannot read an enum, so such rows are staged as text in Postgres.
      IF enumerated THEN
        EXECUTE format('CREATE TEMPORARY TABLE %I ON COMMIT DROP AS SELECT %s FROM %s', target || '_staged', staged, source);
        EXECUTE format('INSERT INTO %s (%s) SELECT %s FROM pg_temp.%I', relation, columns, columns, target || '_staged');
        EXECUTE format('DROP TABLE pg_temp.%I', target || '_staged');
      ELSE
        EXECUTE format('INSERT INTO %s (%s) SELECT %s FROM %s', relation, columns, columns, source);
      END IF;
    END LOOP;
  END IF;

  PERFORM ducklake.raw_query(format('SET memory_limit = %L', current_setting('duckdb.max_memory')));
END
$procedure$`);
    // So the first run ingests the rows already there.
    await queryRunner.query(
      `INSERT INTO lexico_analytical.ingest_changes DEFAULT VALUES`,
    );
    // Last, since the cron database commits it at once, whatever happens here.
    await this.queryCronDatabase(
      queryRunner,
      `SELECT cron.schedule_in_database('ingest_analytical_data/' || $1::text || '/lexico', '* * * * *', $command$SET TRANSACTION ISOLATION LEVEL REPEATABLE READ; CALL lexico_analytical.ingest_analytical_data('lexico', ARRAY['inflections', 'lexemes'], only_if_changed => true)$command$, $1::text)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    // The schema, function and procedure stay: up replaces them.
    await queryRunner.query(
      `DROP TRIGGER IF EXISTS mark_analytical_change ON lexico.inflections`,
    );
    await queryRunner.query(
      `DROP TRIGGER IF EXISTS mark_analytical_change ON lexico.lexemes`,
    );
    await queryRunner.query(
      `DROP TABLE IF EXISTS lexico_analytical.ingest_changes`,
    );
    await queryRunner.query(
      `DROP TABLE IF EXISTS lexico_analytical.inflections`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS lexico_analytical.lexemes`);
    // Last, since the cron database commits it at once, whatever happens here.
    await this.queryCronDatabase(
      queryRunner,
      `SELECT cron.unschedule(jobid) FROM cron.job WHERE jobname = 'ingest_analytical_data/' || $1::text || '/lexico'`,
    );
  }
}
