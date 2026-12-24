-- `means` with one part of speech, $2: the 200 closest of them.
with closest as (
    select
        lexemes.id,
        lexemes.lemma,
        lexemes.part_of_speech,
        list_cosine_similarity(lexeme_embeddings.embedding, cast(lower($1) as real[])) as similarity
    from lexeme_embeddings
    inner join lexemes on lexeme_embeddings.lexeme_id = lexemes.id
    where
        lexeme_embeddings."model" = 'benchmark'
        and lexemes.part_of_speech = $2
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
