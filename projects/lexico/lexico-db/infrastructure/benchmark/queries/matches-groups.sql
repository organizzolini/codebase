-- `text matches`, filtered to one part of speech, counted by declension.
-- $1 query, $2 its host without the enclitic (or the query), $3 the enclitic or empty,
-- $4 and $5 the edits allowed for $1 and $2, $6 the query's stems, $7 part of speech.
with near_forms as (
    select
        id,
        case
            when lower("data") = lower($1) then 0.9
            else 0.4 - 0.1 * damerau_levenshtein(lower("data"), lower($1))
        end as score
    from words
    where
        lower("data") = lower($1)
        or (
            length("data")
            between length(lower($1)) - cast(lower($4) as integer)
            and length(lower($1)) + cast(lower($4) as integer)
            and damerau_levenshtein(lower("data"), lower($1)) <= cast(lower($4) as integer)
        )
    union all
    select
        id,
        case
            when lower("data") = lower($2) then 0.9
            else 0.4 - 0.1 * damerau_levenshtein(lower("data"), lower($2))
        end as score
    from words
    where
        lower($2) != lower($1)
        and (
            lower("data") = lower($2)
            or (
                length("data")
                between length(lower($2)) - cast(lower($5) as integer)
                and length(lower($2)) + cast(lower($5) as integer)
                and damerau_levenshtein(lower("data"), lower($2)) <= cast(lower($5) as integer)
            )
        )
),

scored as (
    -- Lemma exact 1, lemma prefix 0.7, similar 0.4 less 0.1 an edit.
    select
        id as lexeme_id,
        case
            when lower(lemma) = lower($1) then 1.0
            when starts_with(lower(lemma), lower($1)) then 0.7
            else 0.4 - 0.1 * damerau_levenshtein(lower(lemma), lower($1))
        end as score
    from lexemes
    where
        starts_with(lower(lemma), lower($1))
        or (
            length(lemma)
            between length(lower($1)) - cast(lower($4) as integer)
            and length(lower($1)) + cast(lower($4) as integer)
            and damerau_levenshtein(lower(lemma), lower($1)) <= cast(lower($4) as integer)
        )
    union all
    select
        id as lexeme_id,
        case
            when lower(lemma) = lower($2) then 1.0
            when starts_with(lower(lemma), lower($2)) then 0.7
            else 0.4 - 0.1 * damerau_levenshtein(lower(lemma), lower($2))
        end as score
    from lexemes
    where
        lower($2) != lower($1)
        and (
            starts_with(lower(lemma), lower($2))
            or (
                length(lemma)
                between length(lower($2)) - cast(lower($5) as integer)
                and length(lower($2)) + cast(lower($5) as integer)
                and damerau_levenshtein(lower(lemma), lower($2)) <= cast(lower($5) as integer)
            )
        )
    union all
    -- Form exact 0.9, similar.
    select
        links.lexeme_id,
        near_forms.score
    from near_forms
    inner join word_lexemes as links on near_forms.id = links.word_id
    union all
    -- The enclitic's own entry 0.8, when its host is a lemma or a form.
    select
        id as lexeme_id,
        0.8 as score
    from lexemes
    where
        lower($3) != ''
        and lower(lemma) = '-' || lower($3)
        and (
            exists (
                select 1 from lexemes as other
                where lower(other.lemma) = lower($2)
            )
            or exists (
                select 1 from words as other
                where lower(other."data") = lower($2)
            )
        )
    union all
    -- Translation exact 1, prefix 0.8, a part of it or all its stems 0.6.
    select
        lexeme_id,
        case
            when lower("data") = lower($1) then 1.0
            when starts_with(lower("data"), lower($1)) then 0.8
            else 0.6
        end as score
    from translations
    where
        strpos(lower("data"), lower($1)) > 0
        or (lower($6) != '' and string_to_array(stems, ' ') @> string_to_array(lower($6), ' '))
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
    inflections.declension,
    count(*) as lexemes
from best
inner join lexemes on best.lexeme_id = lexemes.id
left join inflections on lexemes.id = inflections.lexeme_id
where lexemes.part_of_speech = $7
group by inflections.declension
order by lexemes desc, inflections.declension asc;
