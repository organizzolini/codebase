// 🏷️ Types

import type { AstrologyAsteroid } from "../astrology/modules/celestial-body/modules/astrology-asteroid/astrology-asteroid.entities";
import type { AstrologyPlanet } from "../astrology/modules/celestial-body/modules/astrology-planet/astrology-planet.entities";
import type { AstrologySignDecan } from "../astrology/modules/zodiac/modules/astrology-sign-decan/astrology-sign-decan.entities";
import type { AstrologySign } from "../astrology/modules/zodiac/modules/astrology-sign/astrology-sign.entities";
import type { Modality } from "../astrology/modules/zodiac/modules/modality/modality.entities";
import type { Polarity } from "../astrology/modules/zodiac/modules/polarity/polarity.entities";
import type { Chakra } from "../body/modules/chakra/chakra.entities";
import type { Element } from "../element/modules/elemental/modules/element/element.entities";
import type { HebrewLetter } from "../kabbalah/modules/hebrew-letter/hebrew-letter.entities";
import type { Sefirah } from "../kabbalah/modules/sefirah/sefirah.entities";
import type { LookupSeed, SubjectSeed } from "../subject/subject.types";
import type { CardDeck } from "./modules/card-deck/card-deck.entities";
import type { CardRank } from "./modules/card-rank/card-rank.entities";
import type { CardSuit } from "./modules/card-suit/card-suit.entities";
import type { PlayingCardSuit } from "./modules/playing-card-suit/playing-card-suit.entities";

/** A deck, as seeded. */
export interface CardDeckSeed extends LookupSeed {
  readonly latinName: string;
}

/** Earlier modules' rows the card tables link to, by name. */
export interface CardLinks {
  readonly asteroids: ReadonlyMap<string, AstrologyAsteroid>;
  readonly astrologySignDecans: ReadonlyMap<string, AstrologySignDecan>;
  readonly chakras: ReadonlyMap<string, Chakra>;
  readonly elements: ReadonlyMap<string, Element>;
  readonly hebrewLetters: ReadonlyMap<string, HebrewLetter>;
  readonly modalities: ReadonlyMap<string, Modality>;
  readonly planets: ReadonlyMap<string, AstrologyPlanet>;
  readonly polarities: ReadonlyMap<string, Polarity>;
  readonly sefirot: ReadonlyMap<string, Sefirah>;
  readonly signs: ReadonlyMap<string, AstrologySign>;
}

/** The lookups, by name, that the cards link to. */
export interface CardLookups {
  readonly decks: ReadonlyMap<string, CardDeck>;
  readonly playingCardSuits: ReadonlyMap<string, PlayingCardSuit>;
  readonly ranks: ReadonlyMap<string, CardRank>;
  readonly suits: ReadonlyMap<string, CardSuit>;
}

/** A rank, as seeded; `sefirah` names its row. */
export interface CardRankSeed extends LookupSeed {
  readonly latinName: string;
  /** The Roman numeral of the rank (the Jack, Page and Knight are all XI). */
  readonly numeral: string;
  readonly sefirah: string;
}

/** A tarot suit or the major arcana, as seeded. */
export interface CardSuitSeed extends LookupSeed {
  readonly element: null | string;
  readonly latinName: string;
}

/** A Lenormand card, as seeded; links are row names. */
export interface LenormandCardSeed extends SubjectSeed {
  readonly asteroid: null | string;
  /** The rank of the playing card the Lenormand card carries. */
  readonly cardRank: string;
  readonly chakra: string;
  readonly element: string;
  readonly latinName: string;
  readonly modality: string;
  readonly planet: null | string;
  /** The suit of the playing card the Lenormand card carries. */
  readonly playingCardSuit: string;
  readonly polarity: string;
  readonly sefirah: string;
  readonly sign: null | string;
}

/** A playing-card suit, as seeded; `tarotSuit` names its tarot suit. */
export interface PlayingCardSuitSeed extends LookupSeed {
  readonly latinName: string;
  readonly tarotSuit: string;
}

/** A tarot card, as seeded; links are row names. */
export interface TarotCardSeed extends SubjectSeed {
  /** The name of the sign decan of a pip card, else null. */
  readonly astrologySignDecan: null | string;
  /** Null for a major arcana. */
  readonly cardRank: null | string;
  readonly chakra: string;
  readonly element: string;
  readonly hebrewLetter: null | string;
  readonly latinName: string;
  readonly modality: string;
  readonly planet: null | string;
  readonly polarity: string;
  readonly sign: null | string;
  readonly suit: string;
}
