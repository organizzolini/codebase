-- `means`: the 200 closest, counted by part of speech.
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
    part_of_speech,
    count(*) as total
from closest
group by part_of_speech
order by total desc, part_of_speech asc;
