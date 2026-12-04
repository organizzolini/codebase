import { describe, expect, it } from "vitest";

import { ASTROLOGY_ASTEROID_SEEDS } from "../astrology/modules/celestial-body/modules/astrology-asteroid/astrology-asteroid.constants";
import { ASTROLOGY_PLANET_SEEDS } from "../astrology/modules/celestial-body/modules/astrology-planet/astrology-planet.constants";
import { ASTROLOGY_DECAN_SEEDS } from "../astrology/modules/zodiac/modules/astrology-decan/astrology-decan.constants";
import { ASTROLOGY_SIGN_DECAN_SEEDS } from "../astrology/modules/zodiac/modules/astrology-sign-decan/astrology-sign-decan.constants";
import { ASTROLOGY_SIGN_SEEDS } from "../astrology/modules/zodiac/modules/astrology-sign/astrology-sign.constants";
import { MODALITY_SEEDS } from "../astrology/modules/zodiac/modules/modality/modality.constants";
import { POLARITY_SEEDS } from "../astrology/modules/zodiac/modules/polarity/polarity.constants";
import { CHAKRA_SEEDS } from "../body/modules/chakra/chakra.constants";
import { slugify } from "../database/database.utilities";
import { ELEMENT_SEEDS } from "../element/element.constants";
import { HEBREW_LETTER_SEEDS } from "../kabbalah/modules/hebrew-letter/hebrew-letter.constants";
import { SEFIRAH_SEEDS } from "../kabbalah/modules/sefirah/sefirah.constants";

import {
  CARD_DECK_SEEDS,
  CARD_RANK_SEEDS,
  CARD_SUIT_SEEDS,
  PLAYING_CARD_SUIT_SEEDS,
} from "./card.constants";
import { LENORMAND_CARD_SEEDS } from "./modules/lenormand-card/lenormand-card.constants";
import { TAROT_CARD_SEEDS } from "./modules/tarot-card/tarot-card.constants";

import type { SubjectSeed } from "../subject/subject.types";

/** Whether every name is in `known`. */
function allIn(names: readonly string[], known: ReadonlySet<string>): boolean {
  return names.every((name) => known.has(name));
}

/** The names a link may point to. */
function namesOf(seeds: readonly { readonly name: string }[]): Set<string> {
  return new Set(seeds.map(({ name }) => name));
}

