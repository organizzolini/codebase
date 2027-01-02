import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import { MorphemeSense } from "../morpheme-sense/morpheme-sense.entities";
import { Morpheme } from "../morpheme/morpheme.entities";

import { Coinage } from "./coinage.entities";

import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * One morpheme of a reading, with the sense applied, at its place in word order.
 *
 * The natural key is the reading and position. Deleting a sense clears the choice and keeps the part.
 */
@Entity({
  comment: "One morpheme of a coinage and the sense applied",
  name: "coinage_parts",
})
@Unique("coinage_parts_coinage_position", ["coinageId", "position"])
export class CoinagePart extends PostgresqlUpdatableEntity {
  @JoinColumn({ name: "coinage_id" })
  @ManyToOne(() => Coinage, { nullable: false, onDelete: "CASCADE" })
  coinage?: Relation<Coinage>;

  @Column("uuid", { comment: "The reading this part composes" })
  coinageId!: string;

  @JoinColumn({ name: "morpheme_id" })
  @ManyToOne(() => Morpheme, { nullable: false, onDelete: "RESTRICT" })
  morpheme?: Relation<Morpheme>;

  @Column("uuid", { comment: "The morpheme occupying this place" })
  @Index("coinage_parts_morpheme_id")
  morphemeId!: string;

  @Column("smallint", {
    comment: "Zero-based place of the part in word order",
  })
  position!: number;

  @JoinColumn({ name: "sense_id" })
  @ManyToOne(() => MorphemeSense, { nullable: true, onDelete: "SET NULL" })
  sense?: Relation<MorphemeSense>;

  @Column("uuid", {
    comment: "The morpheme sense applied, null for a root or a deleted sense",
    nullable: true,
  })
  @Index("coinage_parts_sense_id")
  senseId?: null | string;
}
