-- `means`: the 200 closest, counted by part of speech.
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
    part_of_speech,
    count(*) as total
from closest
group by part_of_speech
order by total desc, part_of_speech asc;
