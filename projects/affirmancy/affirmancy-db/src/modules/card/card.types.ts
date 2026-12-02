// 🏷️ Types

import type { AstrologyAsteroid } from "../astrology/astrology-asteroid.entity";
import type { AstrologyPlanet } from "../astrology/astrology-planet.entity";
import type { AstrologySign } from "../astrology/astrology-sign.entity";
import type { Modality } from "../astrology/modality.entity";
import type { Polarity } from "../astrology/polarity.entity";
import type { Element } from "../element/element.entity";
import type { Chakra } from "../kabbalah/chakra.entity";
import type { HebrewLetter } from "../kabbalah/hebrew-letter.entity";
import type { Sefirah } from "../kabbalah/sefirah.entity";
import type { LookupSeed, SubjectSeed } from "../subject/subject.types";
import type { CardDeck } from "./card-deck.entity";
import type { CardRank } from "./card-rank.entity";
import type { CardSuit } from "./card-suit.entity";
import type { Decan } from "./decan.entity";
import type { PlayingCardSuit } from "./playing-card-suit.entity";

/** A deck, as seeded. */
export interface CardDeckSeed extends LookupSeed {
  readonly latinName: string;
}

/** The rows of earlier modules that the card tables link to, by subject name. */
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

/** A rank, as seeded; the Sefirah is the name of the row it points to. */
export interface CardRankSeed extends LookupSeed {
  readonly latinName: string;
  /** The Roman numeral of the rank (the Jack, Page and Knight are all XI). */
  readonly numeral: string;
  readonly sefirah: string;
}

/** A tarot suit, or the major arcana, as seeded; the major arcana has no element. */
export interface CardSuitSeed extends LookupSeed {
  readonly element: null | string;
  readonly latinName: string;
}

/** A decan, as seeded: a third of a sign, ruled by a planet. */
export interface DecanSeed extends LookupSeed {
  readonly planet: string;
  /** Which third of the sign this is, 1 to 3. */
  readonly position: number;
  readonly sign: string;
}

/**
 * A Lenormand card, as seeded; each link is the name of the row it points to.
 * `planet` and `asteroid` are never both set, and `sign` is null only for the
 * Cross.
 */
export interface LenormandCardSeed extends SubjectSeed {
  readonly asteroid: null | string;
  readonly chakra: string;
  readonly element: string;
  readonly latinName: string;
  readonly modality: string;
  readonly planet: null | string;
  /** The suit of the playing card the Lenormand card carries. */
  readonly playingCardSuit: string;
  readonly polarity: string;
  /** The rank of the playing card the Lenormand card carries. */
  readonly rank: string;
  readonly sefirah: string;
  readonly sign: null | string;
}

/** A playing-card suit, as seeded; `tarotSuit` is the name of the tarot suit it maps to. */
export interface PlayingCardSuitSeed extends LookupSeed {
  readonly latinName: string;
  readonly tarotSuit: string;
}

/**
 * A tarot card, as seeded; each link is the name of the row it points to. A
 * major arcana links to a Hebrew letter, a pip card (two to ten) to a decan,
 * and an ace or court card carries its own sign and planet.
 */
export interface TarotCardSeed extends SubjectSeed {
  readonly chakra: string;
  readonly decan: null | string;
  readonly element: string;
  readonly hebrewLetter: null | string;
  readonly latinName: string;
  readonly modality: string;
  readonly planet: null | string;
  readonly polarity: string;
  /** Null for a major arcana. */
  readonly rank: null | string;
  readonly sign: null | string;
  readonly suit: string;
}
