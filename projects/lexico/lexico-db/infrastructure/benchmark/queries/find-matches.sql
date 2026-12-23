-- Two steps, first: Postgres finds `text matches`, with trigram candidates for
-- `similar` and its Levenshtein distance, as today's search does.
-- $1 query, $2 its host, $3 the enclitic or empty, $4 and $5 the edits allowed.
-- Distinct, so a term without an enclitic is not searched twice.
with terms as (
    select distinct
        term,
        edits
    from (values ($1::text, $4::integer), ($2::text, $5::integer)) as given (term, edits)
),

-- A term too short for any edit has no `similar` tier, as in today's search.
near_terms as (
    select
        term,
        edits
    from terms
    where edits > 0
),

scored as (
    select
        lexemes.id as lexeme_id,
        case
            when lower(lexemes.lemma) = terms.term then 1.0
            else 0.7
        end as score
    from terms
    inner join benchmark.lexemes_copied as lexemes on lower(lexemes.lemma) like terms.term || '%'
    union all
    select
        lexemes.id as lexeme_id,
        0.4 - 0.1 * levenshtein(lower(lexemes.lemma), near_terms.term) as score
    from near_terms
    inner join benchmark.lexemes_copied as lexemes
        on
            lower(lexemes.lemma) % near_terms.term
            and levenshtein_less_equal(lower(lexemes.lemma), near_terms.term, near_terms.edits) <= near_terms.edits
    union all
    select
        links.lexeme_id,
        0.9 as score
    from terms
    inner join benchmark.words_copied as words on lower(words."data") = terms.term
    inner join benchmark.word_lexemes_copied as links on words.id = links.word_id
    union all
    select
        links.lexeme_id,
        0.4 - 0.1 * levenshtein(lower(words."data"), near_terms.term) as score
    from near_terms
    inner join benchmark.words_copied as words
        on
            lower(words."data") % near_terms.term
            and levenshtein_less_equal(lower(words."data"), near_terms.term, near_terms.edits) <= near_terms.edits
    inner join benchmark.word_lexemes_copied as links on words.id = links.word_id
    union all
    select
        id as lexeme_id,
        0.8 as score
    from benchmark.lexemes_copied
    where
        $3::text != ''
        and lower(lemma) = '-' || $3::text
        and (
            exists (
                select 1 from benchmark.lexemes_copied as other
                where lower(other.lemma) = $2::text
            )
            or exists (
                select 1 from benchmark.words_copied as other
                where lower(other."data") = $2::text
            )
        )
    union all
    select
        lexeme_id,
        case
            when lower("data") = $1::text then 1.0
            when starts_with(lower("data"), $1::text) then 0.8
            else 0.6
        end as score
    from benchmark.translations_copied
    where
        strpos(lower("data"), $1::text) > 0
        or full_text @@ plainto_tsquery('english', $1::text)
),

best as (
    select
        lexeme_id,
        max(score) as score
    from scored
    group by lexeme_id
)

-- One row, to pass to the second step; a nil id stands for no match.
select
    coalesce(string_agg(lexeme_id::text, ','), '00000000-0000-0000-0000-000000000000') as ids,
    coalesce(string_agg(score::text, ','), '0') as scores
from best;
