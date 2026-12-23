import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from "typeorm";

import {
  DirectedAcyclicGraph,
  Graph,
  GraphLabel,
  GraphSource,
  GraphTarget,
} from "@codebase/persistence";

import { Tag } from "../catalog/catalog.entities";

import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * One row of `numbers`: a whole number and one column per field, all computed by `enumerrans-core`.
 *
 * Bigint columns are read as strings, since `pg` returns them so. A length is none for a sequence that is open or passes the search limit.
 */
@Entity({ name: "numbers" })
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

  /** Steps of its aliquot sequence before it ends or is capped. */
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

  /** Steps of its quasi-aliquot sequence before it ends or is capped. */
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

/**
 * One row of `aliquot_edges`: the next term of `source`'s aliquot or quasi-aliquot sequence.
 *
 * `target` is a plain bigint with no foreign key, since s(n) can exceed the stored range. Each number has one edge of each kind.
 */
@Check("aliquot_edges_kind", `"kind" in ('aliquot', 'quasi-aliquot')`)
@Entity()
@Graph({ directed: true })
@Index("aliquot_edges_target", ["target"])
export class AliquotEdge {
  /** `aliquot` or `quasi-aliquot`. */
  @GraphLabel()
  @PrimaryColumn("text")
  kind!: string;

  /** The number whose next term it is. */
  @GraphSource()
  @PrimaryColumn("bigint")
  source!: string;

  @JoinColumn({ name: "source" })
  @ManyToOne(() => NumberEntity, { onDelete: "CASCADE" })
  sourceNumber?: Relation<NumberEntity>;

  /** The next term, which may lie beyond the numbers stored. */
  @Column("bigint")
  @GraphTarget()
  target!: string;
}

/**
 * One row of `divisor_edges`: `source` is `target` divided by one prime that divides it.
 *
 * A number's divisors are its ancestors and its multiples its descendants.
 */
@DirectedAcyclicGraph()
@Entity()
@Index("divisor_edges_target", ["target"])
export class DivisorEdge {
  /** n / p. */
  @GraphSource()
  @PrimaryColumn("bigint")
  source!: string;

  @JoinColumn({ name: "source" })
  @ManyToOne(() => NumberEntity, { onDelete: "CASCADE" })
  sourceNumber?: Relation<NumberEntity>;

  /** n. */
  @GraphTarget()
  @PrimaryColumn("bigint")
  target!: string;

  @JoinColumn({ name: "target" })
  @ManyToOne(() => NumberEntity, { onDelete: "CASCADE" })
  targetNumber?: Relation<NumberEntity>;
}

/**
 * One row of `number_tags`: a tag a number carries.
 *
 * `value` has no foreign key to `numbers`; the tag is deleted with its links.
 */
@Entity()
@Index("number_tags_tag_id_value", ["tagId", "value"])
export class NumberTag {
  @JoinColumn({ name: "tag_id" })
  @ManyToOne(() => Tag, { onDelete: "CASCADE" })
  tag?: Relation<Tag>;

  /** The tag carried. */
  @PrimaryColumn("uuid")
  tagId!: string;

  /** The number that carries it. */
  @PrimaryColumn("bigint")
  value!: string;
}
