import { Check, Column, Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { SubjectDetail } from "../subject/subject-detail.entity";

import type { AstrologyPlanet } from "../astrology/astrology-planet.entity";
import type { AstrologySign } from "../astrology/astrology-sign.entity";
import type { Modality } from "../astrology/modality.entity";
import type { Polarity } from "../astrology/polarity.entity";
import type { Element } from "../element/element.entity";
import type { Chakra } from "../kabbalah/chakra.entity";
import type { HebrewLetter } from "../kabbalah/hebrew-letter.entity";
import type { CardDeck } from "./card-deck.entity";
import type { CardRank } from "./card-rank.entity";
import type { CardSuit } from "./card-suit.entity";
import type { Decan } from "./decan.entity";
import type { Relation } from "typeorm";

/**
 * The tarot card subjects. Every card stores its own element, modality,
 * polarity and chakra. Where its sign and planet come from depends on the kind
 * of card, and the check allows exactly these three shapes: a major arcana has
 * a Hebrew letter and no rank (its element, planet or sign come through the
 * letter's class); a pip card (two to ten) has a rank and a decan (its sign and
 * planet come from the decan); an ace or court card has a rank and carries its
 * own sign and planet. The Sefirah of a minor card comes from its rank, and the
 * element of its suit from the suit.
 */
@Check(
  "tarot_card_shape",
  `("rank_id" IS NULL AND "hebrew_letter_id" IS NOT NULL AND "decan_id" IS NULL AND "sign_id" IS NULL AND "planet_id" IS NULL) OR ("rank_id" IS NOT NULL AND "hebrew_letter_id" IS NULL AND "decan_id" IS NOT NULL AND "sign_id" IS NULL AND "planet_id" IS NULL) OR ("rank_id" IS NOT NULL AND "hebrew_letter_id" IS NULL AND "decan_id" IS NULL AND "sign_id" IS NOT NULL AND "planet_id" IS NOT NULL)`,
)
@Entity({
  comment: "The typed row of a tarot card subject",
  name: "tarot_cards",
})
@Unique("tarot_card_decan", ["decan"])
@Unique("tarot_card_hebrew_letter", ["hebrewLetter"])
@Unique("tarot_card_suit_rank", ["suit", "rank"])
export class TarotCard extends SubjectDetail {
  @JoinColumn({ name: "chakra_id" })
  @ManyToOne("Chakra", { nullable: false, onDelete: "RESTRICT" })
  chakra!: Relation<Chakra>;

  @JoinColumn({ name: "decan_id" })
  @ManyToOne("Decan", { nullable: true, onDelete: "RESTRICT" })
  decan!: null | Relation<Decan>;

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

  @JoinColumn({ name: "rank_id" })
  @ManyToOne("CardRank", { nullable: true, onDelete: "RESTRICT" })
  rank!: null | Relation<CardRank>;

  @JoinColumn({ name: "sign_id" })
  @ManyToOne("AstrologySign", { nullable: true, onDelete: "RESTRICT" })
  sign!: null | Relation<AstrologySign>;

  @JoinColumn({ name: "suit_id" })
  @ManyToOne("CardSuit", { nullable: false, onDelete: "RESTRICT" })
  suit!: Relation<CardSuit>;
}
