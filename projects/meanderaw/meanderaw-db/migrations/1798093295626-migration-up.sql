set local lock_timeout = '10s';

set local statement_timeout = '5min';

create table meanderaw.attributes (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    slug character varying(128) not null,
    note text,
    rank bigint not null,
    expression_id uuid,
    icon text,
    is_filterable boolean not null default true,
    is_filter_required boolean not null default false,
    is_groupable boolean not null default false,
    is_group_default boolean not null default false,
    is_selectable boolean not null default true,
    is_selected_default boolean not null default false,
    is_sortable boolean not null default false,
    is_sorted_default boolean not null default false,
    link text,
    "name" text not null,
    parent_id uuid,
    section text,
    "value" double precision,
    constraint attributes_natural_key unique (slug),
    constraint slug_kebab_case check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    constraint "PK_32216e2e61830211d3a5d7fa72c" primary key (id)
);

comment on column meanderaw.attributes.id is 'Primary key, a uuidv7 the database assigns on insert';

comment on column meanderaw.attributes.created_at is 'Timestamp when the record was created';

comment on column meanderaw.attributes.created_by is 'Identifier of the user or process that created the record';

comment on column meanderaw.attributes.updated_at is 'Timestamp when the record was last updated';

comment on column meanderaw.attributes.updated_by is 'Identifier of the user or process that last updated the record';

comment on column meanderaw.attributes.slug is 'The identifier, lower kebab case';

comment on column meanderaw.attributes.note is 'A short note on what the row is or stands for';

comment on column meanderaw.attributes.rank is 'The rank among the rows of its table';

create index attributes_parent_id on meanderaw.attributes (parent_id);

create unique index attributes_expression_id on meanderaw.attributes (expression_id);

create table meanderaw.attribute_expressions (
    id uuid not null default uuidv7(),
    created_at timestamp with time zone not null default now(),
    created_by uuid,
    updated_at timestamp with time zone not null default now(),
    updated_by uuid,
    attribute_id uuid,
    kind text not null,
    "operator" text,
    parent_id uuid,
    "position" smallint not null,
    "value" double precision,
    constraint attribute_expressions_kind check (
        (kind = 'attribute' and attribute_id is not null)
        or (kind = 'number' and "value" is not null)
        or (kind = 'operator' and "operator" is not null)
    ),
    constraint "PK_fbcc29fb6913162e1c56b0e1354" primary key (id)
);

comment on column meanderaw.attribute_expressions.id is 'Primary key, a uuidv7 the database assigns on insert';

comment on column meanderaw.attribute_expressions.created_at is 'Timestamp when the record was created';

comment on column meanderaw.attribute_expressions.created_by is
'Identifier of the user or process that created the record';

comment on column meanderaw.attribute_expressions.updated_at is 'Timestamp when the record was last updated';

comment on column meanderaw.attribute_expressions.updated_by is
'Identifier of the user or process that last updated the record';

create unique index attribute_expressions_natural_key on meanderaw.attribute_expressions (id);

create unique index attribute_expressions_parent_position on meanderaw.attribute_expressions (
    parent_id, "position"
) where parent_id is not null;

create table meanderaw.meander_attributes (
    meander_id uuid not null,
    attribute_id uuid not null,
    constraint "PK_3aad027c542d95504a1bfd90658" primary key (meander_id, attribute_id)
);

create index "IDX_f7dc01230ff00f8bbec34ade0b" on meanderaw.meander_attributes (meander_id);

create index "IDX_da0cb35ee4019b7cc8256b6d98" on meanderaw.meander_attributes (attribute_id);

create table meanderaw.attribute_expressions_closure (
    ancestor_id uuid not null,
    descendant_id uuid not null,
    constraint "PK_949f0412df424d1f2b77ac72bc1" primary key (ancestor_id, descendant_id)
);

create index "IDX_993c332aad7f6c95a516d824f1" on meanderaw.attribute_expressions_closure (ancestor_id);

