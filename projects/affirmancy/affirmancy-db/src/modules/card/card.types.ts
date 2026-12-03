// 🏷️ Types

import type { AstrologyAsteroid } from "../astrology/modules/astrology-asteroid/astrology-asteroid.entity";
import type { AstrologyPlanet } from "../astrology/modules/astrology-planet/astrology-planet.entity";
import type { AstrologySign } from "../astrology/modules/astrology-sign/astrology-sign.entity";
import type { Modality } from "../astrology/modules/modality/modality.entity";
import type { Polarity } from "../astrology/modules/polarity/polarity.entity";
import type { Element } from "../element/modules/element/element.entity";
import type { Chakra } from "../kabbalah/modules/chakra/chakra.entity";
import type { HebrewLetter } from "../kabbalah/modules/hebrew-letter/hebrew-letter.entity";
import type { Sefirah } from "../kabbalah/modules/sefirah/sefirah.entity";
import type { LookupSeed, SubjectSeed } from "../subject/subject.types";
import type { CardDeck } from "./modules/card-deck/card-deck.entity";
import type { CardRank } from "./modules/card-rank/card-rank.entity";
import type { CardSuit } from "./modules/card-suit/card-suit.entity";
import type { Decan } from "./modules/decan/decan.entity";
import type { PlayingCardSuit } from "./modules/playing-card-suit/playing-card-suit.entity";

/** A deck, as seeded. */
export interface CardDeckSeed extends LookupSeed {
  readonly latinName: string;
}

/** Earlier modules' rows the card tables link to, by name. */
export interface CardLinks {
  readonly asteroids: ReadonlyMap<string, AstrologyAsteroid>;
  readonly chakras: ReadonlyMap<string, Chakra>;
  readonly elements: ReadonlyMap<string, Element>;
  readonly hebrewLetters: ReadonlyMap<string, HebrewLetter>;
  readonly modalities: ReadonlyMap<string, Modality>;
  readonly planets: ReadonlyMap<string, AstrologyPlanet>;
  readonly polarities: ReadonlyMap<string, Polarity>;
  readonly sefirot: ReadonlyMap<string, Sefirah>;
  readonly signs: ReadonlyMap<string, AstrologySign>;
}

/** The card lookups, by name, that the two card tables link to. */
export interface CardLookups {
  readonly decans: ReadonlyMap<string, Decan>;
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

/** A decan, as seeded: a third of a sign. */
export interface DecanSeed extends LookupSeed {
  readonly planet: string;
  /** Which third of the sign this is, 1 to 3. */
  readonly position: number;
  readonly sign: string;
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
  /** Null for a major arcana. */
  readonly cardRank: null | string;
  readonly chakra: string;
  readonly decan: null | string;
  readonly element: string;
  readonly hebrewLetter: null | string;
  readonly latinName: string;
  readonly modality: string;
  readonly planet: null | string;
  readonly polarity: string;
  readonly sign: null | string;
  readonly suit: string;
}
