import { describe, expect, it } from "vitest";

import { slugify } from "../../../database/database.utilities";
import { ELEMENT_SEEDS } from "../../../element/element.constants";
import { COLOR_SEEDS } from "../../../element/modules/material/modules/color/color.constants";
import { SOLFEGGIO_SEEDS } from "../../../music/modules/solfeggio/solfeggio.constants";

import { CHAKRA_SEEDS } from "./chakra.constants";

/** The names a link may point to. */
function namesOf(seeds: readonly { readonly name: string }[]): Set<string> {
  return new Set(seeds.map(({ name }) => name));
}

describe("chakra seeds", () => {
  it("holds each chakra once, by name, slug and rank", () => {
    expect(CHAKRA_SEEDS).toHaveLength(7);
    expect(namesOf(CHAKRA_SEEDS).size).toBe(CHAKRA_SEEDS.length);
    expect(
      new Set(CHAKRA_SEEDS.map(({ name, slug }) => slug ?? slugify(name))).size,
    ).toBe(CHAKRA_SEEDS.length);
    expect(CHAKRA_SEEDS.map(({ rank }) => rank)).toStrictEqual(
      Array.from(
        { length: CHAKRA_SEEDS.length },
        (_unused, index) => index + 1,
      ),
    );
  });

  it("links every chakra to a color, element and tone that exists", () => {
    const colors = namesOf(COLOR_SEEDS);
    const elements = namesOf(ELEMENT_SEEDS);
    const solfeggios = namesOf(SOLFEGGIO_SEEDS);

    for (const chakra of CHAKRA_SEEDS) {
      expect(colors.has(chakra.color)).toBe(true);
      expect(elements.has(chakra.element)).toBe(true);
      expect(solfeggios.has(chakra.solfeggio)).toBe(true);
    }
  });
});