describe("card seeds", () => {
  it.each([
    ["decks", CARD_DECK_SEEDS, 2],
    ["suits", CARD_SUIT_SEEDS, 5],
    ["playing-card suits", PLAYING_CARD_SUIT_SEEDS, 4],
    ["ranks", CARD_RANK_SEEDS, 15],
    ["decans", ASTROLOGY_DECAN_SEEDS, 3],
    ["sign decans", ASTROLOGY_SIGN_DECAN_SEEDS, 36],
  ] as const)("holds each of the %s once, by name", (_kind, seeds, count) => {
    expect(seeds).toHaveLength(count);
    expect(namesOf(seeds).size).toBe(count);
  });

  it.each([
    ["tarot cards", TAROT_CARD_SEEDS, 78, 0],
    ["Lenormand cards", LENORMAND_CARD_SEEDS, 38, 1],
  ] as const)(
    "holds each of the %s once, by name and slug, in order",
    (_kind, seeds: readonly SubjectSeed[], count, firstOrder) => {
      expect(seeds).toHaveLength(count);
      expect(namesOf(seeds).size).toBe(count);
      expect(
        new Set(seeds.map(({ name, slug }) => slug ?? slugify(name))).size,
      ).toBe(count);
      expect(seeds.map(({ rank }) => rank)).toStrictEqual(
        Array.from({ length: count }, (_unused, index) => index + firstOrder),
      );
    },
  );

  it("links every card, suit, rank and sign decan to rows that exist", () => {
    const chakras = namesOf(CHAKRA_SEEDS);
    const elements = namesOf(ELEMENT_SEEDS);
    const modalities = namesOf(MODALITY_SEEDS);
    const polarities = namesOf(POLARITY_SEEDS);
    const planets = namesOf(ASTROLOGY_PLANET_SEEDS);
    const signs = namesOf(ASTROLOGY_SIGN_SEEDS);
    const asteroids = namesOf(ASTROLOGY_ASTEROID_SEEDS);
    const sefirot = namesOf(SEFIRAH_SEEDS);
    const letters = namesOf(HEBREW_LETTER_SEEDS);
    const suits = namesOf(CARD_SUIT_SEEDS);
    const ranks = namesOf(CARD_RANK_SEEDS);
    const decans = namesOf(ASTROLOGY_DECAN_SEEDS);
    const astrologySignDecans = namesOf(ASTROLOGY_SIGN_DECAN_SEEDS);
    const playingCardSuits = namesOf(PLAYING_CARD_SUIT_SEEDS);

    for (const card of [...TAROT_CARD_SEEDS, ...LENORMAND_CARD_SEEDS]) {
      expect(
        allIn([card.chakra], chakras) &&
          allIn([card.element], elements) &&
          allIn([card.modality], modalities) &&
          allIn([card.polarity], polarities),
      ).toBe(true);
      expect(card.sign === null || signs.has(card.sign)).toBe(true);
      expect(card.planet === null || planets.has(card.planet)).toBe(true);
    }

    for (const card of TAROT_CARD_SEEDS) {
      expect(suits.has(card.suit)).toBe(true);
      expect(card.cardRank === null || ranks.has(card.cardRank)).toBe(true);
      expect(
        card.astrologySignDecan === null ||
          astrologySignDecans.has(card.astrologySignDecan),
      ).toBe(true);
      expect(card.hebrewLetter === null || letters.has(card.hebrewLetter)).toBe(
        true,
      );
    }

    for (const card of LENORMAND_CARD_SEEDS) {
      expect(playingCardSuits.has(card.playingCardSuit)).toBe(true);
      expect(ranks.has(card.cardRank)).toBe(true);
      expect(sefirot.has(card.sefirah)).toBe(true);
      expect(card.asteroid === null || asteroids.has(card.asteroid)).toBe(true);
    }

    for (const rank of CARD_RANK_SEEDS) {
      expect(sefirot.has(rank.sefirah)).toBe(true);
    }

    for (const astrologySignDecan of ASTROLOGY_SIGN_DECAN_SEEDS) {
      expect(decans.has(astrologySignDecan.astrologyDecan)).toBe(true);
      expect(signs.has(astrologySignDecan.sign)).toBe(true);
      expect(planets.has(astrologySignDecan.planet)).toBe(true);
    }

    for (const suit of CARD_SUIT_SEEDS) {
      expect(suit.element === null || elements.has(suit.element)).toBe(true);
    }

    for (const suit of PLAYING_CARD_SUIT_SEEDS) {
      expect(suits.has(suit.tarotSuit)).toBe(true);
    }
  });

  it("gives each tarot card exactly one of a letter, a sign decan, or its own sign and planet", () => {
    const majors = TAROT_CARD_SEEDS.filter(
      ({ suit }) => suit === "Major Arcana",
    );
    const pips = TAROT_CARD_SEEDS.filter(
      ({ astrologySignDecan }) => astrologySignDecan !== null,
    );
    const aceAndCourts = TAROT_CARD_SEEDS.filter(
      ({ astrologySignDecan, cardRank }) =>
        cardRank !== null && astrologySignDecan === null,
    );

    expect([majors.length, pips.length, aceAndCourts.length]).toStrictEqual([
      22, 36, 20,
    ]);

    for (const card of majors) {
      expect([
        card.cardRank,
        card.astrologySignDecan,
        card.sign,
        card.planet,
      ]).toStrictEqual([null, null, null, null]);
      expect(card.hebrewLetter).not.toBeNull();
    }

    for (const card of pips) {
      expect([card.hebrewLetter, card.sign, card.planet]).toStrictEqual([
        null,
        null,
        null,
      ]);
    }

    for (const card of aceAndCourts) {
      expect(card.hebrewLetter).toBeNull();
      expect(card.sign).not.toBeNull();
      expect(card.planet).not.toBeNull();
    }

    expect(
      new Set(pips.map(({ astrologySignDecan }) => astrologySignDecan)).size,
    ).toBe(36);
    expect(new Set(majors.map(({ hebrewLetter }) => hebrewLetter)).size).toBe(
      22,
    );
  });

  it("gives each Lenormand card a planet or an asteroid, never both, and a sign unless it is the Cross", () => {
    for (const card of LENORMAND_CARD_SEEDS) {
      expect(
        [card.planet, card.asteroid].filter((ruler) => ruler !== null),
      ).toHaveLength(1);
      expect(card.sign === null).toBe(card.name === "Cross");
    }
  });

  it("gives each of the twelve signs the three decans, in order, with ranks 1 to 36", () => {
    const decansBySign = new Map<string, string[]>();

    for (const { astrologyDecan, sign } of ASTROLOGY_SIGN_DECAN_SEEDS) {
      decansBySign.set(sign, [
        ...(decansBySign.get(sign) ?? []),
        astrologyDecan,
      ]);
    }

    expect(decansBySign.size).toBe(12);

    for (const astrologySignDecans of decansBySign.values()) {
      expect(astrologySignDecans).toStrictEqual([
        "First Decan",
        "Second Decan",
        "Third Decan",
      ]);
    }

    expect(ASTROLOGY_SIGN_DECAN_SEEDS.map(({ rank }) => rank)).toStrictEqual(
      Array.from({ length: 36 }, (_unused, index) => index + 1),
    );
  });

  it("names the three decans First, Second and Third, ranked 1 to 3", () => {
    expect(
      ASTROLOGY_DECAN_SEEDS.map(({ name, rank }) => [name, rank]),
    ).toStrictEqual([
      ["First Decan", 1],
      ["Second Decan", 2],
      ["Third Decan", 3],
    ]);
  });

  it("maps the playing-card suits to the four tarot suits, each once", () => {
    expect(
      PLAYING_CARD_SUIT_SEEDS.map(({ name, tarotSuit }) => [name, tarotSuit]),
    ).toStrictEqual([
      ["Hearts", "Wands"],
      ["Clubs", "Cups"],
      ["Diamonds", "Swords"],
      ["Spades", "Pentacles"],
    ]);
  });
});
