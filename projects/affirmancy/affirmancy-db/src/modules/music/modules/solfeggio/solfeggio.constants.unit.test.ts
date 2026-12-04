import { describe, expect, it } from "vitest";

import { slugify } from "../../../database/database.utilities";

import { SOLFEGGIO_SEEDS } from "./solfeggio.constants";

/** The names a link may point to. */
function namesOf(seeds: readonly { readonly name: string }[]): Set<string> {
  return new Set(seeds.map(({ name }) => name));
}

describe("solfeggio seeds", () => {
  it("holds each Solfeggio tone once, by name, slug and rank", () => {
    expect(SOLFEGGIO_SEEDS).toHaveLength(7);
    expect(namesOf(SOLFEGGIO_SEEDS).size).toBe(SOLFEGGIO_SEEDS.length);
    expect(
      new Set(SOLFEGGIO_SEEDS.map(({ name, slug }) => slug ?? slugify(name)))
        .size,
    ).toBe(SOLFEGGIO_SEEDS.length);
    expect(SOLFEGGIO_SEEDS.map(({ rank }) => rank)).toStrictEqual(
      Array.from(
        { length: SOLFEGGIO_SEEDS.length },
        (_unused, index) => index + 1,
      ),
    );
  });

  it("gives each Solfeggio tone a positive ratio", () => {
    for (const tone of SOLFEGGIO_SEEDS) {
      expect(tone.ratioNumerator).toBeGreaterThan(0);
      expect(tone.ratioDenominator).toBeGreaterThan(0);
    }
  });
});
