import { Check, Column, Entity, JoinColumn, ManyToOne } from "typeorm";

import { Subject } from "../../../subject/modules/subject/subject.entities";

import type { AstrologyAsteroid } from "../../../astrology/modules/celestial-body/modules/astrology-asteroid/astrology-asteroid.entities";
import type { AstrologyPlanet } from "../../../astrology/modules/celestial-body/modules/astrology-planet/astrology-planet.entities";
import type { AstrologySign } from "../../../astrology/modules/zodiac/modules/astrology-sign/astrology-sign.entities";
import type { Modality } from "../../../astrology/modules/zodiac/modules/modality/modality.entities";
import type { Polarity } from "../../../astrology/modules/zodiac/modules/polarity/polarity.entities";
import type { Chakra } from "../../../body/modules/chakra/chakra.entities";
import type { Element } from "../../../element/modules/elemental/modules/element/element.entities";
import type { Sefirah } from "../../../kabbalah/modules/sefirah/sefirah.entities";
import type { CardDeck } from "../card-deck/card-deck.entities";
import type { CardRank } from "../card-rank/card-rank.entities";
import type { PlayingCardSuit } from "../playing-card-suit/playing-card-suit.entities";
import type { Relation } from "typeorm";

/**
 * The Lenormand card subjects. Each carries a playing card, Sefirah, element,
 * modality, polarity, chakra, and a sign. The card's ruler is a planet or an
 * asteroid, so the check allows at most one; the sign is null only for the
 * Cross.
 */
@Check(
  "lenormand_card_planet_or_asteroid",
  '"planet_id" IS NULL OR "asteroid_id" IS NULL',
)
@Entity({
  comment: "A Lenormand card subject",
  name: "lenormand_cards",
})
export class LenormandCard extends Subject {
  static readonly subjectType = "lenormand-card";

  @JoinColumn({ name: "asteroid_id" })
  @ManyToOne("AstrologyAsteroid", { nullable: true, onDelete: "RESTRICT" })
  asteroid!: null | Relation<AstrologyAsteroid>;

  @JoinColumn({ name: "card_rank_id" })
  @ManyToOne("CardRank", { nullable: false, onDelete: "RESTRICT" })
  cardRank!: Relation<CardRank>;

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

  @JoinColumn({ name: "sefirah_id" })
  @ManyToOne("Sefirah", { nullable: false, onDelete: "RESTRICT" })
  sefirah!: Relation<Sefirah>;

  @JoinColumn({ name: "sign_id" })
  @ManyToOne("AstrologySign", { nullable: true, onDelete: "RESTRICT" })
  sign!: null | Relation<AstrologySign>;
}
