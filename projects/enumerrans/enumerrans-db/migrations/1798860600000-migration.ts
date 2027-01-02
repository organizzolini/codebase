import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Drops the analytical columns of the old magnitudes, which only the release before the new ones read.
 */
export class Migration1798860600000 implements MigrationInterface {
  name = "Migration1798860600000";

  /** Marks a change too, so that the next ingest fills the columns. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE enumerrans_analytical.numbers ADD COLUMN magnitude_1_10 boolean`,
    );
    await queryRunner.query(
      `ALTER TABLE enumerrans_analytical.numbers ADD COLUMN magnitude_11_100 boolean`,
    );
    await queryRunner.query(
      `ALTER TABLE enumerrans_analytical.numbers ADD COLUMN magnitude_101_1000 boolean`,
    );
    await queryRunner.query(
      `ALTER TABLE enumerrans_analytical.numbers ADD COLUMN magnitude_1001_10000 boolean`,
    );
    await queryRunner.query(
      `ALTER TABLE enumerrans_analytical.numbers ADD COLUMN magnitude_10001_100000 boolean`,
    );
    await queryRunner.query(
      `ALTER TABLE enumerrans_analytical.numbers ADD COLUMN magnitude_100001_1000000 boolean`,
    );
    await queryRunner.query(`DROP VIEW enumerrans_analytical.numbers_source`);
    await queryRunner.query(`CREATE VIEW enumerrans_analytical.numbers_source AS
      WITH tagged AS (
        SELECT
          link."value",
          count(*) FILTER (WHERE tag.slug = 'magnitude') > 0 AS magnitude, count(*) FILTER (WHERE tag.slug IN ('magnitude-1-10', 'magnitude-1-9')) > 0 AS magnitude_1_10,
          count(*) FILTER (WHERE tag.slug IN ('magnitude-11-100', 'magnitude-10-99')) > 0 AS magnitude_11_100, count(*) FILTER (WHERE tag.slug IN ('magnitude-101-1000', 'magnitude-100-999')) > 0 AS magnitude_101_1000,
          count(*) FILTER (WHERE tag.slug IN ('magnitude-1001-10000', 'magnitude-1000-9999')) > 0 AS magnitude_1001_10000, count(*) FILTER (WHERE tag.slug IN ('magnitude-10001-100000', 'magnitude-10000-99999')) > 0 AS magnitude_10001_100000,
          count(*) FILTER (WHERE tag.slug IN ('magnitude-100001-1000000', 'magnitude-100000-999999')) > 0 AS magnitude_100001_1000000, count(*) FILTER (WHERE tag.slug = 'primality') > 0 AS primality,
          count(*) FILTER (WHERE tag.slug = 'unit') > 0 AS unit, count(*) FILTER (WHERE tag.slug = 'prime') > 0 AS prime,
          count(*) FILTER (WHERE tag.slug = 'mersenne-prime') > 0 AS mersenne_prime, count(*) FILTER (WHERE tag.slug = 'composite') > 0 AS composite,
          count(*) FILTER (WHERE tag.slug = 'perfection') > 0 AS perfection, count(*) FILTER (WHERE tag.slug = 'exact-ratio') > 0 AS exact_ratio,
          count(*) FILTER (WHERE tag.slug = 'multi-perfect') > 0 AS multi_perfect, count(*) FILTER (WHERE tag.slug = 'deficient') > 0 AS deficient,
          count(*) FILTER (WHERE tag.slug = 'perfect') > 0 AS perfect, count(*) FILTER (WHERE tag.slug = 'tri-perfect') > 0 AS tri_perfect,
          count(*) FILTER (WHERE tag.slug = 'quad-perfect') > 0 AS quad_perfect, count(*) FILTER (WHERE tag.slug = 'hemi-perfect') > 0 AS hemi_perfect,
          count(*) FILTER (WHERE tag.slug = 'near-misses') > 0 AS near_misses, count(*) FILTER (WHERE tag.slug = 'almost-perfect') > 0 AS almost_perfect,
          count(*) FILTER (WHERE tag.slug = 'near-perfect') > 0 AS near_perfect, count(*) FILTER (WHERE tag.slug = 'quasi-deficient') > 0 AS quasi_deficient,
          count(*) FILTER (WHERE tag.slug = 'quasi-perfect') > 0 AS quasi_perfect, count(*) FILTER (WHERE tag.slug = 'chosen-divisors') > 0 AS chosen_divisors,
          count(*) FILTER (WHERE tag.slug = 'semi-perfect') > 0 AS semi_perfect, count(*) FILTER (WHERE tag.slug = 'unitary-perfect') > 0 AS unitary_perfect,
          count(*) FILTER (WHERE tag.slug = 'bi-unitary-perfect') > 0 AS bi_unitary_perfect, count(*) FILTER (WHERE tag.slug = 'infinitary-perfect') > 0 AS infinitary_perfect,
          count(*) FILTER (WHERE tag.slug = 'divisor-averages') > 0 AS divisor_averages, count(*) FILTER (WHERE tag.slug = 'harmonic') > 0 AS harmonic,
          count(*) FILTER (WHERE tag.slug = 'sublime') > 0 AS sublime, count(*) FILTER (WHERE tag.slug = 'divisor-rich') > 0 AS divisor_rich,
          count(*) FILTER (WHERE tag.slug = 'highly-composite') > 0 AS highly_composite, count(*) FILTER (WHERE tag.slug = 'superabundant') > 0 AS superabundant,
          count(*) FILTER (WHERE tag.slug = 'colossally-abundant') > 0 AS colossally_abundant, count(*) FILTER (WHERE tag.slug = 'robin-violator') > 0 AS robin_violator,
          count(*) FILTER (WHERE tag.slug = 'friendliness') > 0 AS friendliness, count(*) FILTER (WHERE tag.slug = 'friendly') > 0 AS friendly,
          count(*) FILTER (WHERE tag.slug = 'solitary') > 0 AS solitary, count(*) FILTER (WHERE tag.slug = 'friendliness-unknown') > 0 AS friendliness_unknown,
          count(*) FILTER (WHERE tag.slug = 'aliquot') > 0 AS aliquot, count(*) FILTER (WHERE tag.slug = 'abundance') > 0 AS abundance,
          count(*) FILTER (WHERE tag.slug = 'abundant') > 0 AS abundant, count(*) FILTER (WHERE tag.slug = 'primitive-abundant') > 0 AS primitive_abundant,
          count(*) FILTER (WHERE tag.slug = 'weird') > 0 AS weird, count(*) FILTER (WHERE tag.slug = 'aliquot-fate') > 0 AS aliquot_fate,
          count(*) FILTER (WHERE tag.slug = 'terminates') > 0 AS terminates, count(*) FILTER (WHERE tag.slug = 'in-a-loop') > 0 AS in_a_loop,
          count(*) FILTER (WHERE tag.slug = 'amicable') > 0 AS amicable, count(*) FILTER (WHERE tag.slug = 'sociable') > 0 AS sociable,
          count(*) FILTER (WHERE tag.slug = 'joins-a-loop') > 0 AS joins_a_loop, count(*) FILTER (WHERE tag.slug = 'aspiring') > 0 AS aspiring,
          count(*) FILTER (WHERE tag.slug = 'socially-aspiring') > 0 AS socially_aspiring, count(*) FILTER (WHERE tag.slug = 'unresolved') > 0 AS unresolved,
          count(*) FILTER (WHERE tag.slug = 'touchability') > 0 AS touchability, count(*) FILTER (WHERE tag.slug = 'touchable') > 0 AS touchable,
          count(*) FILTER (WHERE tag.slug = 'untouchable') > 0 AS untouchable, count(*) FILTER (WHERE tag.slug = 'quasi-aliquot') > 0 AS quasi_aliquot,
          count(*) FILTER (WHERE tag.slug = 'quasi-abundance') > 0 AS quasi_abundance, count(*) FILTER (WHERE tag.slug = 'quasi-abundant') > 0 AS quasi_abundant,
          count(*) FILTER (WHERE tag.slug = 'quasi-aliquot-fate') > 0 AS quasi_aliquot_fate, count(*) FILTER (WHERE tag.slug = 'quasi-terminates') > 0 AS quasi_terminates,
          count(*) FILTER (WHERE tag.slug = 'in-a-quasi-loop') > 0 AS in_a_quasi_loop, count(*) FILTER (WHERE tag.slug = 'betrothed') > 0 AS betrothed,
          count(*) FILTER (WHERE tag.slug = 'quasi-sociable') > 0 AS quasi_sociable, count(*) FILTER (WHERE tag.slug = 'joins-a-quasi-loop') > 0 AS joins_a_quasi_loop,
          count(*) FILTER (WHERE tag.slug = 'quasi-aspiring') > 0 AS quasi_aspiring, count(*) FILTER (WHERE tag.slug = 'quasi-socially-aspiring') > 0 AS quasi_socially_aspiring,
          count(*) FILTER (WHERE tag.slug = 'quasi-unresolved') > 0 AS quasi_unresolved, count(*) FILTER (WHERE tag.slug = 'quasi-touchability') > 0 AS quasi_touchability,
          count(*) FILTER (WHERE tag.slug = 'quasi-touchable') > 0 AS quasi_touchable, count(*) FILTER (WHERE tag.slug = 'quasi-untouchable') > 0 AS quasi_untouchable,
          count(*) FILTER (WHERE tag.slug = 'magnitude-1-9') > 0 AS magnitude_1_9,
          count(*) FILTER (WHERE tag.slug = 'magnitude-10-99') > 0 AS magnitude_10_99,
          count(*) FILTER (WHERE tag.slug = 'magnitude-100-999') > 0 AS magnitude_100_999,
          count(*) FILTER (WHERE tag.slug = 'magnitude-1000-9999') > 0 AS magnitude_1000_9999,
          count(*) FILTER (WHERE tag.slug = 'magnitude-10000-99999') > 0 AS magnitude_10000_99999,
          count(*) FILTER (WHERE tag.slug = 'magnitude-100000-999999') > 0 AS magnitude_100000_999999,
          count(*) FILTER (WHERE tag.slug = 'magnitude-1000000-9999999') > 0 AS magnitude_1000000_9999999
        FROM enumerrans.number_tags AS link
        INNER JOIN enumerrans.tag_trees AS tree ON link.tag_id = tree.descendant_id
        INNER JOIN enumerrans.tags AS tag ON tree.ancestor_id = tag.id
        GROUP BY link."value"
      )
      SELECT
        numbers.abundancy, numbers.abundancy_denominator, numbers.abundancy_numerator,
        numbers.aliquot_length, numbers.aliquot_sum, numbers.bi_unitary_divisor_sum,
        numbers.divisor_count, numbers.divisor_sum, numbers.infinitary_divisor_sum,
        numbers.quasi_aliquot_length, numbers.quasi_aliquot_sum, numbers.unitary_aliquot_sum,
        numbers.unitary_divisor_count, numbers.unitary_divisor_sum, numbers."value",
        coalesce(tagged.magnitude, false) AS magnitude, coalesce(tagged.magnitude_1_10, false) AS magnitude_1_10,
        coalesce(tagged.magnitude_11_100, false) AS magnitude_11_100, coalesce(tagged.magnitude_101_1000, false) AS magnitude_101_1000,
        coalesce(tagged.magnitude_1001_10000, false) AS magnitude_1001_10000, coalesce(tagged.magnitude_10001_100000, false) AS magnitude_10001_100000,
        coalesce(tagged.magnitude_100001_1000000, false) AS magnitude_100001_1000000, coalesce(tagged.primality, false) AS primality,
        coalesce(tagged.unit, false) AS unit, coalesce(tagged.prime, false) AS prime,
        coalesce(tagged.mersenne_prime, false) AS mersenne_prime, coalesce(tagged.composite, false) AS composite,
        coalesce(tagged.perfection, false) AS perfection, coalesce(tagged.exact_ratio, false) AS exact_ratio,
        coalesce(tagged.multi_perfect, false) AS multi_perfect, coalesce(tagged.deficient, false) AS deficient,
        coalesce(tagged.perfect, false) AS perfect, coalesce(tagged.tri_perfect, false) AS tri_perfect,
        coalesce(tagged.quad_perfect, false) AS quad_perfect, coalesce(tagged.hemi_perfect, false) AS hemi_perfect,
        coalesce(tagged.near_misses, false) AS near_misses, coalesce(tagged.almost_perfect, false) AS almost_perfect,
        coalesce(tagged.near_perfect, false) AS near_perfect, coalesce(tagged.quasi_deficient, false) AS quasi_deficient,
        coalesce(tagged.quasi_perfect, false) AS quasi_perfect, coalesce(tagged.chosen_divisors, false) AS chosen_divisors,
        coalesce(tagged.semi_perfect, false) AS semi_perfect, coalesce(tagged.unitary_perfect, false) AS unitary_perfect,
        coalesce(tagged.bi_unitary_perfect, false) AS bi_unitary_perfect, coalesce(tagged.infinitary_perfect, false) AS infinitary_perfect,
        coalesce(tagged.divisor_averages, false) AS divisor_averages, coalesce(tagged.harmonic, false) AS harmonic,
        coalesce(tagged.sublime, false) AS sublime, coalesce(tagged.divisor_rich, false) AS divisor_rich,
        coalesce(tagged.highly_composite, false) AS highly_composite, coalesce(tagged.superabundant, false) AS superabundant,
        coalesce(tagged.colossally_abundant, false) AS colossally_abundant, coalesce(tagged.robin_violator, false) AS robin_violator,
        coalesce(tagged.friendliness, false) AS friendliness, coalesce(tagged.friendly, false) AS friendly,
        coalesce(tagged.solitary, false) AS solitary, coalesce(tagged.friendliness_unknown, false) AS friendliness_unknown,
        coalesce(tagged.aliquot, false) AS aliquot, coalesce(tagged.abundance, false) AS abundance,
        coalesce(tagged.abundant, false) AS abundant, coalesce(tagged.primitive_abundant, false) AS primitive_abundant,
        coalesce(tagged.weird, false) AS weird, coalesce(tagged.aliquot_fate, false) AS aliquot_fate,
        coalesce(tagged.terminates, false) AS terminates, coalesce(tagged.in_a_loop, false) AS in_a_loop,
        coalesce(tagged.amicable, false) AS amicable, coalesce(tagged.sociable, false) AS sociable,
        coalesce(tagged.joins_a_loop, false) AS joins_a_loop, coalesce(tagged.aspiring, false) AS aspiring,
        coalesce(tagged.socially_aspiring, false) AS socially_aspiring, coalesce(tagged.unresolved, false) AS unresolved,
        coalesce(tagged.touchability, false) AS touchability, coalesce(tagged.touchable, false) AS touchable,
        coalesce(tagged.untouchable, false) AS untouchable, coalesce(tagged.quasi_aliquot, false) AS quasi_aliquot,
        coalesce(tagged.quasi_abundance, false) AS quasi_abundance, coalesce(tagged.quasi_abundant, false) AS quasi_abundant,
        coalesce(tagged.quasi_aliquot_fate, false) AS quasi_aliquot_fate, coalesce(tagged.quasi_terminates, false) AS quasi_terminates,
        coalesce(tagged.in_a_quasi_loop, false) AS in_a_quasi_loop, coalesce(tagged.betrothed, false) AS betrothed,
        coalesce(tagged.quasi_sociable, false) AS quasi_sociable, coalesce(tagged.joins_a_quasi_loop, false) AS joins_a_quasi_loop,
        coalesce(tagged.quasi_aspiring, false) AS quasi_aspiring, coalesce(tagged.quasi_socially_aspiring, false) AS quasi_socially_aspiring,
        coalesce(tagged.quasi_unresolved, false) AS quasi_unresolved, coalesce(tagged.quasi_touchability, false) AS quasi_touchability,
        coalesce(tagged.quasi_touchable, false) AS quasi_touchable, coalesce(tagged.quasi_untouchable, false) AS quasi_untouchable,
        coalesce(tagged.magnitude_1_9, false) AS magnitude_1_9,
        coalesce(tagged.magnitude_10_99, false) AS magnitude_10_99,
        coalesce(tagged.magnitude_100_999, false) AS magnitude_100_999,
        coalesce(tagged.magnitude_1000_9999, false) AS magnitude_1000_9999,
        coalesce(tagged.magnitude_10000_99999, false) AS magnitude_10000_99999,
        coalesce(tagged.magnitude_100000_999999, false) AS magnitude_100000_999999,
        coalesce(tagged.magnitude_1000000_9999999, false) AS magnitude_1000000_9999999
      FROM enumerrans.numbers
      LEFT JOIN tagged ON numbers."value" = tagged."value"`);
    await queryRunner.query(
      `INSERT INTO enumerrans_analytical.ingest_changes DEFAULT VALUES`,
    );
  }

  /** A view loses a column only by being made again. */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(`DROP VIEW enumerrans_analytical.numbers_source`);
    await queryRunner.query(`CREATE VIEW enumerrans_analytical.numbers_source AS
      WITH tagged AS (
        SELECT
          link."value",
          count(*) FILTER (WHERE tag.slug = 'magnitude') > 0 AS magnitude, count(*) FILTER (WHERE tag.slug = 'primality') > 0 AS primality,
          count(*) FILTER (WHERE tag.slug = 'unit') > 0 AS unit, count(*) FILTER (WHERE tag.slug = 'prime') > 0 AS prime,
          count(*) FILTER (WHERE tag.slug = 'mersenne-prime') > 0 AS mersenne_prime, count(*) FILTER (WHERE tag.slug = 'composite') > 0 AS composite,
          count(*) FILTER (WHERE tag.slug = 'perfection') > 0 AS perfection, count(*) FILTER (WHERE tag.slug = 'exact-ratio') > 0 AS exact_ratio,
          count(*) FILTER (WHERE tag.slug = 'multi-perfect') > 0 AS multi_perfect, count(*) FILTER (WHERE tag.slug = 'deficient') > 0 AS deficient,
          count(*) FILTER (WHERE tag.slug = 'perfect') > 0 AS perfect, count(*) FILTER (WHERE tag.slug = 'tri-perfect') > 0 AS tri_perfect,
          count(*) FILTER (WHERE tag.slug = 'quad-perfect') > 0 AS quad_perfect, count(*) FILTER (WHERE tag.slug = 'hemi-perfect') > 0 AS hemi_perfect,
          count(*) FILTER (WHERE tag.slug = 'near-misses') > 0 AS near_misses, count(*) FILTER (WHERE tag.slug = 'almost-perfect') > 0 AS almost_perfect,
          count(*) FILTER (WHERE tag.slug = 'near-perfect') > 0 AS near_perfect, count(*) FILTER (WHERE tag.slug = 'quasi-deficient') > 0 AS quasi_deficient,
          count(*) FILTER (WHERE tag.slug = 'quasi-perfect') > 0 AS quasi_perfect, count(*) FILTER (WHERE tag.slug = 'chosen-divisors') > 0 AS chosen_divisors,
          count(*) FILTER (WHERE tag.slug = 'semi-perfect') > 0 AS semi_perfect, count(*) FILTER (WHERE tag.slug = 'unitary-perfect') > 0 AS unitary_perfect,
          count(*) FILTER (WHERE tag.slug = 'bi-unitary-perfect') > 0 AS bi_unitary_perfect, count(*) FILTER (WHERE tag.slug = 'infinitary-perfect') > 0 AS infinitary_perfect,
          count(*) FILTER (WHERE tag.slug = 'divisor-averages') > 0 AS divisor_averages, count(*) FILTER (WHERE tag.slug = 'harmonic') > 0 AS harmonic,
          count(*) FILTER (WHERE tag.slug = 'sublime') > 0 AS sublime, count(*) FILTER (WHERE tag.slug = 'divisor-rich') > 0 AS divisor_rich,
          count(*) FILTER (WHERE tag.slug = 'highly-composite') > 0 AS highly_composite, count(*) FILTER (WHERE tag.slug = 'superabundant') > 0 AS superabundant,
          count(*) FILTER (WHERE tag.slug = 'colossally-abundant') > 0 AS colossally_abundant, count(*) FILTER (WHERE tag.slug = 'robin-violator') > 0 AS robin_violator,
          count(*) FILTER (WHERE tag.slug = 'friendliness') > 0 AS friendliness, count(*) FILTER (WHERE tag.slug = 'friendly') > 0 AS friendly,
          count(*) FILTER (WHERE tag.slug = 'solitary') > 0 AS solitary, count(*) FILTER (WHERE tag.slug = 'friendliness-unknown') > 0 AS friendliness_unknown,
          count(*) FILTER (WHERE tag.slug = 'aliquot') > 0 AS aliquot, count(*) FILTER (WHERE tag.slug = 'abundance') > 0 AS abundance,
          count(*) FILTER (WHERE tag.slug = 'abundant') > 0 AS abundant, count(*) FILTER (WHERE tag.slug = 'primitive-abundant') > 0 AS primitive_abundant,
          count(*) FILTER (WHERE tag.slug = 'weird') > 0 AS weird, count(*) FILTER (WHERE tag.slug = 'aliquot-fate') > 0 AS aliquot_fate,
          count(*) FILTER (WHERE tag.slug = 'terminates') > 0 AS terminates, count(*) FILTER (WHERE tag.slug = 'in-a-loop') > 0 AS in_a_loop,
          count(*) FILTER (WHERE tag.slug = 'amicable') > 0 AS amicable, count(*) FILTER (WHERE tag.slug = 'sociable') > 0 AS sociable,
          count(*) FILTER (WHERE tag.slug = 'joins-a-loop') > 0 AS joins_a_loop, count(*) FILTER (WHERE tag.slug = 'aspiring') > 0 AS aspiring,
          count(*) FILTER (WHERE tag.slug = 'socially-aspiring') > 0 AS socially_aspiring, count(*) FILTER (WHERE tag.slug = 'unresolved') > 0 AS unresolved,
          count(*) FILTER (WHERE tag.slug = 'touchability') > 0 AS touchability, count(*) FILTER (WHERE tag.slug = 'touchable') > 0 AS touchable,
          count(*) FILTER (WHERE tag.slug = 'untouchable') > 0 AS untouchable, count(*) FILTER (WHERE tag.slug = 'quasi-aliquot') > 0 AS quasi_aliquot,
          count(*) FILTER (WHERE tag.slug = 'quasi-abundance') > 0 AS quasi_abundance, count(*) FILTER (WHERE tag.slug = 'quasi-abundant') > 0 AS quasi_abundant,
          count(*) FILTER (WHERE tag.slug = 'quasi-aliquot-fate') > 0 AS quasi_aliquot_fate, count(*) FILTER (WHERE tag.slug = 'quasi-terminates') > 0 AS quasi_terminates,
          count(*) FILTER (WHERE tag.slug = 'in-a-quasi-loop') > 0 AS in_a_quasi_loop, count(*) FILTER (WHERE tag.slug = 'betrothed') > 0 AS betrothed,
          count(*) FILTER (WHERE tag.slug = 'quasi-sociable') > 0 AS quasi_sociable, count(*) FILTER (WHERE tag.slug = 'joins-a-quasi-loop') > 0 AS joins_a_quasi_loop,
          count(*) FILTER (WHERE tag.slug = 'quasi-aspiring') > 0 AS quasi_aspiring, count(*) FILTER (WHERE tag.slug = 'quasi-socially-aspiring') > 0 AS quasi_socially_aspiring,
          count(*) FILTER (WHERE tag.slug = 'quasi-unresolved') > 0 AS quasi_unresolved, count(*) FILTER (WHERE tag.slug = 'quasi-touchability') > 0 AS quasi_touchability,
          count(*) FILTER (WHERE tag.slug = 'quasi-touchable') > 0 AS quasi_touchable, count(*) FILTER (WHERE tag.slug = 'quasi-untouchable') > 0 AS quasi_untouchable,
          count(*) FILTER (WHERE tag.slug = 'magnitude-1-9') > 0 AS magnitude_1_9,
          count(*) FILTER (WHERE tag.slug = 'magnitude-10-99') > 0 AS magnitude_10_99,
          count(*) FILTER (WHERE tag.slug = 'magnitude-100-999') > 0 AS magnitude_100_999,
          count(*) FILTER (WHERE tag.slug = 'magnitude-1000-9999') > 0 AS magnitude_1000_9999,
          count(*) FILTER (WHERE tag.slug = 'magnitude-10000-99999') > 0 AS magnitude_10000_99999,
          count(*) FILTER (WHERE tag.slug = 'magnitude-100000-999999') > 0 AS magnitude_100000_999999,
          count(*) FILTER (WHERE tag.slug = 'magnitude-1000000-9999999') > 0 AS magnitude_1000000_9999999
        FROM enumerrans.number_tags AS link
        INNER JOIN enumerrans.tag_trees AS tree ON link.tag_id = tree.descendant_id
        INNER JOIN enumerrans.tags AS tag ON tree.ancestor_id = tag.id
        GROUP BY link."value"
      )
      SELECT
        numbers.abundancy, numbers.abundancy_denominator, numbers.abundancy_numerator,
        numbers.aliquot_length, numbers.aliquot_sum, numbers.bi_unitary_divisor_sum,
        numbers.divisor_count, numbers.divisor_sum, numbers.infinitary_divisor_sum,
        numbers.quasi_aliquot_length, numbers.quasi_aliquot_sum, numbers.unitary_aliquot_sum,
        numbers.unitary_divisor_count, numbers.unitary_divisor_sum, numbers."value",
        coalesce(tagged.magnitude, false) AS magnitude, coalesce(tagged.primality, false) AS primality,
        coalesce(tagged.unit, false) AS unit, coalesce(tagged.prime, false) AS prime,
        coalesce(tagged.mersenne_prime, false) AS mersenne_prime, coalesce(tagged.composite, false) AS composite,
        coalesce(tagged.perfection, false) AS perfection, coalesce(tagged.exact_ratio, false) AS exact_ratio,
        coalesce(tagged.multi_perfect, false) AS multi_perfect, coalesce(tagged.deficient, false) AS deficient,
        coalesce(tagged.perfect, false) AS perfect, coalesce(tagged.tri_perfect, false) AS tri_perfect,
        coalesce(tagged.quad_perfect, false) AS quad_perfect, coalesce(tagged.hemi_perfect, false) AS hemi_perfect,
        coalesce(tagged.near_misses, false) AS near_misses, coalesce(tagged.almost_perfect, false) AS almost_perfect,
        coalesce(tagged.near_perfect, false) AS near_perfect, coalesce(tagged.quasi_deficient, false) AS quasi_deficient,
        coalesce(tagged.quasi_perfect, false) AS quasi_perfect, coalesce(tagged.chosen_divisors, false) AS chosen_divisors,
        coalesce(tagged.semi_perfect, false) AS semi_perfect, coalesce(tagged.unitary_perfect, false) AS unitary_perfect,
        coalesce(tagged.bi_unitary_perfect, false) AS bi_unitary_perfect, coalesce(tagged.infinitary_perfect, false) AS infinitary_perfect,
        coalesce(tagged.divisor_averages, false) AS divisor_averages, coalesce(tagged.harmonic, false) AS harmonic,
        coalesce(tagged.sublime, false) AS sublime, coalesce(tagged.divisor_rich, false) AS divisor_rich,
        coalesce(tagged.highly_composite, false) AS highly_composite, coalesce(tagged.superabundant, false) AS superabundant,
        coalesce(tagged.colossally_abundant, false) AS colossally_abundant, coalesce(tagged.robin_violator, false) AS robin_violator,
        coalesce(tagged.friendliness, false) AS friendliness, coalesce(tagged.friendly, false) AS friendly,
        coalesce(tagged.solitary, false) AS solitary, coalesce(tagged.friendliness_unknown, false) AS friendliness_unknown,
        coalesce(tagged.aliquot, false) AS aliquot, coalesce(tagged.abundance, false) AS abundance,
        coalesce(tagged.abundant, false) AS abundant, coalesce(tagged.primitive_abundant, false) AS primitive_abundant,
        coalesce(tagged.weird, false) AS weird, coalesce(tagged.aliquot_fate, false) AS aliquot_fate,
        coalesce(tagged.terminates, false) AS terminates, coalesce(tagged.in_a_loop, false) AS in_a_loop,
        coalesce(tagged.amicable, false) AS amicable, coalesce(tagged.sociable, false) AS sociable,
        coalesce(tagged.joins_a_loop, false) AS joins_a_loop, coalesce(tagged.aspiring, false) AS aspiring,
        coalesce(tagged.socially_aspiring, false) AS socially_aspiring, coalesce(tagged.unresolved, false) AS unresolved,
        coalesce(tagged.touchability, false) AS touchability, coalesce(tagged.touchable, false) AS touchable,
        coalesce(tagged.untouchable, false) AS untouchable, coalesce(tagged.quasi_aliquot, false) AS quasi_aliquot,
        coalesce(tagged.quasi_abundance, false) AS quasi_abundance, coalesce(tagged.quasi_abundant, false) AS quasi_abundant,
        coalesce(tagged.quasi_aliquot_fate, false) AS quasi_aliquot_fate, coalesce(tagged.quasi_terminates, false) AS quasi_terminates,
        coalesce(tagged.in_a_quasi_loop, false) AS in_a_quasi_loop, coalesce(tagged.betrothed, false) AS betrothed,
        coalesce(tagged.quasi_sociable, false) AS quasi_sociable, coalesce(tagged.joins_a_quasi_loop, false) AS joins_a_quasi_loop,
        coalesce(tagged.quasi_aspiring, false) AS quasi_aspiring, coalesce(tagged.quasi_socially_aspiring, false) AS quasi_socially_aspiring,
        coalesce(tagged.quasi_unresolved, false) AS quasi_unresolved, coalesce(tagged.quasi_touchability, false) AS quasi_touchability,
        coalesce(tagged.quasi_touchable, false) AS quasi_touchable, coalesce(tagged.quasi_untouchable, false) AS quasi_untouchable,
        coalesce(tagged.magnitude_1_9, false) AS magnitude_1_9,
        coalesce(tagged.magnitude_10_99, false) AS magnitude_10_99,
        coalesce(tagged.magnitude_100_999, false) AS magnitude_100_999,
        coalesce(tagged.magnitude_1000_9999, false) AS magnitude_1000_9999,
        coalesce(tagged.magnitude_10000_99999, false) AS magnitude_10000_99999,
        coalesce(tagged.magnitude_100000_999999, false) AS magnitude_100000_999999,
        coalesce(tagged.magnitude_1000000_9999999, false) AS magnitude_1000000_9999999
      FROM enumerrans.numbers
      LEFT JOIN tagged ON numbers."value" = tagged."value"`);
    await queryRunner.query(
      `ALTER TABLE enumerrans_analytical.numbers DROP COLUMN magnitude_1_10`,
    );
    await queryRunner.query(
      `ALTER TABLE enumerrans_analytical.numbers DROP COLUMN magnitude_11_100`,
    );
    await queryRunner.query(
      `ALTER TABLE enumerrans_analytical.numbers DROP COLUMN magnitude_101_1000`,
    );
    await queryRunner.query(
      `ALTER TABLE enumerrans_analytical.numbers DROP COLUMN magnitude_1001_10000`,
    );
    await queryRunner.query(
      `ALTER TABLE enumerrans_analytical.numbers DROP COLUMN magnitude_10001_100000`,
    );
    await queryRunner.query(
      `ALTER TABLE enumerrans_analytical.numbers DROP COLUMN magnitude_100001_1000000`,
    );
  }
}
