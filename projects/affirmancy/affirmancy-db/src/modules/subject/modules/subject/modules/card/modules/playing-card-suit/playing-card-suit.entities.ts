import { Column, Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { LookupBase } from "../../../../../lookup-base/lookup-base.entities";

import type { CardSuit } from "../card-suit/card-suit.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/** A playing-card suit (Hearts, Clubs, Diamonds, Spades), mapped to a tarot suit. */
@Entity({
  comment: "A playing-card suit and the tarot suit it maps to",
  name: "playing_card_suits",
})
@Unique("playing_card_suits_natural_key", ["slug"])
export class PlayingCardSuit extends LookupBase {
  @Column("varchar", {
    comment: "The Latin name of the suit (e.g. 'Corda')",
    length: 64,
  })
  latinName!: string;

  @JoinColumn({ name: "tarot_suit_id" })
  @ManyToOne("CardSuit", { nullable: false, onDelete: "RESTRICT" })
  tarotSuit!: Relation<CardSuit>;
}
