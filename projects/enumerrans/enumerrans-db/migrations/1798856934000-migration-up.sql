set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table enumerrans_analytical.numbers add column magnitude_1_9 boolean;

alter table enumerrans_analytical.numbers add column magnitude_10_99 boolean;

alter table enumerrans_analytical.numbers add column magnitude_100_999 boolean;

alter table enumerrans_analytical.numbers add column magnitude_1000_9999 boolean;

alter table enumerrans_analytical.numbers add column magnitude_10000_99999 boolean;

alter table enumerrans_analytical.numbers add column magnitude_100000_999999 boolean;

alter table enumerrans_analytical.numbers add column magnitude_1000000_9999999 boolean;

create or replace view enumerrans_analytical.numbers_source as
with tagged as (
    select
        link."value",
        count(*) filter (where tag.slug = 'magnitude') > 0 as magnitude,
        count(*) filter (where tag.slug in ('magnitude-1-10', 'magnitude-1-9')) > 0 as magnitude_1_10,
        count(*) filter (where tag.slug in ('magnitude-11-100', 'magnitude-10-99')) > 0 as magnitude_11_100,
        count(*) filter (where tag.slug in ('magnitude-101-1000', 'magnitude-100-999')) > 0 as magnitude_101_1000,
        count(*) filter (where tag.slug in ('magnitude-1001-10000', 'magnitude-1000-9999')) > 0 as magnitude_1001_10000,
        count(*) filter (where tag.slug in ('magnitude-10001-100000', 'magnitude-10000-99999'))
        > 0 as magnitude_10001_100000,
        count(*) filter (where tag.slug in ('magnitude-100001-1000000', 'magnitude-100000-999999'))
        > 0 as magnitude_100001_1000000,
        count(*) filter (where tag.slug = 'primality') > 0 as primality,
        count(*) filter (where tag.slug = 'unit') > 0 as unit,
        count(*) filter (where tag.slug = 'prime') > 0 as prime,
        count(*) filter (where tag.slug = 'mersenne-prime') > 0 as mersenne_prime,
        count(*) filter (where tag.slug = 'composite') > 0 as composite,
        count(*) filter (where tag.slug = 'perfection') > 0 as perfection,
        count(*) filter (where tag.slug = 'exact-ratio') > 0 as exact_ratio,
        count(*) filter (where tag.slug = 'multi-perfect') > 0 as multi_perfect,
        count(*) filter (where tag.slug = 'deficient') > 0 as deficient,
        count(*) filter (where tag.slug = 'perfect') > 0 as perfect,
        count(*) filter (where tag.slug = 'tri-perfect') > 0 as tri_perfect,
        count(*) filter (where tag.slug = 'quad-perfect') > 0 as quad_perfect,
        count(*) filter (where tag.slug = 'hemi-perfect') > 0 as hemi_perfect,
        count(*) filter (where tag.slug = 'near-misses') > 0 as near_misses,
        count(*) filter (where tag.slug = 'almost-perfect') > 0 as almost_perfect,
        count(*) filter (where tag.slug = 'near-perfect') > 0 as near_perfect,
        count(*) filter (where tag.slug = 'quasi-deficient') > 0 as quasi_deficient,
        count(*) filter (where tag.slug = 'quasi-perfect') > 0 as quasi_perfect,
        count(*) filter (where tag.slug = 'chosen-divisors') > 0 as chosen_divisors,
        count(*) filter (where tag.slug = 'semi-perfect') > 0 as semi_perfect,
        count(*) filter (where tag.slug = 'unitary-perfect') > 0 as unitary_perfect,
        count(*) filter (where tag.slug = 'bi-unitary-perfect') > 0 as bi_unitary_perfect,
        count(*) filter (where tag.slug = 'infinitary-perfect') > 0 as infinitary_perfect,
        count(*) filter (where tag.slug = 'divisor-averages') > 0 as divisor_averages,
        count(*) filter (where tag.slug = 'harmonic') > 0 as harmonic,
        count(*) filter (where tag.slug = 'sublime') > 0 as sublime,
        count(*) filter (where tag.slug = 'divisor-rich') > 0 as divisor_rich,
        count(*) filter (where tag.slug = 'highly-composite') > 0 as highly_composite,
        count(*) filter (where tag.slug = 'superabundant') > 0 as superabundant,
        count(*) filter (where tag.slug = 'colossally-abundant') > 0 as colossally_abundant,
        count(*) filter (where tag.slug = 'robin-violator') > 0 as robin_violator,
        count(*) filter (where tag.slug = 'friendliness') > 0 as friendliness,
        count(*) filter (where tag.slug = 'friendly') > 0 as friendly,
        count(*) filter (where tag.slug = 'solitary') > 0 as solitary,
        count(*) filter (where tag.slug = 'friendliness-unknown') > 0 as friendliness_unknown,
        count(*) filter (where tag.slug = 'aliquot') > 0 as aliquot,
        count(*) filter (where tag.slug = 'abundance') > 0 as abundance,
        count(*) filter (where tag.slug = 'abundant') > 0 as abundant,
        count(*) filter (where tag.slug = 'primitive-abundant') > 0 as primitive_abundant,
        count(*) filter (where tag.slug = 'weird') > 0 as weird,
        count(*) filter (where tag.slug = 'aliquot-fate') > 0 as aliquot_fate,
        count(*) filter (where tag.slug = 'terminates') > 0 as terminates,
        count(*) filter (where tag.slug = 'in-a-loop') > 0 as in_a_loop,
        count(*) filter (where tag.slug = 'amicable') > 0 as amicable,
        count(*) filter (where tag.slug = 'sociable') > 0 as sociable,
        count(*) filter (where tag.slug = 'joins-a-loop') > 0 as joins_a_loop,
        count(*) filter (where tag.slug = 'aspiring') > 0 as aspiring,
        count(*) filter (where tag.slug = 'socially-aspiring') > 0 as socially_aspiring,
        count(*) filter (where tag.slug = 'unresolved') > 0 as unresolved,
        count(*) filter (where tag.slug = 'touchability') > 0 as touchability,
        count(*) filter (where tag.slug = 'touchable') > 0 as touchable,
        count(*) filter (where tag.slug = 'untouchable') > 0 as untouchable,
        count(*) filter (where tag.slug = 'quasi-aliquot') > 0 as quasi_aliquot,
        count(*) filter (where tag.slug = 'quasi-abundance') > 0 as quasi_abundance,
        count(*) filter (where tag.slug = 'quasi-abundant') > 0 as quasi_abundant,
        count(*) filter (where tag.slug = 'quasi-aliquot-fate') > 0 as quasi_aliquot_fate,
        count(*) filter (where tag.slug = 'quasi-terminates') > 0 as quasi_terminates,
        count(*) filter (where tag.slug = 'in-a-quasi-loop') > 0 as in_a_quasi_loop,
        count(*) filter (where tag.slug = 'betrothed') > 0 as betrothed,
        count(*) filter (where tag.slug = 'quasi-sociable') > 0 as quasi_sociable,
        count(*) filter (where tag.slug = 'joins-a-quasi-loop') > 0 as joins_a_quasi_loop,
        count(*) filter (where tag.slug = 'quasi-aspiring') > 0 as quasi_aspiring,
        count(*) filter (where tag.slug = 'quasi-socially-aspiring') > 0 as quasi_socially_aspiring,
        count(*) filter (where tag.slug = 'quasi-unresolved') > 0 as quasi_unresolved,
        count(*) filter (where tag.slug = 'quasi-touchability') > 0 as quasi_touchability,
        count(*) filter (where tag.slug = 'quasi-touchable') > 0 as quasi_touchable,
        count(*) filter (where tag.slug = 'quasi-untouchable') > 0 as quasi_untouchable,
        count(*) filter (where tag.slug = 'magnitude-1-9') > 0 as magnitude_1_9,
        count(*) filter (where tag.slug = 'magnitude-10-99') > 0 as magnitude_10_99,
        count(*) filter (where tag.slug = 'magnitude-100-999') > 0 as magnitude_100_999,
        count(*) filter (where tag.slug = 'magnitude-1000-9999') > 0 as magnitude_1000_9999,
        count(*) filter (where tag.slug = 'magnitude-10000-99999') > 0 as magnitude_10000_99999,
        count(*) filter (where tag.slug = 'magnitude-100000-999999') > 0 as magnitude_100000_999999,
        count(*) filter (where tag.slug = 'magnitude-1000000-9999999') > 0 as magnitude_1000000_9999999
    from enumerrans.number_tags as link
    inner join enumerrans.tag_trees as tree on link.tag_id = tree.descendant_id
    inner join enumerrans.tags as tag on tree.ancestor_id = tag.id
    group by link."value"
)

