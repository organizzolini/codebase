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
    "value" bigint,
    magnitude boolean, magnitude_1_10 boolean, magnitude_11_100 boolean,
    magnitude_101_1000 boolean, magnitude_1001_10000 boolean, magnitude_10001_100000 boolean,
    magnitude_100001_1000000 boolean, primality boolean, unit boolean,
    prime boolean, mersenne_prime boolean, composite boolean,
    perfection boolean, exact_ratio boolean, multi_perfect boolean,
    deficient boolean, perfect boolean, tri_perfect boolean,
    quad_perfect boolean, hemi_perfect boolean, near_misses boolean,
    almost_perfect boolean, near_perfect boolean, quasi_deficient boolean,
    quasi_perfect boolean, chosen_divisors boolean, semi_perfect boolean,
    unitary_perfect boolean, bi_unitary_perfect boolean, infinitary_perfect boolean,
    divisor_averages boolean, harmonic boolean, sublime boolean,
    divisor_rich boolean, highly_composite boolean, superabundant boolean,
    colossally_abundant boolean, robin_violator boolean, friendliness boolean,
    friendly boolean, solitary boolean, friendliness_unknown boolean,
    aliquot boolean, abundance boolean, abundant boolean,
    primitive_abundant boolean, weird boolean, aliquot_fate boolean,
    terminates boolean, in_a_loop boolean, amicable boolean,
    sociable boolean, joins_a_loop boolean, aspiring boolean,
    socially_aspiring boolean, unresolved boolean, touchability boolean,
    touchable boolean, untouchable boolean, quasi_aliquot boolean,
    quasi_abundance boolean, quasi_abundant boolean, quasi_aliquot_fate boolean,
    quasi_terminates boolean, in_a_quasi_loop boolean, betrothed boolean,
    quasi_sociable boolean, joins_a_quasi_loop boolean, quasi_aspiring boolean,
    quasi_socially_aspiring boolean, quasi_unresolved boolean, quasi_touchability boolean,
    quasi_touchable boolean, quasi_untouchable boolean
) using ducklake;

call ducklake.set_sort('enumerrans_analytical.numbers'::regclass, 'value');

