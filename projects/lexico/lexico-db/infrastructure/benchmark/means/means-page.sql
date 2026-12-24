-- `means`: a page of 50 of the 200 closest.
with closest as (
    select
        lexemes.id,
        lexemes.lemma,
        lexemes.part_of_speech,
        list_cosine_similarity(meanings.embedding, cast(lower($1) as real[])) as similarity
    from meanings
    inner join lexemes on meanings.lexeme_id = lexemes.id
    order by similarity desc
    limit 200
)

select
    id,
    lemma,
    similarity,
    count(*) over () as total
from closest
order by similarity desc, lemma asc, id asc
limit 50;
