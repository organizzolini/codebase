set local lock_timeout = '10s';

set local statement_timeout = '5min';

create table lexico_analytical.authors (
    slug text,
    "name" text,
    full_name text,
    era text,
    start_year bigint,
    end_year bigint
) using ducklake;

create table lexico_analytical.works (
    slug text,
    title text,
    title_sort_key text,
    author_slug text,
    author_name text,
    author_full_name text,
    era text,
    author_start_year bigint,
    author_end_year bigint
) using ducklake;

create table lexico_analytical.texts (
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
) using ducklake;

create function lexico_analytical.kebab_slugs(kind text, originals text[], taken text[]) returns table (
    original text, slug text
)
language plpgsql immutable as $function$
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
              '[\u0300-\u036f]', '', 'g'
            ) AS letters
          ) AS plain
        ) AS written;
      END
      $function$;

create function lexico_analytical.slug_title(slug text) returns text
language plpgsql immutable as $function$
      BEGIN
        RETURN coalesce(
          initcap(translate(substring(slug FROM '([^/]*[[:alnum:]][^/]*)[^[:alnum:]]*$'), '-_', '  ')),
          slug
        );
      END
      $function$;

create function lexico_analytical.title_sort_key(title text) returns text
language plpgsql immutable as $function$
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
        IF sort_key ~ '\m[ivxlc]+\M' THEN
          FOR numeral IN SELECT DISTINCT found.words[1] FROM regexp_matches(
            sort_key,
            '\m(?=[ivxlc])(?![lc]\M)((?:cd|c{0,4})(?:xc|xl|l?x{0,4})(?:ix|iv|v?i{0,4}))\M',
            'g'
          ) AS found (words) LOOP
            sort_key := regexp_replace(
              sort_key,
              '\m' || numeral || '\M',
              to_number(
                replace(replace(replace(replace(replace(
                  numeral, 'viiii', 'ix'), 'iiii', 'iv'), 'lxxxx', 'xc'), 'xxxx', 'xl'), 'cccc', 'cd'),
                'RN'
              )::text,
              'g'
            );
          END LOOP;
        END IF;
        IF sort_key ~ '\m(liber|pars|commentarius) (\w+(us|a|um)|prior|posterior)\M' THEN
          FOR number IN 1..cardinality(ordinals) LOOP
            sort_key := regexp_replace(
              sort_key,
              '\m(liber|pars|commentarius) ' || left(ordinals[number], -2) || '(us|a|um)\M',
              '\1 ' || number,
              'g'
            );
          END LOOP;
          sort_key := regexp_replace(sort_key, '\m(liber|pars|commentarius) prior\M', '\1 1', 'g');
          sort_key := regexp_replace(sort_key, '\m(liber|pars|commentarius) posterior\M', '\1 2', 'g');
        END IF;
        -- A text of several books sorts among those of one.
        IF sort_key LIKE '%libri %' THEN
          sort_key := regexp_replace(sort_key, '\mlibri (?=[0-9])', 'liber ', 'g');
        END IF;
        RETURN regexp_replace(
          regexp_replace(sort_key, '([0-9]+)', repeat('0', 9) || '\1', 'g'),
          '0+([0-9]{9})', '\1', 'g'
        );
      END
      $function$;

create view lexico_analytical.authors_source as
select
    authors.id,
    slugs.slug,
    authors."name",
    authors.full_name,
    authors.era,
    authors.start_year,
    authors.end_year
from lexico.authors as authors
inner join lexico_analytical.kebab_slugs(
    'author',
    ARRAY(
        select live.slug from lexico.authors as live
        where live.deleted_at is NULL
    ),
    array[]::text[]
) as slugs on authors.slug = slugs.original
where authors.deleted_at is NULL;

