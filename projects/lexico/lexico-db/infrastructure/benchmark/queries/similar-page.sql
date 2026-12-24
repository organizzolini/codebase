-- `text is similar to`, unfiltered: a page of 50 and the total.
-- $1 query, $2 its host without the enclitic (or the query), $3 and $4 the edits allowed for them.
with near_forms as (
    select
        id,
        0.4 - 0.1 * damerau_levenshtein(lower("data"), lower($1)) as score
    from words
    where
        length("data")
        between length(lower($1)) - cast(lower($3) as integer)
        and length(lower($1)) + cast(lower($3) as integer)
        and damerau_levenshtein(lower("data"), lower($1)) <= cast(lower($3) as integer)
    union all
    select
        id,
        0.4 - 0.1 * damerau_levenshtein(lower("data"), lower($2)) as score
    from words
    where
        lower($2) != lower($1)
        and length("data")
        between length(lower($2)) - cast(lower($4) as integer)
        and length(lower($2)) + cast(lower($4) as integer)
        and damerau_levenshtein(lower("data"), lower($2)) <= cast(lower($4) as integer)
),

scored as (
    select
        id as lexeme_id,
        0.4 - 0.1 * damerau_levenshtein(lower(lemma), lower($1)) as score
    from lexemes
    where
        length(lemma)
        between length(lower($1)) - cast(lower($3) as integer)
        and length(lower($1)) + cast(lower($3) as integer)
        and damerau_levenshtein(lower(lemma), lower($1)) <= cast(lower($3) as integer)
    union all
    select
        id as lexeme_id,
        0.4 - 0.1 * damerau_levenshtein(lower(lemma), lower($2)) as score
    from lexemes
    where
        lower($2) != lower($1)
        and length(lemma)
        between length(lower($2)) - cast(lower($4) as integer)
        and length(lower($2)) + cast(lower($4) as integer)
        and damerau_levenshtein(lower(lemma), lower($2)) <= cast(lower($4) as integer)
    union all
    select
        links.lexeme_id,
        near_forms.score
    from near_forms
    inner join word_lexemes as links on near_forms.id = links.word_id
    union all
    select
        lexeme_id,
        0.4 - 0.1 * damerau_levenshtein(lower("data"), lower($1)) as score
    from translations
    where
        length("data")
        between length(lower($1)) - cast(lower($3) as integer)
        and length(lower($1)) + cast(lower($3) as integer)
        and damerau_levenshtein(lower("data"), lower($1)) <= cast(lower($3) as integer)
),

-- One row per lexeme, its best score.
best as (
    select
        lexeme_id,
        max(score) as score
    from scored
    group by lexeme_id
)

select
    lexemes.id,
    lexemes.lemma,
    best.score,
    count(*) over () as total
from best
inner join lexemes on best.lexeme_id = lexemes.id
order by best.score desc, lexemes.lemma asc, lexemes.id asc
limit 50;
