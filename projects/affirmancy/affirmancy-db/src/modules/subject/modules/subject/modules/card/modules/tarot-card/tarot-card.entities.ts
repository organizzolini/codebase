import { Check, Column, Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { Subject } from "../../../../subject.entities";

import type { AstrologyPlanet } from "../../../astrology/modules/astrology-planet/astrology-planet.entities";
import type { AstrologySign } from "../../../astrology/modules/astrology-sign/astrology-sign.entities";
import type { AstrologySignDecan } from "../../../astrology/modules/astrology-sign/modules/astrology-sign-decan/astrology-sign-decan.entities";
import type { Modality } from "../../../astrology/modules/astrology-sign/modules/modality/modality.entities";
import type { Polarity } from "../../../astrology/modules/astrology-sign/modules/polarity/polarity.entities";
import type { Chakra } from "../../../body/modules/chakra/chakra.entities";
import type { Element } from "../../../element/modules/element/element.entities";
import type { HebrewLetter } from "../../../kabbalah/modules/hebrew-letter/hebrew-letter.entities";
import type { CardDeck } from "../card-deck/card-deck.entities";
import type { CardRank } from "../card-rank/card-rank.entities";
import type { CardSuit } from "../card-suit/card-suit.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * The tarot card subjects. Every card stores its own element, modality,
 * polarity and chakra. The check allows three shapes: a major arcana (Hebrew
 * letter, no rank), a pip card (rank and sign decan), or an ace or court card
 * (rank, own sign and planet).
 */
@Check(
  "tarot_card_shape",
  `("card_rank_id" IS NULL AND "hebrew_letter_id" IS NOT NULL AND "astrology_sign_decan_id" IS NULL AND "sign_id" IS NULL AND "planet_id" IS NULL) OR ("card_rank_id" IS NOT NULL AND "hebrew_letter_id" IS NULL AND "astrology_sign_decan_id" IS NOT NULL AND "sign_id" IS NULL AND "planet_id" IS NULL) OR ("card_rank_id" IS NOT NULL AND "hebrew_letter_id" IS NULL AND "astrology_sign_decan_id" IS NULL AND "sign_id" IS NOT NULL AND "planet_id" IS NOT NULL)`,
)
@Entity({
  comment: "A tarot card subject",
  name: "tarot_cards",
})
@Unique("tarot_cards_natural_key", ["slug"])
@Unique("tarot_card_hebrew_letter", ["hebrewLetter"])
@Unique("tarot_card_astrology_sign_decan", ["astrologySignDecan"])
@Unique("tarot_card_suit_card_rank", ["suit", "cardRank"])
export class TarotCard extends Subject {
  static readonly subjectType = "tarot-card";

  @JoinColumn({ name: "astrology_sign_decan_id" })
  @ManyToOne("AstrologySignDecan", { nullable: true, onDelete: "RESTRICT" })
  astrologySignDecan!: null | Relation<AstrologySignDecan>;

  @JoinColumn({ name: "card_rank_id" })
  @ManyToOne("CardRank", { nullable: true, onDelete: "RESTRICT" })
  cardRank!: null | Relation<CardRank>;

  @JoinColumn({ name: "chakra_id" })
  @ManyToOne("Chakra", { nullable: false, onDelete: "RESTRICT" })
  chakra!: Relation<Chakra>;

  @JoinColumn({ name: "deck_id" })
  @ManyToOne("CardDeck", { nullable: false, onDelete: "RESTRICT" })
  deck!: Relation<CardDeck>;

  @JoinColumn({ name: "element_id" })
  @ManyToOne("Element", { nullable: false, onDelete: "RESTRICT" })
  element!: Relation<Element>;

  @JoinColumn({ name: "hebrew_letter_id" })
  @ManyToOne("HebrewLetter", { nullable: true, onDelete: "RESTRICT" })
  hebrewLetter!: null | Relation<HebrewLetter>;

  @Column("varchar", {
    comment: "The Latin name of the card (e.g. 'Magus')",
    length: 64,
  })
  latinName!: string;

  @JoinColumn({ name: "modality_id" })
  @ManyToOne("Modality", { nullable: false, onDelete: "RESTRICT" })
  modality!: Relation<Modality>;

  @JoinColumn({ name: "planet_id" })
  @ManyToOne("AstrologyPlanet", { nullable: true, onDelete: "RESTRICT" })
  planet!: null | Relation<AstrologyPlanet>;

  @JoinColumn({ name: "polarity_id" })
  @ManyToOne("Polarity", { nullable: false, onDelete: "RESTRICT" })
  polarity!: Relation<Polarity>;

  @JoinColumn({ name: "sign_id" })
  @ManyToOne("AstrologySign", { nullable: true, onDelete: "RESTRICT" })
  sign!: null | Relation<AstrologySign>;

  @JoinColumn({ name: "suit_id" })
  @ManyToOne("CardSuit", { nullable: false, onDelete: "RESTRICT" })
  suit!: Relation<CardSuit>;
}