create view lexico_analytical.works_source as
with works as (
    select
        texts.id,
        texts.slug as text_slug,
        authors.slug as author_slug,
        authors."name" as author_name,
        authors.full_name as author_full_name,
        authors.era,
        authors.start_year as author_start_year,
        authors.end_year as author_end_year,
        case when texts.title ~ '\S' then texts.title else lexico_analytical.slug_title(texts.slug) end as title
    from lexico.texts as texts
    inner join lexico_analytical.authors_source as authors on texts.author_id = authors.id
    where texts.parent_text_id is NULL and texts.deleted_at is NULL
)

select
    works.*,
    slugs.slug,
    lexico_analytical.title_sort_key(works.title) as title_sort_key
from works
inner join
    lexico_analytical.kebab_slugs(
        'work',
        ARRAY(select live.text_slug from works as live),
        ARRAY(select authors.slug from lexico_analytical.authors_source as authors)
    ) as slugs
    on works.text_slug = slugs.original;

create view lexico_analytical.texts_source as
with recursive works as (
    select
        named.id,
        named.slug
    from lexico_analytical.works_source as named
),

live as (
    select
        works.id,
        works.slug as work_slug
    from works
    union all
    select
        texts.id,
        live.work_slug
    from lexico.texts as texts
    inner join live on texts.parent_text_id = live.id
    where texts.deleted_at is NULL
),

readable as (
    select
        texts.id,
        texts.slug,
        authors.slug as author_slug,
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
        case when texts.title ~ '\S' then texts.title else lexico_analytical.slug_title(texts.slug) end as title,
        NULLIF(texts.province, '') as province,
        NULLIF(texts.inscription_type, '') as inscription_type,
        NULLIF(texts.material, '') as material
    from live
    inner join lexico.texts as texts on live.id = texts.id
    inner join lexico_analytical.authors_source as authors on texts.author_id = authors.id
    where texts."type" <> 'book'
),

earlier as (
    select authors.slug from lexico_analytical.authors_source as authors
    union all
    select works.slug from works
),

collections as (
    select
        slugs.original,
        slugs.slug
    from lexico_analytical.kebab_slugs(
        'collection',
        ARRAY(select distinct readable.collection::text from readable),
        ARRAY(select earlier.slug from earlier)
    ) as slugs
),

provinces as (
    select
        slugs.original,
        slugs.slug
    from lexico_analytical.kebab_slugs(
        'province',
        ARRAY(select distinct readable.province from readable),
        ARRAY(
            select earlier.slug from earlier
            union all
            select collections.slug from collections
        )
    ) as slugs
),

inscription_types as (
    select
        slugs.original,
        slugs.slug
    from lexico_analytical.kebab_slugs(
        'inscription-type',
        ARRAY(select distinct readable.inscription_type from readable),
        ARRAY(
            select earlier.slug from earlier
            union all
            select collections.slug from collections
            union all
            select provinces.slug from provinces
        )
    ) as slugs
),

materials as (
    select
        slugs.original,
        slugs.slug
    from lexico_analytical.kebab_slugs(
        'material',
        ARRAY(select distinct readable.material from readable),
        ARRAY(
            select earlier.slug from earlier
            union all
            select collections.slug from collections
            union all
            select provinces.slug from provinces
            union all
            select inscription_types.slug from inscription_types
        )
    ) as slugs
)

select
    readable.*,
    collections.slug as collection_slug,
    provinces.slug as province_slug,
    inscription_types.slug as inscription_type_slug,
    materials.slug as material_slug,
    lexico_analytical.title_sort_key(readable.title) as title_sort_key
from readable
left join collections on readable.collection::text = collections.original
left join provinces on readable.province = provinces.original
left join inscription_types on readable.inscription_type = inscription_types.original
left join materials on readable.material = materials.original;

alter procedure lexico_analytical.ingest_analytical_data(text, text[], boolean, boolean) set jit = 'off';

create trigger mark_analytical_change
after insert or update or delete or truncate on lexico.authors
for each statement execute function lexico_analytical.mark_analytical_change();

create trigger mark_analytical_change
after insert or update or delete or truncate on lexico.texts
for each statement execute function lexico_analytical.mark_analytical_change();

insert into lexico_analytical.ingest_changes default values;