create view enumerrans_analytical.numbers_source as
with tagged as (
    select
        link."value",
        count(*) filter (where tag.slug = 'magnitude') > 0 as magnitude,
        count(*) filter (where tag.slug = 'magnitude-1-10') > 0 as magnitude_1_10,
        count(*) filter (where tag.slug = 'magnitude-11-100') > 0 as magnitude_11_100,
        count(*) filter (where tag.slug = 'magnitude-101-1000') > 0 as magnitude_101_1000,
        count(*) filter (where tag.slug = 'magnitude-1001-10000') > 0 as magnitude_1001_10000,
        count(*) filter (where tag.slug = 'magnitude-10001-100000') > 0 as magnitude_10001_100000,
        count(*) filter (where tag.slug = 'magnitude-100001-1000000') > 0 as magnitude_100001_1000000,
        count(*) filter (where tag.slug = 'primality') > 0 as primality,
        count(*) filter (where tag.slug = 'unit') > 0 as unit,
        count(*) filter (where tag.slug = 'prime') > 0 as prime,
        count(*) filter (where tag.slug = 'mersenne-prime') > 0 as mersenne_prime,
        count(*) filter (where tag.slug = 'composite') > 0 as composite,
        count(*) filter (where tag.slug = 'perfection') > 0 as perfection,
        count(*) filter (where tag.slug = 'exact-ratio') > 0 as exact_ratio,
        count(*) filter (where tag.slug = 'multi-perfect') > 0 as multi_perfect,
        count(*) filter (where tag.slug = 'deficient') > 0 as deficient,
        count(*) filter (where tag.slug = 'perfect') > 0 as perfect,
        count(*) filter (where tag.slug = 'tri-perfect') > 0 as tri_perfect,
        count(*) filter (where tag.slug = 'quad-perfect') > 0 as quad_perfect,
        count(*) filter (where tag.slug = 'hemi-perfect') > 0 as hemi_perfect,
        count(*) filter (where tag.slug = 'near-misses') > 0 as near_misses,
        count(*) filter (where tag.slug = 'almost-perfect') > 0 as almost_perfect,
        count(*) filter (where tag.slug = 'near-perfect') > 0 as near_perfect,
        count(*) filter (where tag.slug = 'quasi-deficient') > 0 as quasi_deficient,
        count(*) filter (where tag.slug = 'quasi-perfect') > 0 as quasi_perfect,
        count(*) filter (where tag.slug = 'chosen-divisors') > 0 as chosen_divisors,
        count(*) filter (where tag.slug = 'semi-perfect') > 0 as semi_perfect,
        count(*) filter (where tag.slug = 'unitary-perfect') > 0 as unitary_perfect,
        count(*) filter (where tag.slug = 'bi-unitary-perfect') > 0 as bi_unitary_perfect,
        count(*) filter (where tag.slug = 'infinitary-perfect') > 0 as infinitary_perfect,
        count(*) filter (where tag.slug = 'divisor-averages') > 0 as divisor_averages,
        count(*) filter (where tag.slug = 'harmonic') > 0 as harmonic,
        count(*) filter (where tag.slug = 'sublime') > 0 as sublime,
        count(*) filter (where tag.slug = 'divisor-rich') > 0 as divisor_rich,
        count(*) filter (where tag.slug = 'highly-composite') > 0 as highly_composite,
        count(*) filter (where tag.slug = 'superabundant') > 0 as superabundant,
        count(*) filter (where tag.slug = 'colossally-abundant') > 0 as colossally_abundant,
        count(*) filter (where tag.slug = 'robin-violator') > 0 as robin_violator,
        count(*) filter (where tag.slug = 'friendliness') > 0 as friendliness,
        count(*) filter (where tag.slug = 'friendly') > 0 as friendly,
        count(*) filter (where tag.slug = 'solitary') > 0 as solitary,
        count(*) filter (where tag.slug = 'friendliness-unknown') > 0 as friendliness_unknown,
        count(*) filter (where tag.slug = 'aliquot') > 0 as aliquot,
        count(*) filter (where tag.slug = 'abundance') > 0 as abundance,
        count(*) filter (where tag.slug = 'abundant') > 0 as abundant,
        count(*) filter (where tag.slug = 'primitive-abundant') > 0 as primitive_abundant,
        count(*) filter (where tag.slug = 'weird') > 0 as weird,
        count(*) filter (where tag.slug = 'aliquot-fate') > 0 as aliquot_fate,
        count(*) filter (where tag.slug = 'terminates') > 0 as terminates,
        count(*) filter (where tag.slug = 'in-a-loop') > 0 as in_a_loop,
        count(*) filter (where tag.slug = 'amicable') > 0 as amicable,
        count(*) filter (where tag.slug = 'sociable') > 0 as sociable,
        count(*) filter (where tag.slug = 'joins-a-loop') > 0 as joins_a_loop,
        count(*) filter (where tag.slug = 'aspiring') > 0 as aspiring,
        count(*) filter (where tag.slug = 'socially-aspiring') > 0 as socially_aspiring,
        count(*) filter (where tag.slug = 'unresolved') > 0 as unresolved,
        count(*) filter (where tag.slug = 'touchability') > 0 as touchability,
        count(*) filter (where tag.slug = 'touchable') > 0 as touchable,
        count(*) filter (where tag.slug = 'untouchable') > 0 as untouchable,
        count(*) filter (where tag.slug = 'quasi-aliquot') > 0 as quasi_aliquot,
        count(*) filter (where tag.slug = 'quasi-abundance') > 0 as quasi_abundance,
        count(*) filter (where tag.slug = 'quasi-abundant') > 0 as quasi_abundant,
        count(*) filter (where tag.slug = 'quasi-aliquot-fate') > 0 as quasi_aliquot_fate,
        count(*) filter (where tag.slug = 'quasi-terminates') > 0 as quasi_terminates,
        count(*) filter (where tag.slug = 'in-a-quasi-loop') > 0 as in_a_quasi_loop,
        count(*) filter (where tag.slug = 'betrothed') > 0 as betrothed,
        count(*) filter (where tag.slug = 'quasi-sociable') > 0 as quasi_sociable,
        count(*) filter (where tag.slug = 'joins-a-quasi-loop') > 0 as joins_a_quasi_loop,
        count(*) filter (where tag.slug = 'quasi-aspiring') > 0 as quasi_aspiring,
        count(*) filter (where tag.slug = 'quasi-socially-aspiring') > 0 as quasi_socially_aspiring,
        count(*) filter (where tag.slug = 'quasi-unresolved') > 0 as quasi_unresolved,
        count(*) filter (where tag.slug = 'quasi-touchability') > 0 as quasi_touchability,
        count(*) filter (where tag.slug = 'quasi-touchable') > 0 as quasi_touchable,
        count(*) filter (where tag.slug = 'quasi-untouchable') > 0 as quasi_untouchable
    from enumerrans.number_tags as link
    inner join enumerrans.tag_trees as tree on link.tag_id = tree.descendant_id
    inner join enumerrans.tags as tag on tree.ancestor_id = tag.id
    group by link."value"
)

