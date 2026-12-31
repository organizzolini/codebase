// cspell:words regproc
import { DataSource } from "typeorm";

import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Adds the DuckLake copies of the library's authors, works and texts in `lexico_analytical`.
 */
export class Migration1798600000000 implements MigrationInterface {
  name = "Migration1798600000000";

  /** Changes how the ingest empties a copy, keeping the rest of its procedure. */
  private async emptyCopies(
    queryRunner: QueryRunner,
    { from, to }: { from: string; to: string },
  ): Promise<void> {
    await queryRunner.query(`DO $change$
      DECLARE
        former constant text := pg_get_functiondef('lexico_analytical.ingest_analytical_data'::regproc);
        changed constant text := replace(former, '''${from} %s''', '''${to} %s''');
      BEGIN
        IF changed = former THEN
          RAISE EXCEPTION 'The ingest procedure does not empty a copy by ${from}';
        END IF;
        EXECUTE changed;
      END
      $change$`);
  }

  /** Sets the ingest job, replacing the one of its name, to copy `tables`. */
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
      await cron.query(
        "SELECT cron.schedule_in_database('ingest_analytical_data/' || $1::text || '/lexico', '* * * * *', $2, $1::text)",
        [
          database,
          `SET TRANSACTION ISOLATION LEVEL REPEATABLE READ; CALL lexico_analytical.ingest_analytical_data('lexico', ARRAY[${tables}], only_if_changed => true)`,
        ],
      );
    } finally {
      await cron.destroy();
    }
  }

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(`CREATE TABLE lexico_analytical.authors (
        slug text,
        "name" text,
        full_name text,
        era text,
        start_year bigint,
        end_year bigint
      ) USING ducklake`);
    await queryRunner.query(`CREATE TABLE lexico_analytical.works (
        slug text,
        title text,
        title_sort_key text,
        author_slug text,
        author_name text,
        author_full_name text,
        era text,
        author_start_year bigint,
        author_end_year bigint
      ) USING ducklake`);
    await queryRunner.query(`CREATE TABLE lexico_analytical.texts (
        id uuid,
        slug text,
        title text,
        title_sort_key text,
        author_slug text,
        work_slug text,
        era text,
        collection text,
        collection_slug text,
        province text,
        province_slug text,
        inscription_type text,
        inscription_type_slug text,
        material text,
        material_slug text,
        edition text,
        editors text,
        find_spot text,
        start_year bigint,
        end_year bigint,
        print_year bigint,
        line_count bigint,
        word_count bigint,
        recognised_word_count bigint
      ) USING ducklake`);
    // The slugs of one kind's distinct originals, with accents dropped. One that
    // two would share, an earlier kind has taken, or the catalog reserves, ends in
    // a hash of the kind and original.
    await queryRunner.query(`CREATE FUNCTION lexico_analytical.kebab_slugs(kind text, originals text[], taken text[]) RETURNS TABLE (original text, slug text)
      LANGUAGE plpgsql IMMUTABLE AS $function$
      DECLARE
        reserved constant text[] := ARRAY[
          'any', 'other',
          'author', 'author-full-name', 'author-years', 'collection', 'edition',
          'editors', 'era', 'find-spot', 'inscription-type', 'inscription-years',
          'line-count', 'material', 'print-year', 'province',
          'recognised-word-count', 'title', 'word-count', 'work',
          'archaic', 'classical', 'imperial', 'late', 'medieval', 'neo-latin'
        ];
      BEGIN
        RETURN QUERY SELECT
          written.original,
          CASE
            WHEN written.kebab = '' THEN written.hash
            WHEN count(*) OVER (PARTITION BY written.kebab) > 1
              OR written.kebab = ANY (taken || reserved)
              OR starts_with(written.kebab, 'about-')
              THEN written.kebab || '-' || written.hash
            ELSE written.kebab
          END
        FROM (
          SELECT
            given.original,
            left(md5(kind || ':' || given.original), 8) AS hash,
            trim(BOTH '-' FROM regexp_replace(plain.letters, '[^a-z0-9]+', '-', 'g')) AS kebab
          FROM unnest(originals) AS given (original)
          CROSS JOIN LATERAL (
            SELECT regexp_replace(
              replace(replace(normalize(lower(given.original), NFD), 'æ', 'ae'), 'œ', 'oe'),
              '[\\u0300-\\u036f]', '', 'g'
            ) AS letters
          ) AS plain
        ) AS written;
      END
      $function$`);
    // The last part of a slug as a title: "ovid/art-of-love/" as "Art Of Love".
    await queryRunner.query(`CREATE FUNCTION lexico_analytical.slug_title(slug text) RETURNS text
      LANGUAGE plpgsql IMMUTABLE AS $function$
      BEGIN
        RETURN coalesce(
          initcap(translate(substring(slug FROM '([^/]*[[:alnum:]][^/]*)[^[:alnum:]]*$'), '-_', '  ')),
          slug
        );
      END
      $function$`);
    // Each number padded to 9 digits, so "Book 2" comes before "Book 10". A word
    // that is a Roman numeral below 500 counts as one, "IIII" too, but not a lone
    // "L" or "C". Those from "D" or "M" are left, since "di" and "mi" are words.
    // An ordinal counts as one only after a word for a book: "Quintus" is a name.
    await queryRunner.query(`CREATE FUNCTION lexico_analytical.title_sort_key(title text) RETURNS text
      LANGUAGE plpgsql IMMUTABLE AS $function$
      DECLARE
        -- As far as the titles count in words.
        ordinals constant text[] := ARRAY[
          'primus', 'secundus', 'tertius', 'quartus', 'quintus', 'sextus',
          'septimus', 'octavus', 'nonus', 'decimus', 'undecimus', 'duodecimus'
        ];
        sort_key text := lower(title);
        numeral text;
      BEGIN
        -- Most titles hold none, and the search costs far more than this check.
        IF sort_key ~ '\\m[ivxlc]+\\M' THEN
          FOR numeral IN SELECT DISTINCT found.words[1] FROM regexp_matches(
            sort_key,
            '\\m(?=[ivxlc])(?![lc]\\M)((?:cd|c{0,4})(?:xc|xl|l?x{0,4})(?:ix|iv|v?i{0,4}))\\M',
            'g'
          ) AS found (words) LOOP
            sort_key := regexp_replace(
              sort_key,
              '\\m' || numeral || '\\M',
              to_number(
                replace(replace(replace(replace(replace(
                  numeral, 'viiii', 'ix'), 'iiii', 'iv'), 'lxxxx', 'xc'), 'xxxx', 'xl'), 'cccc', 'cd'),
                'RN'
              )::text,
              'g'
            );
          END LOOP;
        END IF;
        IF sort_key ~ '\\m(liber|pars|commentarius) (\\w+(us|a|um)|prior|posterior)\\M' THEN
          FOR number IN 1..cardinality(ordinals) LOOP
            sort_key := regexp_replace(
              sort_key,
              '\\m(liber|pars|commentarius) ' || left(ordinals[number], -2) || '(us|a|um)\\M',
              '\\1 ' || number,
              'g'
            );
          END LOOP;
          sort_key := regexp_replace(sort_key, '\\m(liber|pars|commentarius) prior\\M', '\\1 1', 'g');
          sort_key := regexp_replace(sort_key, '\\m(liber|pars|commentarius) posterior\\M', '\\1 2', 'g');
        END IF;
        -- A text of several books sorts among those of one.
        IF sort_key LIKE '%libri %' THEN
          sort_key := regexp_replace(sort_key, '\\mlibri (?=[0-9])', 'liber ', 'g');
        END IF;
        RETURN regexp_replace(
          regexp_replace(sort_key, '([0-9]+)', repeat('0', 9) || '\\1', 'g'),
          '0+([0-9]{9})', '\\1', 'g'
        );
      END
      $function$`);
    // What the ingest copies. Each view keeps an enum column, so the ingest
    // stages its rows in Postgres: DuckDB cannot run the functions above.
    await queryRunner.query(`CREATE VIEW lexico_analytical.authors_source AS
      SELECT authors.id, slugs.slug, authors."name", authors.full_name, authors.era, authors.start_year, authors.end_year
      FROM lexico.authors AS authors
      INNER JOIN lexico_analytical.kebab_slugs(
        'author',
        ARRAY(SELECT live.slug FROM lexico.authors AS live WHERE live.deleted_at IS NULL),
        ARRAY[]::text[]
      ) AS slugs ON authors.slug = slugs.original
      WHERE authors.deleted_at IS NULL`);
    await queryRunner.query(`CREATE VIEW lexico_analytical.works_source AS
      WITH works AS (
        SELECT
          texts.id,
          texts.slug AS text_slug,
          authors.slug AS author_slug,
          authors."name" AS author_name,
          authors.full_name AS author_full_name,
          authors.era,
          authors.start_year AS author_start_year,
          authors.end_year AS author_end_year,
          CASE WHEN texts.title ~ '\\S' THEN texts.title ELSE lexico_analytical.slug_title(texts.slug) END AS title
        FROM lexico.texts AS texts
        INNER JOIN lexico_analytical.authors_source AS authors ON texts.author_id = authors.id
        WHERE texts.parent_text_id IS NULL AND texts.deleted_at IS NULL
      )
      SELECT works.*, slugs.slug, lexico_analytical.title_sort_key(works.title) AS title_sort_key
      FROM works
      INNER JOIN lexico_analytical.kebab_slugs(
        'work',
        ARRAY(SELECT live.text_slug FROM works AS live),
        ARRAY(SELECT authors.slug FROM lexico_analytical.authors_source AS authors)
      ) AS slugs
        ON works.text_slug = slugs.original`);
    // Walked down from the works, so a deleted text takes those under it along.
    await queryRunner.query(`CREATE VIEW lexico_analytical.texts_source AS
      WITH RECURSIVE works AS (
        SELECT named.id, named.slug
        FROM lexico_analytical.works_source AS named
      ),
      live AS (
        SELECT works.id, works.slug AS work_slug
        FROM works
        UNION ALL
        SELECT texts.id, live.work_slug
        FROM lexico.texts AS texts
        INNER JOIN live ON texts.parent_text_id = live.id
        WHERE texts.deleted_at IS NULL
      ),
      readable AS (
        SELECT
          texts.id,
          texts.slug,
          authors.slug AS author_slug,
          live.work_slug,
          authors.era,
          texts.collection,
          texts.edition,
          texts.editors,
          texts.find_spot,
          texts.start_year,
          texts.end_year,
          texts.print_year,
          texts.line_count,
          texts.word_count,
          texts.recognised_word_count,
          CASE WHEN texts.title ~ '\\S' THEN texts.title ELSE lexico_analytical.slug_title(texts.slug) END AS title,
          nullif(texts.province, '') AS province,
          nullif(texts.inscription_type, '') AS inscription_type,
          nullif(texts.material, '') AS material
        FROM live
        INNER JOIN lexico.texts AS texts ON live.id = texts.id
        INNER JOIN lexico_analytical.authors_source AS authors ON texts.author_id = authors.id
        WHERE texts."type" <> 'book'
      ),
      earlier AS (
        SELECT authors.slug FROM lexico_analytical.authors_source AS authors
        UNION ALL
        SELECT works.slug FROM works
      ),
      collections AS (
        SELECT slugs.original, slugs.slug
        FROM lexico_analytical.kebab_slugs(
          'collection',
          ARRAY(SELECT DISTINCT readable.collection::text FROM readable),
          ARRAY(SELECT earlier.slug FROM earlier)
        ) AS slugs
      ),
      provinces AS (
        SELECT slugs.original, slugs.slug
        FROM lexico_analytical.kebab_slugs(
          'province',
          ARRAY(SELECT DISTINCT readable.province FROM readable),
          ARRAY(
            SELECT earlier.slug FROM earlier
            UNION ALL SELECT collections.slug FROM collections
          )
        ) AS slugs
      ),
      inscription_types AS (
        SELECT slugs.original, slugs.slug
        FROM lexico_analytical.kebab_slugs(
          'inscription-type',
          ARRAY(SELECT DISTINCT readable.inscription_type FROM readable),
          ARRAY(
            SELECT earlier.slug FROM earlier
            UNION ALL SELECT collections.slug FROM collections
            UNION ALL SELECT provinces.slug FROM provinces
          )
        ) AS slugs
      ),
      materials AS (
        SELECT slugs.original, slugs.slug
        FROM lexico_analytical.kebab_slugs(
          'material',
          ARRAY(SELECT DISTINCT readable.material FROM readable),
          ARRAY(
            SELECT earlier.slug FROM earlier
            UNION ALL SELECT collections.slug FROM collections
            UNION ALL SELECT provinces.slug FROM provinces
            UNION ALL SELECT inscription_types.slug FROM inscription_types
          )
        ) AS slugs
      )
      SELECT
        readable.*,
        collections.slug AS collection_slug,
        provinces.slug AS province_slug,
        inscription_types.slug AS inscription_type_slug,
        materials.slug AS material_slug,
        lexico_analytical.title_sort_key(readable.title) AS title_sort_key
      FROM readable
      LEFT JOIN collections ON readable.collection::text = collections.original
      LEFT JOIN provinces ON readable.province = provinces.original
      LEFT JOIN inscription_types ON readable.inscription_type = inscription_types.original
      LEFT JOIN materials ON readable.material = materials.original`);
    // A truncate locks readers out until the whole ingest commits. A delete does
    // not: they read the former rows until then.
    await this.emptyCopies(queryRunner, {
      from: "TRUNCATE",
      to: "DELETE FROM",
    });
    // Compiling the texts' view costs more time than it saves.
    await queryRunner.query(
      `ALTER PROCEDURE lexico_analytical.ingest_analytical_data(text, text[], boolean, boolean) SET jit = 'off'`,
    );
    await queryRunner.query(`CREATE TRIGGER mark_analytical_change
      AFTER INSERT OR UPDATE OR DELETE OR TRUNCATE ON lexico.authors
      FOR EACH STATEMENT EXECUTE FUNCTION lexico_analytical.mark_analytical_change()`);
    await queryRunner.query(`CREATE TRIGGER mark_analytical_change
      AFTER INSERT OR UPDATE OR DELETE OR TRUNCATE ON lexico.texts
      FOR EACH STATEMENT EXECUTE FUNCTION lexico_analytical.mark_analytical_change()`);
    await queryRunner.query(
      `INSERT INTO lexico_analytical.ingest_changes DEFAULT VALUES`,
    );
    // Last, since the cron database commits it at once, whatever happens here.
    await this.scheduleIngest(
      queryRunner,
      "'authors', 'inflections', 'lexeme_embeddings', 'lexemes', 'texts', 'works'",
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `DROP TRIGGER mark_analytical_change ON lexico.texts`,
    );
    await queryRunner.query(
      `DROP TRIGGER mark_analytical_change ON lexico.authors`,
    );
    await queryRunner.query(
      `ALTER PROCEDURE lexico_analytical.ingest_analytical_data(text, text[], boolean, boolean) RESET jit`,
    );
    await this.emptyCopies(queryRunner, {
      from: "DELETE FROM",
      to: "TRUNCATE",
    });
    await queryRunner.query(`DROP VIEW lexico_analytical.texts_source`);
    await queryRunner.query(`DROP VIEW lexico_analytical.works_source`);
    await queryRunner.query(`DROP VIEW lexico_analytical.authors_source`);
    await queryRunner.query(
      `DROP FUNCTION lexico_analytical.title_sort_key(text)`,
    );
    await queryRunner.query(`DROP FUNCTION lexico_analytical.slug_title(text)`);
    await queryRunner.query(
      `DROP FUNCTION lexico_analytical.kebab_slugs(text, text[], text[])`,
    );
    await queryRunner.query(`DROP TABLE lexico_analytical.texts`);
    await queryRunner.query(`DROP TABLE lexico_analytical.works`);
    await queryRunner.query(`DROP TABLE lexico_analytical.authors`);
    // Last, since the cron database commits it at once, whatever happens here.
    await this.scheduleIngest(
      queryRunner,
      "'inflections', 'lexeme_embeddings', 'lexemes'",
    );
  }
}
