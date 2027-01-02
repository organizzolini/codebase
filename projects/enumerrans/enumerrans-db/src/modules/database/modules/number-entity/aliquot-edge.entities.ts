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
  Graph,
  GraphLabel,
  GraphSource,
  GraphTarget,
} from "@codebase/persistence";

import { NumberEntity } from "./number-entity.entities";

import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * One row of `aliquot_edges`: the next term of `source`'s aliquot or quasi-aliquot sequence.
 *
 * `target` is a plain bigint with no foreign key, since s(n) can exceed the stored range. Each number has one edge of each kind.
 */
@Check("aliquot_edges_kind", `"kind" in ('aliquot', 'quasi-aliquot')`)
@Entity({
  comment: "One next term of an aliquot or quasi-aliquot sequence",
  name: "aliquot_edges",
})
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
