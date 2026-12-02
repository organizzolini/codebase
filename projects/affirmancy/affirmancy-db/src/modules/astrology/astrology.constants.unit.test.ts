import { describe, expect, it } from "vitest";

import { ASTROLOGY_ASPECT_SEEDS } from "./astrology-aspect.constants";
import { ASTROLOGY_ASTEROID_SEEDS } from "./astrology-asteroid.constants";
import { ASTROLOGY_HOUSE_SEEDS } from "./astrology-house.constants";
import { ASTROLOGY_NODE_SEEDS } from "./astrology-node.constants";
import { ASTROLOGY_PLANET_SEEDS } from "./astrology-planet.constants";
import { ASTROLOGY_SIGN_SEEDS } from "./astrology-sign.constants";
import { ASPECT_CLASS_SEEDS } from "./astrology.constants";
import { MODALITY_SEEDS } from "./modality.constants";
import { POLARITY_SEEDS } from "./polarity.constants";
import { WEEKDAY_SEEDS } from "./weekday.constants";

import type { SubjectSeed } from "../subject/subject.types";

/** Each category's seeds and how many rows `subjects.py` and the workbook give it. */
const CATEGORY_SEEDS: readonly (readonly [
  string,
  readonly SubjectSeed[],
  number,
])[] = [
  ["aspects", ASTROLOGY_ASPECT_SEEDS, 18],
  ["asteroids", ASTROLOGY_ASTEROID_SEEDS, 6],
  ["houses", ASTROLOGY_HOUSE_SEEDS, 12],
  ["modalities", MODALITY_SEEDS, 3],
  ["nodes", ASTROLOGY_NODE_SEEDS, 2],
  ["planets", ASTROLOGY_PLANET_SEEDS, 10],
  ["polarities", POLARITY_SEEDS, 2],
  ["signs", ASTROLOGY_SIGN_SEEDS, 13],
  ["weekdays", WEEKDAY_SEEDS, 7],
];

const DEGREES_IN_CIRCLE = 360;

/** Septile and its multiples are given to two decimals. */
const ANGLE_TOLERANCE_DEGREES = 0.01;

describe("astrology seeds", () => {
  it.each(CATEGORY_SEEDS)(
    "holds each %s once, by name, slug and order",
    (_category, seeds, expectedCount) => {
      expect(seeds).toHaveLength(expectedCount);
      expect(new Set(seeds.map(({ name }) => name)).size).toBe(seeds.length);
      expect(new Set(seeds.map(({ slug }) => slug)).size).toBe(seeds.length);
      expect(new Set(seeds.map(({ order }) => order)).size).toBe(seeds.length);
    },
  );

  it("names only planets, modalities and polarities that exist", () => {
    const planetNames = new Set(ASTROLOGY_PLANET_SEEDS.map(({ name }) => name));
    const modalityNames = new Set(MODALITY_SEEDS.map(({ name }) => name));
    const polarityNames = new Set(POLARITY_SEEDS.map(({ name }) => name));

    for (const sign of ASTROLOGY_SIGN_SEEDS) {
      for (const planet of [
        sign.detrimentPlanet,
        sign.domicilePlanet,
        sign.exaltationPlanet,
        sign.fallPlanet,
      ]) {
        expect(planet === null || planetNames.has(planet)).toBe(true);
      }

      expect(sign.modality === null || modalityNames.has(sign.modality)).toBe(
        true,
      );
      expect(sign.polarity === null || polarityNames.has(sign.polarity)).toBe(
        true,
      );
    }

    for (const weekday of WEEKDAY_SEEDS) {
      expect(planetNames.has(weekday.planet)).toBe(true);
    }
  });

  it("gives every aspect a fraction equal to its angle over 360 and a seeded class", () => {
    const classNames = new Set(ASPECT_CLASS_SEEDS.map(({ name }) => name));

    for (const aspect of ASTROLOGY_ASPECT_SEEDS) {
      const fractionDegrees =
        (aspect.fractionNumerator / aspect.fractionDenominator) *
        DEGREES_IN_CIRCLE;

      expect(classNames.has(aspect.aspectClass)).toBe(true);
      expect(
        Math.abs(fractionDegrees - aspect.angle) < ANGLE_TOLERANCE_DEGREES ||
          (aspect.angle === 0 && fractionDegrees === DEGREES_IN_CIRCLE),
      ).toBe(true);
    }
  });

  it("gives Ophiuchus no links and maps Active to Positive", () => {
    const ophiuchus = ASTROLOGY_SIGN_SEEDS.find(
      ({ name }) => name === "Ophiuchus",
    );

    expect(ophiuchus).toMatchObject({
      element: null,
      modality: null,
      polarity: null,
    });
    expect(
      ASTROLOGY_SIGN_SEEDS.find(({ name }) => name === "Aries")?.polarity,
    ).toBe("Positive");
  });
});
