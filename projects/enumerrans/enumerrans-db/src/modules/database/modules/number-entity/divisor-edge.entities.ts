import { Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from "typeorm";

import {
  DirectedAcyclicGraph,
  GraphSource,
  GraphTarget,
} from "@codebase/persistence";

import { NumberEntity } from "./number-entity.entities";

import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * One row of `divisor_edges`: `source` is `target` divided by one prime that divides it.
 *
 * A number's divisors are its ancestors and its multiples its descendants.
 */
@DirectedAcyclicGraph()
@Entity({
  comment: "One link from a divisor to its prime multiple",
  name: "divisor_edges",
})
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
