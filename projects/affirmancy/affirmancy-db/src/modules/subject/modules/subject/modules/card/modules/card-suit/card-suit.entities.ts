import { Column, Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { LookupBase } from "../../../../../lookup-base/lookup-base.entities";

import type { Element } from "../../../element/modules/element/element.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/** A tarot suit, or the major arcana, which has no element. */
@Entity({
  comment: "A tarot suit or the major arcana, with its element",
  name: "card_suits",
})
@Unique("card_suits_natural_key", ["slug"])
export class CardSuit extends LookupBase {
  @JoinColumn({ name: "element_id" })
  @ManyToOne("Element", { nullable: true, onDelete: "RESTRICT" })
  element!: null | Relation<Element>;

  @Column("varchar", {
    comment: "The Latin name of the suit (e.g. 'Eques')",
    length: 64,
  })
  latinName!: string;
}
