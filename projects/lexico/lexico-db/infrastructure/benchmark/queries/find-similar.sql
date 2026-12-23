-- Two steps, first: Postgres finds `text is similar to`.
-- $1 query, $2 its host, $3 and $4 the edits allowed for them.
-- Distinct, so a term without an enclitic is not searched twice.
with terms as (
    select distinct
        term,
        edits
    from (values ($1::text, $3::integer), ($2::text, $4::integer)) as given (term, edits)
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
        0.4 - 0.1 * levenshtein(lower(lexemes.lemma), near_terms.term) as score
    from near_terms
    inner join benchmark.lexemes_copied as lexemes
        on
            lower(lexemes.lemma) % near_terms.term
            and levenshtein_less_equal(lower(lexemes.lemma), near_terms.term, near_terms.edits) <= near_terms.edits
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
        lexeme_id,
        0.4 - 0.1 * levenshtein(lower("data"), $1::text) as score
    from benchmark.translations_copied
    where
        length("data") between length($1::text) - $3::integer and length($1::text) + $3::integer
        and levenshtein_less_equal(lower("data"), $1::text, $3::integer) <= $3::integer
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