select
    numbers.abundancy,
    numbers.abundancy_denominator,
    numbers.abundancy_numerator,
    numbers.aliquot_length,
    numbers.aliquot_sum,
    numbers.bi_unitary_divisor_sum,
    numbers.divisor_count,
    numbers.divisor_sum,
    numbers.infinitary_divisor_sum,
    numbers.quasi_aliquot_length,
    numbers.quasi_aliquot_sum,
    numbers.unitary_aliquot_sum,
    numbers.unitary_divisor_count,
    numbers.unitary_divisor_sum,
    numbers."value",
    coalesce(tagged.magnitude, false) as magnitude,
    coalesce(tagged.magnitude_1_10, false) as magnitude_1_10,
    coalesce(tagged.magnitude_11_100, false) as magnitude_11_100,
    coalesce(tagged.magnitude_101_1000, false) as magnitude_101_1000,
    coalesce(tagged.magnitude_1001_10000, false) as magnitude_1001_10000,
    coalesce(tagged.magnitude_10001_100000, false) as magnitude_10001_100000,
    coalesce(tagged.magnitude_100001_1000000, false) as magnitude_100001_1000000,
    coalesce(tagged.primality, false) as primality,
    coalesce(tagged.unit, false) as unit,
    coalesce(tagged.prime, false) as prime,
    coalesce(tagged.mersenne_prime, false) as mersenne_prime,
    coalesce(tagged.composite, false) as composite,
    coalesce(tagged.perfection, false) as perfection,
    coalesce(tagged.exact_ratio, false) as exact_ratio,
    coalesce(tagged.multi_perfect, false) as multi_perfect,
    coalesce(tagged.deficient, false) as deficient,
    coalesce(tagged.perfect, false) as perfect,
    coalesce(tagged.tri_perfect, false) as tri_perfect,
    coalesce(tagged.quad_perfect, false) as quad_perfect,
    coalesce(tagged.hemi_perfect, false) as hemi_perfect,
    coalesce(tagged.near_misses, false) as near_misses,
    coalesce(tagged.almost_perfect, false) as almost_perfect,
    coalesce(tagged.near_perfect, false) as near_perfect,
    coalesce(tagged.quasi_deficient, false) as quasi_deficient,
    coalesce(tagged.quasi_perfect, false) as quasi_perfect,
    coalesce(tagged.chosen_divisors, false) as chosen_divisors,
    coalesce(tagged.semi_perfect, false) as semi_perfect,
    coalesce(tagged.unitary_perfect, false) as unitary_perfect,
    coalesce(tagged.bi_unitary_perfect, false) as bi_unitary_perfect,
    coalesce(tagged.infinitary_perfect, false) as infinitary_perfect,
    coalesce(tagged.divisor_averages, false) as divisor_averages,
    coalesce(tagged.harmonic, false) as harmonic,
    coalesce(tagged.sublime, false) as sublime,
    coalesce(tagged.divisor_rich, false) as divisor_rich,
    coalesce(tagged.highly_composite, false) as highly_composite,
    coalesce(tagged.superabundant, false) as superabundant,
    coalesce(tagged.colossally_abundant, false) as colossally_abundant,
    coalesce(tagged.robin_violator, false) as robin_violator,
    coalesce(tagged.friendliness, false) as friendliness,
    coalesce(tagged.friendly, false) as friendly,
    coalesce(tagged.solitary, false) as solitary,
    coalesce(tagged.friendliness_unknown, false) as friendliness_unknown,
    coalesce(tagged.aliquot, false) as aliquot,
    coalesce(tagged.abundance, false) as abundance,
    coalesce(tagged.abundant, false) as abundant,
    coalesce(tagged.primitive_abundant, false) as primitive_abundant,
    coalesce(tagged.weird, false) as weird,
    coalesce(tagged.aliquot_fate, false) as aliquot_fate,
    coalesce(tagged.terminates, false) as terminates,
    coalesce(tagged.in_a_loop, false) as in_a_loop,
    coalesce(tagged.amicable, false) as amicable,
    coalesce(tagged.sociable, false) as sociable,
    coalesce(tagged.joins_a_loop, false) as joins_a_loop,
    coalesce(tagged.aspiring, false) as aspiring,
    coalesce(tagged.socially_aspiring, false) as socially_aspiring,
    coalesce(tagged.unresolved, false) as unresolved,
    coalesce(tagged.touchability, false) as touchability,
    coalesce(tagged.touchable, false) as touchable,
    coalesce(tagged.untouchable, false) as untouchable,
    coalesce(tagged.quasi_aliquot, false) as quasi_aliquot,
    coalesce(tagged.quasi_abundance, false) as quasi_abundance,
    coalesce(tagged.quasi_abundant, false) as quasi_abundant,
    coalesce(tagged.quasi_aliquot_fate, false) as quasi_aliquot_fate,
    coalesce(tagged.quasi_terminates, false) as quasi_terminates,
    coalesce(tagged.in_a_quasi_loop, false) as in_a_quasi_loop,
    coalesce(tagged.betrothed, false) as betrothed,
    coalesce(tagged.quasi_sociable, false) as quasi_sociable,
    coalesce(tagged.joins_a_quasi_loop, false) as joins_a_quasi_loop,
    coalesce(tagged.quasi_aspiring, false) as quasi_aspiring,
    coalesce(tagged.quasi_socially_aspiring, false) as quasi_socially_aspiring,
    coalesce(tagged.quasi_unresolved, false) as quasi_unresolved,
    coalesce(tagged.quasi_touchability, false) as quasi_touchability,
    coalesce(tagged.quasi_touchable, false) as quasi_touchable,
    coalesce(tagged.quasi_untouchable, false) as quasi_untouchable
from enumerrans.numbers
left join tagged on numbers."value" = tagged."value";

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
