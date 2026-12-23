import { DataSource } from "typeorm";

import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Adds the number tags, the tag trees view and disabled tags, with the DuckLake copy of the numbers, one boolean column per tag, and the ingest that keeps it current.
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
    inner join tag_edges as e on w.descendant_id = e.source_node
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
        "with recursive walk as (\n    select id as ancestor_id, id as descendant_id from tags\n    union\n    select w.ancestor_id, e.target_node\n    from walk as w\n    inner join tag_edges as e on w.descendant_id = e.source_node\n)\nselect ancestor_id, descendant_id from walk",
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
      ) USING ducklake`);
    await queryRunner.query(
      `CALL ducklake.set_sort('enumerrans_analytical.numbers'::regclass, 'value')`,
    );
    // The ingest reads this in place of `numbers`: a number is under a tag when
    // it carries the tag or one beneath it.
    await queryRunner.query(`CREATE VIEW enumerrans_analytical.numbers_source AS
      WITH tagged AS (
        SELECT
          link."value",
          count(*) FILTER (WHERE tag.slug = 'magnitude') > 0 AS magnitude, count(*) FILTER (WHERE tag.slug = 'magnitude-1-10') > 0 AS magnitude_1_10,
          count(*) FILTER (WHERE tag.slug = 'magnitude-11-100') > 0 AS magnitude_11_100, count(*) FILTER (WHERE tag.slug = 'magnitude-101-1000') > 0 AS magnitude_101_1000,
          count(*) FILTER (WHERE tag.slug = 'magnitude-1001-10000') > 0 AS magnitude_1001_10000, count(*) FILTER (WHERE tag.slug = 'magnitude-10001-100000') > 0 AS magnitude_10001_100000,
          count(*) FILTER (WHERE tag.slug = 'magnitude-100001-1000000') > 0 AS magnitude_100001_1000000, count(*) FILTER (WHERE tag.slug = 'primality') > 0 AS primality,
          count(*) FILTER (WHERE tag.slug = 'unit') > 0 AS unit, count(*) FILTER (WHERE tag.slug = 'prime') > 0 AS prime,
          count(*) FILTER (WHERE tag.slug = 'mersenne-prime') > 0 AS mersenne_prime, count(*) FILTER (WHERE tag.slug = 'composite') > 0 AS composite,
          count(*) FILTER (WHERE tag.slug = 'perfection') > 0 AS perfection, count(*) FILTER (WHERE tag.slug = 'exact-ratio') > 0 AS exact_ratio,
          count(*) FILTER (WHERE tag.slug = 'multi-perfect') > 0 AS multi_perfect, count(*) FILTER (WHERE tag.slug = 'deficient') > 0 AS deficient,
          count(*) FILTER (WHERE tag.slug = 'perfect') > 0 AS perfect, count(*) FILTER (WHERE tag.slug = 'tri-perfect') > 0 AS tri_perfect,
          count(*) FILTER (WHERE tag.slug = 'quad-perfect') > 0 AS quad_perfect, count(*) FILTER (WHERE tag.slug = 'hemi-perfect') > 0 AS hemi_perfect,
          count(*) FILTER (WHERE tag.slug = 'near-misses') > 0 AS near_misses, count(*) FILTER (WHERE tag.slug = 'almost-perfect') > 0 AS almost_perfect,
          count(*) FILTER (WHERE tag.slug = 'near-perfect') > 0 AS near_perfect, count(*) FILTER (WHERE tag.slug = 'quasi-deficient') > 0 AS quasi_deficient,
          count(*) FILTER (WHERE tag.slug = 'quasi-perfect') > 0 AS quasi_perfect, count(*) FILTER (WHERE tag.slug = 'chosen-divisors') > 0 AS chosen_divisors,
          count(*) FILTER (WHERE tag.slug = 'semi-perfect') > 0 AS semi_perfect, count(*) FILTER (WHERE tag.slug = 'unitary-perfect') > 0 AS unitary_perfect,
          count(*) FILTER (WHERE tag.slug = 'bi-unitary-perfect') > 0 AS bi_unitary_perfect, count(*) FILTER (WHERE tag.slug = 'infinitary-perfect') > 0 AS infinitary_perfect,
          count(*) FILTER (WHERE tag.slug = 'divisor-averages') > 0 AS divisor_averages, count(*) FILTER (WHERE tag.slug = 'harmonic') > 0 AS harmonic,
          count(*) FILTER (WHERE tag.slug = 'sublime') > 0 AS sublime, count(*) FILTER (WHERE tag.slug = 'divisor-rich') > 0 AS divisor_rich,
          count(*) FILTER (WHERE tag.slug = 'highly-composite') > 0 AS highly_composite, count(*) FILTER (WHERE tag.slug = 'superabundant') > 0 AS superabundant,
          count(*) FILTER (WHERE tag.slug = 'colossally-abundant') > 0 AS colossally_abundant, count(*) FILTER (WHERE tag.slug = 'robin-violator') > 0 AS robin_violator,
          count(*) FILTER (WHERE tag.slug = 'friendliness') > 0 AS friendliness, count(*) FILTER (WHERE tag.slug = 'friendly') > 0 AS friendly,
          count(*) FILTER (WHERE tag.slug = 'solitary') > 0 AS solitary, count(*) FILTER (WHERE tag.slug = 'friendliness-unknown') > 0 AS friendliness_unknown,
          count(*) FILTER (WHERE tag.slug = 'aliquot') > 0 AS aliquot, count(*) FILTER (WHERE tag.slug = 'abundance') > 0 AS abundance,
          count(*) FILTER (WHERE tag.slug = 'abundant') > 0 AS abundant, count(*) FILTER (WHERE tag.slug = 'primitive-abundant') > 0 AS primitive_abundant,
          count(*) FILTER (WHERE tag.slug = 'weird') > 0 AS weird, count(*) FILTER (WHERE tag.slug = 'aliquot-fate') > 0 AS aliquot_fate,
          count(*) FILTER (WHERE tag.slug = 'terminates') > 0 AS terminates, count(*) FILTER (WHERE tag.slug = 'in-a-loop') > 0 AS in_a_loop,
          count(*) FILTER (WHERE tag.slug = 'amicable') > 0 AS amicable, count(*) FILTER (WHERE tag.slug = 'sociable') > 0 AS sociable,
          count(*) FILTER (WHERE tag.slug = 'joins-a-loop') > 0 AS joins_a_loop, count(*) FILTER (WHERE tag.slug = 'aspiring') > 0 AS aspiring,
          count(*) FILTER (WHERE tag.slug = 'socially-aspiring') > 0 AS socially_aspiring, count(*) FILTER (WHERE tag.slug = 'unresolved') > 0 AS unresolved,
          count(*) FILTER (WHERE tag.slug = 'touchability') > 0 AS touchability, count(*) FILTER (WHERE tag.slug = 'touchable') > 0 AS touchable,
          count(*) FILTER (WHERE tag.slug = 'untouchable') > 0 AS untouchable, count(*) FILTER (WHERE tag.slug = 'quasi-aliquot') > 0 AS quasi_aliquot,
          count(*) FILTER (WHERE tag.slug = 'quasi-abundance') > 0 AS quasi_abundance, count(*) FILTER (WHERE tag.slug = 'quasi-abundant') > 0 AS quasi_abundant,
          count(*) FILTER (WHERE tag.slug = 'quasi-aliquot-fate') > 0 AS quasi_aliquot_fate, count(*) FILTER (WHERE tag.slug = 'quasi-terminates') > 0 AS quasi_terminates,
          count(*) FILTER (WHERE tag.slug = 'in-a-quasi-loop') > 0 AS in_a_quasi_loop, count(*) FILTER (WHERE tag.slug = 'betrothed') > 0 AS betrothed,
          count(*) FILTER (WHERE tag.slug = 'quasi-sociable') > 0 AS quasi_sociable, count(*) FILTER (WHERE tag.slug = 'joins-a-quasi-loop') > 0 AS joins_a_quasi_loop,
          count(*) FILTER (WHERE tag.slug = 'quasi-aspiring') > 0 AS quasi_aspiring, count(*) FILTER (WHERE tag.slug = 'quasi-socially-aspiring') > 0 AS quasi_socially_aspiring,
          count(*) FILTER (WHERE tag.slug = 'quasi-unresolved') > 0 AS quasi_unresolved, count(*) FILTER (WHERE tag.slug = 'quasi-touchability') > 0 AS quasi_touchability,
          count(*) FILTER (WHERE tag.slug = 'quasi-touchable') > 0 AS quasi_touchable, count(*) FILTER (WHERE tag.slug = 'quasi-untouchable') > 0 AS quasi_untouchable
        FROM enumerrans.number_tags AS link
        INNER JOIN enumerrans.tag_trees AS tree ON link.tag_id = tree.descendant_id
        INNER JOIN enumerrans.tags AS tag ON tree.ancestor_id = tag.id
        GROUP BY link."value"
      )
      SELECT
        numbers.abundancy, numbers.abundancy_denominator, numbers.abundancy_numerator,
        numbers.aliquot_length, numbers.aliquot_sum, numbers.bi_unitary_divisor_sum,
        numbers.divisor_count, numbers.divisor_sum, numbers.infinitary_divisor_sum,
        numbers.quasi_aliquot_length, numbers.quasi_aliquot_sum, numbers.unitary_aliquot_sum,
        numbers.unitary_divisor_count, numbers.unitary_divisor_sum, numbers."value",
        coalesce(tagged.magnitude, false) AS magnitude, coalesce(tagged.magnitude_1_10, false) AS magnitude_1_10,
        coalesce(tagged.magnitude_11_100, false) AS magnitude_11_100, coalesce(tagged.magnitude_101_1000, false) AS magnitude_101_1000,
        coalesce(tagged.magnitude_1001_10000, false) AS magnitude_1001_10000, coalesce(tagged.magnitude_10001_100000, false) AS magnitude_10001_100000,
        coalesce(tagged.magnitude_100001_1000000, false) AS magnitude_100001_1000000, coalesce(tagged.primality, false) AS primality,
        coalesce(tagged.unit, false) AS unit, coalesce(tagged.prime, false) AS prime,
        coalesce(tagged.mersenne_prime, false) AS mersenne_prime, coalesce(tagged.composite, false) AS composite,
        coalesce(tagged.perfection, false) AS perfection, coalesce(tagged.exact_ratio, false) AS exact_ratio,
        coalesce(tagged.multi_perfect, false) AS multi_perfect, coalesce(tagged.deficient, false) AS deficient,
        coalesce(tagged.perfect, false) AS perfect, coalesce(tagged.tri_perfect, false) AS tri_perfect,
        coalesce(tagged.quad_perfect, false) AS quad_perfect, coalesce(tagged.hemi_perfect, false) AS hemi_perfect,
        coalesce(tagged.near_misses, false) AS near_misses, coalesce(tagged.almost_perfect, false) AS almost_perfect,
        coalesce(tagged.near_perfect, false) AS near_perfect, coalesce(tagged.quasi_deficient, false) AS quasi_deficient,
        coalesce(tagged.quasi_perfect, false) AS quasi_perfect, coalesce(tagged.chosen_divisors, false) AS chosen_divisors,
        coalesce(tagged.semi_perfect, false) AS semi_perfect, coalesce(tagged.unitary_perfect, false) AS unitary_perfect,
        coalesce(tagged.bi_unitary_perfect, false) AS bi_unitary_perfect, coalesce(tagged.infinitary_perfect, false) AS infinitary_perfect,
        coalesce(tagged.divisor_averages, false) AS divisor_averages, coalesce(tagged.harmonic, false) AS harmonic,
        coalesce(tagged.sublime, false) AS sublime, coalesce(tagged.divisor_rich, false) AS divisor_rich,
        coalesce(tagged.highly_composite, false) AS highly_composite, coalesce(tagged.superabundant, false) AS superabundant,
        coalesce(tagged.colossally_abundant, false) AS colossally_abundant, coalesce(tagged.robin_violator, false) AS robin_violator,
        coalesce(tagged.friendliness, false) AS friendliness, coalesce(tagged.friendly, false) AS friendly,
        coalesce(tagged.solitary, false) AS solitary, coalesce(tagged.friendliness_unknown, false) AS friendliness_unknown,
        coalesce(tagged.aliquot, false) AS aliquot, coalesce(tagged.abundance, false) AS abundance,
        coalesce(tagged.abundant, false) AS abundant, coalesce(tagged.primitive_abundant, false) AS primitive_abundant,
        coalesce(tagged.weird, false) AS weird, coalesce(tagged.aliquot_fate, false) AS aliquot_fate,
        coalesce(tagged.terminates, false) AS terminates, coalesce(tagged.in_a_loop, false) AS in_a_loop,
        coalesce(tagged.amicable, false) AS amicable, coalesce(tagged.sociable, false) AS sociable,
        coalesce(tagged.joins_a_loop, false) AS joins_a_loop, coalesce(tagged.aspiring, false) AS aspiring,
        coalesce(tagged.socially_aspiring, false) AS socially_aspiring, coalesce(tagged.unresolved, false) AS unresolved,
        coalesce(tagged.touchability, false) AS touchability, coalesce(tagged.touchable, false) AS touchable,
        coalesce(tagged.untouchable, false) AS untouchable, coalesce(tagged.quasi_aliquot, false) AS quasi_aliquot,
        coalesce(tagged.quasi_abundance, false) AS quasi_abundance, coalesce(tagged.quasi_abundant, false) AS quasi_abundant,
        coalesce(tagged.quasi_aliquot_fate, false) AS quasi_aliquot_fate, coalesce(tagged.quasi_terminates, false) AS quasi_terminates,
        coalesce(tagged.in_a_quasi_loop, false) AS in_a_quasi_loop, coalesce(tagged.betrothed, false) AS betrothed,
        coalesce(tagged.quasi_sociable, false) AS quasi_sociable, coalesce(tagged.joins_a_quasi_loop, false) AS joins_a_quasi_loop,
        coalesce(tagged.quasi_aspiring, false) AS quasi_aspiring, coalesce(tagged.quasi_socially_aspiring, false) AS quasi_socially_aspiring,
        coalesce(tagged.quasi_unresolved, false) AS quasi_unresolved, coalesce(tagged.quasi_touchability, false) AS quasi_touchability,
        coalesce(tagged.quasi_touchable, false) AS quasi_touchable, coalesce(tagged.quasi_untouchable, false) AS quasi_untouchable
      FROM enumerrans.numbers
      LEFT JOIN tagged ON numbers."value" = tagged."value"`);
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
      `SELECT cron.schedule_in_database('ingest_analytical_data/' || $1::text || '/enumerrans', '* * * * *', $command$SET TRANSACTION ISOLATION LEVEL REPEATABLE READ; CALL enumerrans_analytical.ingest_analytical_data('enumerrans', ARRAY['numbers'], only_if_changed => true)$command$, $1::text)`,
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
      `DROP VIEW IF EXISTS enumerrans_analytical.numbers_source`,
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