select
    numbers.abundancy,
    numbers.abundancy_denominator,
    numbers.abundancy_numerator,
    numbers.aliquot_length,
    numbers.aliquot_sum,
    numbers.bi_unitary_divisor_sum,
    numbers.divisor_count,
    numbers.divisor_sum,
    numbers.infinitary_divisor_sum,
    numbers.quasi_aliquot_length,
    numbers.quasi_aliquot_sum,
    numbers.unitary_aliquot_sum,
    numbers.unitary_divisor_count,
    numbers.unitary_divisor_sum,
    numbers."value",
    coalesce(tagged.magnitude, false) as magnitude,
    coalesce(tagged.magnitude_1_10, false) as magnitude_1_10,
    coalesce(tagged.magnitude_11_100, false) as magnitude_11_100,
    coalesce(tagged.magnitude_101_1000, false) as magnitude_101_1000,
    coalesce(tagged.magnitude_1001_10000, false) as magnitude_1001_10000,
    coalesce(tagged.magnitude_10001_100000, false) as magnitude_10001_100000,
    coalesce(tagged.magnitude_100001_1000000, false) as magnitude_100001_1000000,
    coalesce(tagged.primality, false) as primality,
    coalesce(tagged.unit, false) as unit,
    coalesce(tagged.prime, false) as prime,
    coalesce(tagged.mersenne_prime, false) as mersenne_prime,
    coalesce(tagged.composite, false) as composite,
    coalesce(tagged.perfection, false) as perfection,
    coalesce(tagged.exact_ratio, false) as exact_ratio,
    coalesce(tagged.multi_perfect, false) as multi_perfect,
    coalesce(tagged.deficient, false) as deficient,
    coalesce(tagged.perfect, false) as perfect,
    coalesce(tagged.tri_perfect, false) as tri_perfect,
    coalesce(tagged.quad_perfect, false) as quad_perfect,
    coalesce(tagged.hemi_perfect, false) as hemi_perfect,
    coalesce(tagged.near_misses, false) as near_misses,
    coalesce(tagged.almost_perfect, false) as almost_perfect,
    coalesce(tagged.near_perfect, false) as near_perfect,
    coalesce(tagged.quasi_deficient, false) as quasi_deficient,
    coalesce(tagged.quasi_perfect, false) as quasi_perfect,
    coalesce(tagged.chosen_divisors, false) as chosen_divisors,
    coalesce(tagged.semi_perfect, false) as semi_perfect,
    coalesce(tagged.unitary_perfect, false) as unitary_perfect,
    coalesce(tagged.bi_unitary_perfect, false) as bi_unitary_perfect,
    coalesce(tagged.infinitary_perfect, false) as infinitary_perfect,
    coalesce(tagged.divisor_averages, false) as divisor_averages,
    coalesce(tagged.harmonic, false) as harmonic,
    coalesce(tagged.sublime, false) as sublime,
    coalesce(tagged.divisor_rich, false) as divisor_rich,
    coalesce(tagged.highly_composite, false) as highly_composite,
    coalesce(tagged.superabundant, false) as superabundant,
    coalesce(tagged.colossally_abundant, false) as colossally_abundant,
    coalesce(tagged.robin_violator, false) as robin_violator,
    coalesce(tagged.friendliness, false) as friendliness,
    coalesce(tagged.friendly, false) as friendly,
    coalesce(tagged.solitary, false) as solitary,
    coalesce(tagged.friendliness_unknown, false) as friendliness_unknown,
    coalesce(tagged.aliquot, false) as aliquot,
    coalesce(tagged.abundance, false) as abundance,
    coalesce(tagged.abundant, false) as abundant,
    coalesce(tagged.primitive_abundant, false) as primitive_abundant,
    coalesce(tagged.weird, false) as weird,
    coalesce(tagged.aliquot_fate, false) as aliquot_fate,
    coalesce(tagged.terminates, false) as terminates,
    coalesce(tagged.in_a_loop, false) as in_a_loop,
    coalesce(tagged.amicable, false) as amicable,
    coalesce(tagged.sociable, false) as sociable,
    coalesce(tagged.joins_a_loop, false) as joins_a_loop,
    coalesce(tagged.aspiring, false) as aspiring,
    coalesce(tagged.socially_aspiring, false) as socially_aspiring,
    coalesce(tagged.unresolved, false) as unresolved,
    coalesce(tagged.touchability, false) as touchability,
    coalesce(tagged.touchable, false) as touchable,
    coalesce(tagged.untouchable, false) as untouchable,
    coalesce(tagged.quasi_aliquot, false) as quasi_aliquot,
    coalesce(tagged.quasi_abundance, false) as quasi_abundance,
    coalesce(tagged.quasi_abundant, false) as quasi_abundant,
    coalesce(tagged.quasi_aliquot_fate, false) as quasi_aliquot_fate,
    coalesce(tagged.quasi_terminates, false) as quasi_terminates,
    coalesce(tagged.in_a_quasi_loop, false) as in_a_quasi_loop,
    coalesce(tagged.betrothed, false) as betrothed,
    coalesce(tagged.quasi_sociable, false) as quasi_sociable,
    coalesce(tagged.joins_a_quasi_loop, false) as joins_a_quasi_loop,
    coalesce(tagged.quasi_aspiring, false) as quasi_aspiring,
    coalesce(tagged.quasi_socially_aspiring, false) as quasi_socially_aspiring,
    coalesce(tagged.quasi_unresolved, false) as quasi_unresolved,
    coalesce(tagged.quasi_touchability, false) as quasi_touchability,
    coalesce(tagged.quasi_touchable, false) as quasi_touchable,
    coalesce(tagged.quasi_untouchable, false) as quasi_untouchable,
    coalesce(tagged.magnitude_1_9, false) as magnitude_1_9,
    coalesce(tagged.magnitude_10_99, false) as magnitude_10_99,
    coalesce(tagged.magnitude_100_999, false) as magnitude_100_999,
    coalesce(tagged.magnitude_1000_9999, false) as magnitude_1000_9999,
    coalesce(tagged.magnitude_10000_99999, false) as magnitude_10000_99999,
    coalesce(tagged.magnitude_100000_999999, false) as magnitude_100000_999999,
    coalesce(tagged.magnitude_1000000_9999999, false) as magnitude_1000000_9999999
