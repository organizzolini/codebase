-- Two steps, second: DuckDB filters what Postgres found and counts it by declension.
-- $1 the ids, $2 part of speech.
with found as (
    select cast(unnest(string_to_array(lower($1), ',')) as uuid) as lexeme_id
)

select
    inflections.declension,
    count(*) as lexemes
from found
inner join lexemes on found.lexeme_id = lexemes.id
left join inflections on lexemes.id = inflections.lexeme_id
where lexemes.part_of_speech = $2
group by inflections.declension
order by lexemes desc, inflections.declension asc;
