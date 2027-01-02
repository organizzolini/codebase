import { Column, Entity, Unique } from "typeorm";

import { LookupBase } from "../../../../../lookup-base/lookup-base.entities";

// 🧬 Entities

/** A deck of cards: Lenormand or Tarot. */
@Entity({ comment: "A deck of cards", name: "card_decks" })
@Unique("card_decks_natural_key", ["slug"])
export class CardDeck extends LookupBase {
  @Column("varchar", {
    comment: "The Latin name of the deck (e.g. 'Tarocus')",
    length: 64,
  })
  latinName!: string;
}