from enumerrans.numbers
left join tagged on numbers."value" = tagged."value";

update enumerrans.tags as tag set slug = renamed.slug, "name" = renamed."name", note = renamed.note
from (
    values
        ('magnitude-1-10', 'magnitude-1-9', '1–9', 'A number from 1 to 9.'),
        ('magnitude-11-100', 'magnitude-10-99', '10–99', 'A number from 10 to 99.'),
        ('magnitude-101-1000', 'magnitude-100-999', '100–999', 'A number from 100 to 999.'),
        ('magnitude-1001-10000', 'magnitude-1000-9999', '1,000–9,999', 'A number from 1,000 to 9,999.'),
        ('magnitude-10001-100000', 'magnitude-10000-99999', '10,000–99,999', 'A number from 10,000 to 99,999.'),
        ('magnitude-100001-1000000', 'magnitude-100000-999999', '100,000–999,999', 'A number from 100,000 to 999,999.')
) as renamed (retired, slug, "name", note)
where tag.slug = renamed.retired;

insert into enumerrans.tags ("name", note, rank, slug, is_filterable, is_groupable, is_selectable, is_sortable)
select
    '1,000,000–9,999,999' as "name",
    'A number from 1,000,000 to 9,999,999; 1,000,000 is the largest here.' as note,
    17 as rank,
    'magnitude-1000000-9999999' as slug,
    is_filterable,
    is_groupable,
    is_selectable,
    is_sortable
from enumerrans.tags
where slug = 'magnitude-100000-999999';

insert into enumerrans.tag_edges (source_node, target_node)
select
    edge.source_node,
    added.id
from enumerrans.tag_edges as edge
inner join enumerrans.tags as sibling on edge.target_node = sibling.id and sibling.slug = 'magnitude-100000-999999'
inner join enumerrans.tags as added on added.slug = 'magnitude-1000000-9999999';

update enumerrans.number_tags as link set tag_id = entered.id
from (
    values
        (10, 'magnitude-1-9', 'magnitude-10-99'),
        (100, 'magnitude-10-99', 'magnitude-100-999'),
        (1000, 'magnitude-100-999', 'magnitude-1000-9999'),
        (10000, 'magnitude-1000-9999', 'magnitude-10000-99999'),
        (100000, 'magnitude-10000-99999', 'magnitude-100000-999999'),
        (1000000, 'magnitude-100000-999999', 'magnitude-1000000-9999999')
) as moved ("value", "left", entered)
inner join enumerrans.tags as previous on moved."left" = previous.slug
inner join enumerrans.tags as entered on moved.entered = entered.slug
where link."value" = moved."value" and link.tag_id = previous.id;
