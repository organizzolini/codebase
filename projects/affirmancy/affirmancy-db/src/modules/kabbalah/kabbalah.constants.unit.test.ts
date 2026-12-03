import { describe, expect, it } from "vitest";

import { ASTROLOGY_PLANET_SEEDS } from "../astrology/modules/celestial-body/modules/astrology-planet/astrology-planet.constants";
import { ASTROLOGY_SIGN_SEEDS } from "../astrology/modules/zodiac/modules/astrology-sign/astrology-sign.constants";
import { slugify } from "../database/database.utilities";
import { ELEMENT_SEEDS } from "../element/element.constants";
import { KABBALAH_WORLD_SEEDS } from "../element/modules/kabbalah-world/kabbalah-world.constants";
import { COLOR_SEEDS } from "../element/modules/material/modules/color/color.constants";

import {
  HEBREW_LETTER_CLASS_SEEDS,
  RUNE_AETT_SEEDS,
} from "./kabbalah.constants";
import { CHAKRA_SEEDS } from "./modules/chakra/chakra.constants";
import { HEBREW_LETTER_SEEDS } from "./modules/hebrew-letter/hebrew-letter.constants";
import { RUNE_SEEDS } from "./modules/rune/rune.constants";
import { SEFIRAH_SEEDS } from "./modules/sefirah/sefirah.constants";
import { SOLFEGGIO_SEEDS } from "./modules/solfeggio/solfeggio.constants";

import type { SubjectSeed } from "../subject/subject.types";

/** Each subject type's seeds and its expected row count. */
const SUBJECT_TYPE_SEEDS: readonly (readonly [
  string,
  readonly SubjectSeed[],
  number,
])[] = [
  ["chakras", CHAKRA_SEEDS, 7],
  ["Hebrew letters", HEBREW_LETTER_SEEDS, 22],
  ["runes", RUNE_SEEDS, 24],
  ["Sefirot", SEFIRAH_SEEDS, 10],
  ["Solfeggio tones", SOLFEGGIO_SEEDS, 7],
];

/** The names a link may point to. */
function namesOf(seeds: readonly { readonly name: string }[]): Set<string> {
  return new Set(seeds.map(({ name }) => name));
}

describe("kabbalah seeds", () => {
  it.each(SUBJECT_TYPE_SEEDS)(
    "holds each %s once, by name, slug and rank",
    (_subjectType, seeds, expectedCount) => {
      expect(seeds).toHaveLength(expectedCount);
      expect(namesOf(seeds).size).toBe(seeds.length);
      expect(
        new Set(seeds.map(({ name, slug }) => slug ?? slugify(name))).size,
      ).toBe(seeds.length);
      expect(seeds.map(({ rank }) => rank)).toStrictEqual(
        Array.from({ length: seeds.length }, (_unused, index) => index + 1),
      );
    },
  );

  it("links every chakra and Sefirah to a color, element, tone, world and chakra that exists", () => {
    const colors = namesOf(COLOR_SEEDS);
    const elements = namesOf(ELEMENT_SEEDS);
    const solfeggios = namesOf(SOLFEGGIO_SEEDS);
    const worlds = namesOf(KABBALAH_WORLD_SEEDS);
    const chakras = namesOf(CHAKRA_SEEDS);

    for (const chakra of CHAKRA_SEEDS) {
      expect(colors.has(chakra.color)).toBe(true);
      expect(elements.has(chakra.element)).toBe(true);
      expect(solfeggios.has(chakra.solfeggio)).toBe(true);
    }

    for (const sefirah of SEFIRAH_SEEDS) {
      expect(colors.has(sefirah.color)).toBe(true);
      expect(worlds.has(sefirah.world)).toBe(true);
      expect(chakras.has(sefirah.chakra)).toBe(true);
    }
  });

  it("gives each Solfeggio tone a positive ratio", () => {
    for (const tone of SOLFEGGIO_SEEDS) {
      expect(tone.ratioNumerator).toBeGreaterThan(0);
      expect(tone.ratioDenominator).toBeGreaterThan(0);
    }
  });

  it("numbers the letters' paths 11 to 32 in alphabet order, each joining two different Sefirot", () => {
    const sefirot = namesOf(SEFIRAH_SEEDS);
    const pairs = new Set(
      HEBREW_LETTER_SEEDS.map(({ firstSefirah, secondSefirah }) =>
        [firstSefirah, secondSefirah].toSorted().join("|"),
      ),
    );

    expect(
      HEBREW_LETTER_SEEDS.map(({ pathNumber }) => pathNumber),
    ).toStrictEqual(Array.from({ length: 22 }, (_unused, index) => index + 11));
    expect(pairs.size).toBe(22);

    for (const letter of HEBREW_LETTER_SEEDS) {
      expect(sefirot.has(letter.firstSefirah)).toBe(true);
      expect(sefirot.has(letter.secondSefirah)).toBe(true);
      expect(letter.firstSefirah).not.toBe(letter.secondSefirah);
    }
  });

  it("gives each letter exactly the link its class governs", () => {
    const classes = namesOf(HEBREW_LETTER_CLASS_SEEDS);
    const elements = namesOf(ELEMENT_SEEDS);
    const planets = namesOf(ASTROLOGY_PLANET_SEEDS);
    const signs = namesOf(ASTROLOGY_SIGN_SEEDS);

    expect(HEBREW_LETTER_CLASS_SEEDS).toHaveLength(3);

    for (const letter of HEBREW_LETTER_SEEDS) {
      const governed = [
        ["element", letter.element, elements],
        ["planet", letter.planet, planets],
        ["sign", letter.sign, signs],
      ] as const;
      const links = governed.filter(([, name]) => name !== null);

      expect(classes.has(letter.letterClass)).toBe(true);
      expect(links).toHaveLength(1);
      expect(links[0]?.[0]).toBe(
        HEBREW_LETTER_CLASS_SEEDS.find(
          ({ name }) => name === letter.letterClass,
        )?.columns?.governs,
      );
      expect(links[0]?.[2].has(links[0][1] ?? "")).toBe(true);
    }
  });

  it("puts eight runes in each of the three aettir", () => {
    const aetts = namesOf(RUNE_AETT_SEEDS);

    expect(aetts.size).toBe(3);

    for (const aett of aetts) {
      expect(RUNE_SEEDS.filter((rune) => rune.aett === aett)).toHaveLength(8);
    }
  });
});
