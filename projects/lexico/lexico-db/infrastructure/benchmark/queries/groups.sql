-- Filter and group, no search: the nouns counted by declension.
-- $1 part of speech.
select
    inflections.declension,
    count(*) as lexemes
from lexemes
left join inflections on lexemes.id = inflections.lexeme_id
where lexemes.part_of_speech = $1
group by inflections.declension
order by lexemes desc, inflections.declension asc;
