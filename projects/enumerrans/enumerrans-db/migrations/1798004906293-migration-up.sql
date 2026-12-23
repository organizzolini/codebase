set local lock_timeout = '10s';

set local statement_timeout = '5min';

create table number_tags (
    "value" bigint not null,
    tag_id uuid not null,
    constraint "PK_059e62b3abdedd0008f9f26e528" primary key ("value", tag_id)
);

create index number_tags_tag_id_value on number_tags (tag_id, "value");

alter table tags add is_disabled boolean not null default false;

alter table number_tags add constraint "FK_f5995a08dae5df7d2d98d205f65" foreign key (tag_id) references tags (
    id
) on delete cascade on update no action;

create view tag_trees as with recursive walk as (
    select
        id as ancestor_id,
        id as descendant_id
    from tags
    union
    select
        w.ancestor_id,
        e.target_node
    from walk as w
    inner join tag_edges as e on w.descendant_id = e.source_node
)

select
    ancestor_id,
    descendant_id
from walk;

create table if not exists enumerrans.typeorm_metadata (
    "type" character varying not null,
    "database" character varying,
    "schema" character varying,
    "table" character varying,
    "name" character varying,
    "value" text
);

insert into enumerrans.typeorm_metadata ("database", "schema", "table", "type", "name", "value") values
    (default, $1, default, $2, $3, $4);

do $path$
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
      $path$;

create schema if not exists enumerrans_analytical;

create table enumerrans_analytical.numbers (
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
) using ducklake;

create table enumerrans_analytical.number_tags (
    "value" bigint,
    tag_id uuid
) using ducklake;

create table enumerrans_analytical.tags (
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
) using ducklake;

create table enumerrans_analytical.tag_edges (
    source_node uuid,
    target_node uuid
) using ducklake;

create table enumerrans_analytical.tag_trees (
    ancestor_id uuid,
    descendant_id uuid
) using ducklake;

call ducklake.set_sort('enumerrans_analytical.numbers'::regclass, 'value');

call ducklake.set_sort('enumerrans_analytical.number_tags'::regclass, 'tag_id', 'value');

create table enumerrans_analytical.ingest_changes (changed_at timestamptz not null default now());

create or replace function enumerrans_analytical.mark_analytical_change() returns trigger
language plpgsql security definer set search_path = pg_catalog as $function$
      BEGIN INSERT INTO enumerrans_analytical.ingest_changes DEFAULT VALUES; RETURN NULL; END
      $function$;

create trigger mark_analytical_change
after insert or update or delete or truncate on enumerrans.numbers
for each statement execute function enumerrans_analytical.mark_analytical_change();

create trigger mark_analytical_change
after insert or update or delete or truncate on enumerrans.number_tags
for each statement execute function enumerrans_analytical.mark_analytical_change();

create trigger mark_analytical_change
after insert or update or delete or truncate on enumerrans.tags
for each statement execute function enumerrans_analytical.mark_analytical_change();

create trigger mark_analytical_change
after insert or update or delete or truncate on enumerrans.tag_edges
for each statement execute function enumerrans_analytical.mark_analytical_change();

create or replace procedure enumerrans_analytical.ingest_analytical_data(
    schema text,
    tables text[],
    only_if_changed boolean default false,
    rebuild boolean default false
) language plpgsql as $procedure$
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
      -- A `<table>_source` view, when there is one, adds columns the source lacks.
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
$procedure$;

insert into enumerrans_analytical.ingest_changes default values;
