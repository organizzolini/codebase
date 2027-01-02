import { Column, Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { LookupBase } from "../../../../../lookup-base/lookup-base.entities";

import type { Sefirah } from "../../../kabbalah/modules/sefirah/sefirah.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/** A card rank (Ace to King), with its numeral and Sefirah. */
@Entity({
  comment: "A card rank, with its Latin name, numeral and Sefirah",
  name: "card_ranks",
})
@Unique("card_ranks_natural_key", ["slug"])
export class CardRank extends LookupBase {
  @Column("varchar", {
    comment: "The Latin name of the rank (e.g. 'Duo')",
    length: 64,
  })
  latinName!: string;

  @Column("varchar", {
    comment: "The Roman numeral of the rank (e.g. 'XI')",
    length: 8,
  })
  numeral!: string;

  @JoinColumn({ name: "sefirah_id" })
  @ManyToOne("Sefirah", { nullable: false, onDelete: "RESTRICT" })
  sefirah!: Relation<Sefirah>;
}
