import { Column, Entity } from "typeorm";

import { LookupBase } from "../../../subject/modules/lookup-base/lookup-base.entities";

// 🧬 Entities

/** A deck of cards: Lenormand or Tarot. */
@Entity({ comment: "A deck of cards", name: "card_decks" })
export class CardDeck extends LookupBase {
  @Column("varchar", {
    comment: "The Latin name of the deck (e.g. 'Tarocus')",
    length: 64,
  })
  latinName!: string;
}
