import { Column, Entity, PrimaryColumn } from "typeorm";

// 🧬 Entities

/**
 * One row of `numbers`: a whole number and one column per field, all computed by `enumerrans-core`.
 *
 * Bigint columns are read as strings, since `pg` returns them so. A length is none for a sequence that is open or passes the search limit.
 */
@Entity({
  comment: "One whole number and its computed fields",
  name: "numbers",
})
export class NumberEntity {
  /** sigma(n) / n as a double, for sorting and ranges. */
  @Column("double precision")
  abundancy!: number;

  /** The denominator of sigma(n) / n in lowest terms. */
  @Column("bigint")
  abundancyDenominator!: string;

  /** The numerator of sigma(n) / n in lowest terms. */
  @Column("bigint")
  abundancyNumerator!: string;

  /** Steps of its aliquot sequence; none when open or past our limit. */
  @Column("smallint", { nullable: true })
  aliquotLength?: null | number;

  /** s(n), the sum of its proper divisors. */
  @Column("bigint")
  aliquotSum!: string;

  /** The sum of its bi-unitary divisors. */
  @Column("bigint")
  biUnitaryDivisorSum!: string;

  /** d(n), how many divisors it has. */
  @Column("smallint")
  divisorCount!: number;

  /** sigma(n), the sum of its divisors. */
  @Column("bigint")
  divisorSum!: string;

  /** The sum of its infinitary divisors. */
  @Column("bigint")
  infinitaryDivisorSum!: string;

  /** Steps of its quasi-aliquot sequence; none past our limit. */
  @Column("smallint", { nullable: true })
  quasiAliquotLength?: null | number;

  /** s(n) - 1, the quasi-aliquot sum. */
  @Column("bigint")
  quasiAliquotSum!: string;

  /** The sum of its unitary divisors other than itself. */
  @Column("bigint")
  unitaryAliquotSum!: string;

  /** How many unitary divisors it has. */
  @Column("smallint")
  unitaryDivisorCount!: number;

  /** The sum of its unitary divisors. */
  @Column("bigint")
  unitaryDivisorSum!: string;

  /** The number itself. */
  @PrimaryColumn("bigint")
  value!: string;
}
