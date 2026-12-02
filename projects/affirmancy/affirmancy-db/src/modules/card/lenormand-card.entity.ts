import { Check, Column, Entity, JoinColumn, ManyToOne } from "typeorm";

import { SubjectDetail } from "../subject/subject-detail.entity";

import type { AstrologyAsteroid } from "../astrology/astrology-asteroid.entity";
import type { AstrologyPlanet } from "../astrology/astrology-planet.entity";
import type { AstrologySign } from "../astrology/astrology-sign.entity";
import type { Modality } from "../astrology/modality.entity";
import type { Polarity } from "../astrology/polarity.entity";
import type { Element } from "../element/element.entity";
import type { Chakra } from "../kabbalah/chakra.entity";
import type { Sefirah } from "../kabbalah/sefirah.entity";
import type { CardDeck } from "./card-deck.entity";
import type { CardRank } from "./card-rank.entity";
import type { PlayingCardSuit } from "./playing-card-suit.entity";
import type { Relation } from "typeorm";

/**
 * The Lenormand card subjects. Each card carries a playing card (a suit and a
 * rank), its own Sefirah, element, modality, polarity and chakra, and a sign
 * and a planet or an asteroid. The planet and the asteroid are two nullable
 * links and the check allows at most one, because the card's ruler is a planet
 * (Mercury) or an asteroid (Lilith, Chiron). The sign is null only for the
 * Cross.
 */
@Check(
  "lenormand_card_planet_or_asteroid",
  '"planet_id" IS NULL OR "asteroid_id" IS NULL',
)
@Entity({
  comment: "The typed row of a Lenormand card subject",
  name: "lenormand_cards",
})
export class LenormandCard extends SubjectDetail {
  @JoinColumn({ name: "asteroid_id" })
  @ManyToOne("AstrologyAsteroid", { nullable: true, onDelete: "RESTRICT" })
  asteroid!: null | Relation<AstrologyAsteroid>;

  @JoinColumn({ name: "chakra_id" })
  @ManyToOne("Chakra", { nullable: false, onDelete: "RESTRICT" })
  chakra!: Relation<Chakra>;

  @JoinColumn({ name: "deck_id" })
  @ManyToOne("CardDeck", { nullable: false, onDelete: "RESTRICT" })
  deck!: Relation<CardDeck>;

  @JoinColumn({ name: "element_id" })
  @ManyToOne("Element", { nullable: false, onDelete: "RESTRICT" })
  element!: Relation<Element>;

  @Column("varchar", {
    comment: "The Latin name of the card (e.g. 'Eques')",
    length: 64,
  })
  latinName!: string;

  @JoinColumn({ name: "modality_id" })
  @ManyToOne("Modality", { nullable: false, onDelete: "RESTRICT" })
  modality!: Relation<Modality>;

  @JoinColumn({ name: "planet_id" })
  @ManyToOne("AstrologyPlanet", { nullable: true, onDelete: "RESTRICT" })
  planet!: null | Relation<AstrologyPlanet>;

  @JoinColumn({ name: "playing_card_suit_id" })
  @ManyToOne("PlayingCardSuit", { nullable: false, onDelete: "RESTRICT" })
  playingCardSuit!: Relation<PlayingCardSuit>;

  @JoinColumn({ name: "polarity_id" })
  @ManyToOne("Polarity", { nullable: false, onDelete: "RESTRICT" })
  polarity!: Relation<Polarity>;

  @JoinColumn({ name: "rank_id" })
  @ManyToOne("CardRank", { nullable: false, onDelete: "RESTRICT" })
  rank!: Relation<CardRank>;

  @JoinColumn({ name: "sefirah_id" })
  @ManyToOne("Sefirah", { nullable: false, onDelete: "RESTRICT" })
  sefirah!: Relation<Sefirah>;

  @JoinColumn({ name: "sign_id" })
  @ManyToOne("AstrologySign", { nullable: true, onDelete: "RESTRICT" })
  sign!: null | Relation<AstrologySign>;
}
