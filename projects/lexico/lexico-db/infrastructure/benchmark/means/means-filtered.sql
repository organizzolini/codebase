-- `means` with one part of speech, $2: the 200 closest of them.
with closest as (
    select
        lexemes.id,
        lexemes.lemma,
        lexemes.part_of_speech,
        list_cosine_similarity(meanings.embedding, cast(lower($1) as real[])) as similarity
    from meanings
    inner join lexemes on meanings.lexeme_id = lexemes.id
    where lexemes.part_of_speech = $2
    order by similarity desc
    limit 200
)

select
    id,
    lemma,
    similarity,
    count(*) over () as total
from closest
order by similarity desc;
