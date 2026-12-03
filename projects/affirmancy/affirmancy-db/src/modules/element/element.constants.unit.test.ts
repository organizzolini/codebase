import { describe, expect, it } from "vitest";

import { slugify } from "../database/database.utilities";
import { KABBALAH_WORLD_SEEDS } from "../kabbalah/modules/kabbalah-world/kabbalah-world.constants";

import { ELEMENT_COMPOSITION_SEEDS, ELEMENT_SEEDS } from "./element.constants";
import {
  DIRECTION_SEEDS,
  ELEMENT_OPERATOR_SEEDS,
  SEASON_SEEDS,
  TIME_OF_DAY_SEEDS,
} from "./modules/elemental/modules/element/element-lookup.constants";
import { COLOR_SEEDS } from "./modules/material/modules/color/color.constants";
import { GEMSTONE_SEEDS } from "./modules/material/modules/gemstone/gemstone.constants";
import { METAL_SEEDS } from "./modules/material/modules/metal/metal.constants";
import { NUMBER_SEEDS } from "./modules/number-subject/number.constants";

import type { SubjectSeed } from "../subject/subject.types";

/** Each subject type's seeds and its expected row count. */
const SUBJECT_TYPE_SEEDS: readonly (readonly [
  string,
  readonly SubjectSeed[],
  number,
])[] = [
  ["colors", COLOR_SEEDS, 14],
  ["elements", ELEMENT_SEEDS, 20],
  ["gemstones", GEMSTONE_SEEDS, 12],
  ["Kabbalah worlds", KABBALAH_WORLD_SEEDS, 4],
  ["metals", METAL_SEEDS, 7],
  ["numbers", NUMBER_SEEDS, 32],
];

const PRIMARY_ELEMENT_COUNT = 4;

/** The names a link may point to. */
function namesOf(seeds: readonly { readonly name: string }[]): Set<string> {
  return new Set(seeds.map(({ name }) => name));
}

describe("element seeds", () => {
  it.each(SUBJECT_TYPE_SEEDS)(
    "holds each %s once, by name, slug and rank",
    (_subjectType, seeds, expectedCount) => {
      expect(seeds).toHaveLength(expectedCount);
      expect(new Set(seeds.map(({ name }) => name)).size).toBe(seeds.length);
      expect(
        new Set(seeds.map(({ name, slug }) => slug ?? slugify(name))).size,
      ).toBe(seeds.length);
      expect(new Set(seeds.map(({ rank }) => rank)).size).toBe(seeds.length);
    },
  );

  it("holds the four seasons, four festivals, four times and four directions", () => {
    expect(SEASON_SEEDS).toHaveLength(8);
    expect(TIME_OF_DAY_SEEDS).toHaveLength(4);
    expect(DIRECTION_SEEDS).toHaveLength(4);
    expect(ELEMENT_OPERATOR_SEEDS).toHaveLength(4);
  });

  it("links every element to a lookup row or world that exists", () => {
    const worlds = namesOf(KABBALAH_WORLD_SEEDS);
    const operators = namesOf(ELEMENT_OPERATOR_SEEDS);
    const seasons = namesOf(SEASON_SEEDS);
    const times = namesOf(TIME_OF_DAY_SEEDS);
    const directions = namesOf(DIRECTION_SEEDS);

    for (const element of ELEMENT_SEEDS) {
      expect(element.world === null || worlds.has(element.world)).toBe(true);
      expect(element.operator === null || operators.has(element.operator)).toBe(
        true,
      );
      expect(element.season === null || seasons.has(element.season)).toBe(true);
      expect(element.timeOfDay === null || times.has(element.timeOfDay)).toBe(
        true,
      );
      expect(
        element.direction === null || directions.has(element.direction),
      ).toBe(true);
    }
  });

  it("composes each compound element from two primaries, ordered after the four primaries", () => {
    const primaries = ELEMENT_SEEDS.slice(0, PRIMARY_ELEMENT_COUNT).map(
      ({ name }) => name,
    );
    const compounds = ELEMENT_SEEDS.slice(PRIMARY_ELEMENT_COUNT);
    const operators = namesOf(ELEMENT_OPERATOR_SEEDS);

    expect(compounds.map(({ rank }) => rank)).toStrictEqual(
      Array.from({ length: 16 }, (_unused, index) => index + 5),
    );
    expect(
      ELEMENT_COMPOSITION_SEEDS.map(({ element }) => element),
    ).toStrictEqual(compounds.map(({ name }) => name));

    for (const composition of ELEMENT_COMPOSITION_SEEDS) {
      expect(primaries).toContain(composition.firstElement);
      expect(primaries).toContain(composition.secondElement);
      expect(operators.has(composition.operator)).toBe(true);
    }
  });

  it("gives every gemstone a seeded color and its rank as the birth month", () => {
    const colors = namesOf(COLOR_SEEDS);

    for (const gemstone of GEMSTONE_SEEDS) {
      expect(colors.has(gemstone.color)).toBe(true);
      expect(gemstone.month).toBe(gemstone.rank);
    }
  });
});
