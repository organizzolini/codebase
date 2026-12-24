-- One random unit vector of :size numbers for each copied lemma, staged as `real[]`,
-- as a Postgres table would hold it, then copied into DuckLake. The insert is timed.

create or replace function benchmark.unit_vector(size integer) returns real[]
language plpgsql volatile as $function$
begin
    return (
    with components as (
        select random_normal() as component from generate_series(1, size)
    ),

    norm as (
        select sqrt(sum(component * component)) as length from components
    )

    select array_agg((components.component / norm.length)::real)
    from components
    cross join norm
    );
end
$function$;

drop table if exists lexico_analytical.lexeme_embeddings;
drop table if exists benchmark.lexeme_embeddings;

create table benchmark.lexeme_embeddings as
select
    id as lexeme_id,
    'benchmark' as "model",
    benchmark.unit_vector(:size) as embedding
from benchmark.lexemes_copied;

-- As migration 1798300000000 makes it. DuckLake has no fixed-size array type: a
-- `real[]` column is stored as a list.
create table lexico_analytical.lexeme_embeddings (
    lexeme_id uuid,
    "model" text,
    embedding real[]
) using ducklake;

-- A default row group holds every vector at once, which the ingest's 256 MB cannot.
call ducklake.set_option('parquet_row_group_size', 8192);
select ducklake.raw_query('SET memory_limit = ''256MB''');
select ducklake.raw_query(format(
    'SET temp_directory = %L', current_setting('ducklake.default_table_path') || '/.spill'
));

\timing on
insert into lexico_analytical.lexeme_embeddings (lexeme_id, "model", embedding)
select
    lexeme_id,
    "model",
    embedding
from benchmark.lexeme_embeddings;
