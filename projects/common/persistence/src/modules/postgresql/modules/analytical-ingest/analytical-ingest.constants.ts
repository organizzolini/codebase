// 🔐 Private Constants

/** Caps the backend's DuckLake DuckDB, which ignores `duckdb.max_memory`. */
const setDuckLakeMemoryLimit = (value: string): string =>
  `ducklake.raw_query(format('SET memory_limit = %L', ${value}))`;

/** The README records its measured peak. */
const INGEST_MEMORY_LIMIT = "256MB";

/** How young a snapshot must be to stay. */
const SNAPSHOT_RETENTION = "10 minutes";

/** The spill check, as PL/pgSQL with `spill text` in scope. */
const setDuckLakeSpillDirectory = `SELECT configured['directory']::text INTO spill
    FROM ducklake.query('SELECT current_setting(''temp_directory'') AS directory') AS configured;
  IF coalesce(spill, '') = '' THEN
    PERFORM ducklake.raw_query(
      format('SET temp_directory = %L', current_setting('ducklake.default_table_path') || '/.spill')
    );
  END IF;`;

// 🔑 Public Constants

/** pg_cron's database; `cron.database_name` is superuser-only. */
export const CRON_DATABASE = "cron";

/** Across every API; the README adds up their memory. */
export const MAX_CONCURRENT_ANALYTICAL_QUERIES = 4;

/** Their numbers, as advisory locks. */
const PLACES = `generate_series(1, ${String(MAX_CONCURRENT_ANALYTICAL_QUERIES)}) AS place`;

/** Takes a free place for the transaction, or waits for one. */
export const TAKE_ANALYTICAL_QUERY_PLACE_SQL = `SELECT CASE
  WHEN NOT EXISTS (SELECT FROM ${PLACES} WHERE pg_try_advisory_xact_lock(1, place))
  THEN (
    SELECT pg_advisory_xact_lock(1, place)::text FROM (
      SELECT place FROM ${PLACES}
      LEFT JOIN pg_locks ON locktype = 'advisory' AND classid = 1 AND objid = place
        AND database = (SELECT oid FROM pg_database WHERE datname = current_database())
      GROUP BY place ORDER BY count(locktype), random() LIMIT 1
    ) AS shortest
  )
END`;

/** Bounds one analytical statement; four of the slowest take 43 s. */
export const ANALYTICAL_STATEMENT_TIMEOUT = "60s";

/** Bounds each statement of the query's transaction. */
export const SET_ANALYTICAL_STATEMENT_TIMEOUT_SQL = `SET LOCAL statement_timeout = '${ANALYTICAL_STATEMENT_TIMEOUT}'`;

/** Reloads DuckLake's catalogue, which a rollback can wipe from the session. */
export const RECYCLE_DUCKLAKE_SQL = "call ducklake.recycle_ddb()";

/** How long a repair waits for the recycle, unbounded by statement timeouts. */
export const RECYCLE_TIMEOUT_MILLISECONDS = 5000;

/** Caps a session's DuckLake queries at `duckdb.max_memory`. */
export const SET_DUCKLAKE_MEMORY_LIMIT_SQL = `SELECT ${setDuckLakeMemoryLimit("current_setting('duckdb.max_memory')")}`;

/** Returns the session to the server's DuckLake threads; -1 is unset. */
export const RESET_DUCKLAKE_THREADS_SQL = `SELECT ducklake.raw_query(CASE current_setting('ducklake.threads') WHEN '-1' THEN 'RESET threads' ELSE 'SET threads = ' || current_setting('ducklake.threads') END)`;

/** Sets the session's DuckLake threads, which outlast the transaction. */
export const setDuckLakeThreadsSql = (threads: number): string =>
  `SELECT ducklake.raw_query('SET threads = ${String(threads)}')`;

/** Frees what a query left in the session's DuckDB. */
export const FREE_DUCKLAKE_MEMORY_SQL = `SELECT ${setDuckLakeMemoryLimit("'16MB'")}`;

/** Sets DuckDB's spill directory once: DuckDB refuses a second. */
export const SET_DUCKLAKE_SPILL_DIRECTORY_SQL = `DO $spill$ DECLARE spill text; BEGIN ${setDuckLakeSpillDirectory} END $spill$`;

/** The database's latest DuckLake snapshot, which every change to a copy advances. */
export const ANALYTICAL_SNAPSHOT_SQL =
  "SELECT max(snapshot_id) AS snapshot FROM ducklake.ducklake_snapshot";

/** A name safe to put into SQL unquoted. */
export const IDENTIFIER_PATTERN = /^[a-z_][a-z0-9_]*$/;

/** The procedure; `__ANALYTICAL__` becomes `<schema>_analytical`. */
export const INGEST_PROCEDURE_SQL = `
CREATE OR REPLACE PROCEDURE __ANALYTICAL__.ingest_analytical_data(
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
  PERFORM ${setDuckLakeMemoryLimit(`'${INGEST_MEMORY_LIMIT}'`)};
  -- pg_ducklake's DuckDB has nowhere to spill by default, and refuses a second
  -- directory once one has been used.
  ${setDuckLakeSpillDirectory}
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
      'CALL ducklake_expire_snapshots(''pgducklake'', older_than => now() - INTERVAL ''${SNAPSHOT_RETENTION}'')'
    );
    FOREACH target IN ARRAY tables LOOP
      relation := format('%I.%I', analytical, target);
      -- A \`<table>_source\` view, when there is one, adds columns the source lacks.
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

  PERFORM ${setDuckLakeMemoryLimit("current_setting('duckdb.max_memory')")};
END
$procedure$`;
