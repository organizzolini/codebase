import { Column, Entity, JoinColumn, ManyToOne } from "typeorm";

import { LookupBase } from "../../../../../subject/modules/lookup-base/lookup-base.entity";

import type { Element } from "../../../../../element/modules/elemental/modules/element/element.entity";
import type { Relation } from "typeorm";

/** A tarot suit, or the major arcana, which has no element. */
@Entity({
  comment: "A tarot suit or the major arcana, with its element",
  name: "card_suits",
})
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
