-- Two steps, second: DuckDB filters and pages what Postgres found.
-- $1 the ids, $2 their scores, $3 part of speech or empty for any.
with found as (
    select
        cast(unnest(string_to_array(lower($1), ',')) as uuid) as lexeme_id,
        cast(unnest(string_to_array(lower($2), ',')) as double precision) as score
)

select
    lexemes.id,
    lexemes.lemma,
    found.score,
    count(*) over () as total
from found
inner join lexemes on found.lexeme_id = lexemes.id
where lower($3) = '' or lexemes.part_of_speech = $3
order by found.score desc, lexemes.lemma asc, lexemes.id asc
limit 50;
