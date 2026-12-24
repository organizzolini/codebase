-- `means`: a page of 50 of the 200 closest.
with closest as (
    select
        lexemes.id,
        lexemes.lemma,
        lexemes.part_of_speech,
        list_cosine_similarity(lexeme_embeddings.embedding, cast(lower($1) as real[])) as similarity
    from lexeme_embeddings
    inner join lexemes on lexeme_embeddings.lexeme_id = lexemes.id
    where lexeme_embeddings."model" = 'benchmark'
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
