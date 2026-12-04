import { describe, expect, it } from "vitest";

import { slugify } from "../database/database.utilities";

import { RUNE_SEEDS } from "./modules/rune/rune.constants";
import { RUNE_AETT_SEEDS } from "./rune.constants";

/** The names a link may point to. */
function namesOf(seeds: readonly { readonly name: string }[]): Set<string> {
  return new Set(seeds.map(({ name }) => name));
}

describe("rune seeds", () => {
  it("holds each rune once, by name, slug and rank", () => {
    expect(RUNE_SEEDS).toHaveLength(24);
    expect(namesOf(RUNE_SEEDS).size).toBe(RUNE_SEEDS.length);
    expect(
      new Set(RUNE_SEEDS.map(({ name, slug }) => slug ?? slugify(name))).size,
    ).toBe(RUNE_SEEDS.length);
    expect(RUNE_SEEDS.map(({ rank }) => rank)).toStrictEqual(
      Array.from({ length: RUNE_SEEDS.length }, (_unused, index) => index + 1),
    );
  });

  it("puts eight runes in each of the three aettir", () => {
    const aetts = namesOf(RUNE_AETT_SEEDS);

    expect(aetts.size).toBe(3);

    for (const aett of aetts) {
      expect(RUNE_SEEDS.filter((rune) => rune.aett === aett)).toHaveLength(8);
    }
  });
});