create index "IDX_374f86c48d9072c1c3bd39787e" on meanderaw.attribute_expressions_closure (descendant_id);

alter table meanderaw.attributes add constraint "FK_2c77e1833671241eac14c044ca4" foreign key (
    expression_id
) references meanderaw.attribute_expressions (id) on delete set null on update no action;

alter table meanderaw.attributes add constraint "FK_0702649871193d82dcd49ee358d" foreign key (
    parent_id
) references meanderaw.attributes (id) on delete cascade on update no action;

alter table meanderaw.attribute_expressions add constraint "FK_4bcb57d9ba3e3a241fee4e91877" foreign key (
    attribute_id
) references meanderaw.attributes (id) on delete restrict on update no action;

alter table meanderaw.attribute_expressions add constraint "FK_8f3f2d1ad2f0f2e2d5737cf3828" foreign key (
    parent_id
) references meanderaw.attribute_expressions (id) on delete cascade on update no action;

alter table meanderaw.meander_attributes add constraint "FK_f7dc01230ff00f8bbec34ade0be" foreign key (
    meander_id
) references meanders (id) on delete cascade on update cascade;

alter table meanderaw.meander_attributes add constraint "FK_da0cb35ee4019b7cc8256b6d989" foreign key (
    attribute_id
) references meanderaw.attributes (id) on delete cascade on update cascade;

alter table meanderaw.attribute_expressions_closure add constraint "FK_993c332aad7f6c95a516d824f1d" foreign key (
    ancestor_id
) references meanderaw.attribute_expressions (id) on delete cascade on update no action;

alter table meanderaw.attribute_expressions_closure add constraint "FK_374f86c48d9072c1c3bd39787e8" foreign key (
    descendant_id
) references meanderaw.attribute_expressions (id) on delete cascade on update no action;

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

call ducklake.set_option('parquet_version', 2);

call ducklake.set_option('parquet_compression', 'uncompressed');

create schema if not exists meanderaw_analytical;

create table meanderaw_analytical.meanders (
    id uuid,
    code text,
    "columns" bigint,
    "rows" bigint,
    repeats bigint,
    lattice text,
    is_hardcoded boolean,
    symmetrical_codes text
) using ducklake;

create table meanderaw_analytical.meander_attributes (
    meander_id uuid,
    attribute_id uuid
) using ducklake;

create table meanderaw_analytical.attributes (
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
) using ducklake;

create table meanderaw_analytical.attribute_expressions (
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
) using ducklake;

call ducklake.set_sort('meanderaw_analytical.meanders'::regclass, 'rows', 'columns', 'code');

call ducklake.set_sort('meanderaw_analytical.meander_attributes'::regclass, 'attribute_id', 'meander_id');

create table meanderaw_analytical.ingest_changes (changed_at timestamptz not null default now());

create or replace function meanderaw_analytical.mark_analytical_change() returns trigger
language plpgsql security definer set search_path = pg_catalog as $function$
      BEGIN INSERT INTO meanderaw_analytical.ingest_changes DEFAULT VALUES; RETURN NULL; END
      $function$;

create trigger mark_analytical_change
after insert or update or delete or truncate on meanderaw.meanders
for each statement execute function meanderaw_analytical.mark_analytical_change();

create trigger mark_analytical_change
after insert or update or delete or truncate on meanderaw.meander_attributes
for each statement execute function meanderaw_analytical.mark_analytical_change();

create trigger mark_analytical_change
after insert or update or delete or truncate on meanderaw.attributes
for each statement execute function meanderaw_analytical.mark_analytical_change();

create trigger mark_analytical_change
after insert or update or delete or truncate on meanderaw.attribute_expressions
for each statement execute function meanderaw_analytical.mark_analytical_change();

create or replace procedure meanderaw_analytical.ingest_analytical_data(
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

insert into meanderaw_analytical.ingest_changes default values;
