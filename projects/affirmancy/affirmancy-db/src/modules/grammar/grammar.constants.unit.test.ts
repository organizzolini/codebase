import { describe, expect, it } from "vitest";

import { GRAMMATICAL_AXES } from "./grammar.constants";
import { GRAMMATICAL_COMBINATION_SEEDS } from "./modules/grammatical-combination/grammatical-combination.constants";

const EXPECTED_VALUE_COUNTS = {
  aspect: 14,
  deixis: 9,
  form: 5,
  mood: 22,
  number: 8,
  person: 3,
  polarity: 2,
  tense: 12,
  voice: 2,
} as const;

describe("grammatical seeds", () => {
  it.each(GRAMMATICAL_AXES)(
    "holds every $axis value from grammars.py, each with six unique-named examples",
    ({ axis, seeds }) => {
      expect(seeds).toHaveLength(EXPECTED_VALUE_COUNTS[axis]);
      expect(new Set(seeds.map(({ name }) => name)).size).toBe(seeds.length);

      for (const { description, examples } of seeds) {
        expect(description).not.toBe("");
        expect(examples).toHaveLength(6);
      }
    },
  );

  it("holds the 16 affirmation grammars from grammars.py, each with six examples", () => {
    expect(GRAMMATICAL_COMBINATION_SEEDS).toHaveLength(16);

    for (const {
      description,
      emoji,
      examples,
    } of GRAMMATICAL_COMBINATION_SEEDS) {
      expect(description).not.toBe("");
      expect(emoji).not.toBe("");
      expect(examples).toHaveLength(6);
    }
  });

  it("names only axis values that exist", () => {
    const unknownNames = GRAMMATICAL_COMBINATION_SEEDS.flatMap((seed) =>
      GRAMMATICAL_AXES.filter(
        ({ axis, seeds }) =>
          seed[axis] !== null && !seeds.some(({ name }) => name === seed[axis]),
      ).map(({ axis }) => `${axis}:${String(seed[axis])}`),
    );

    expect(unknownNames).toStrictEqual([]);
  });

  it("never repeats a choice", () => {
    const choices = GRAMMATICAL_COMBINATION_SEEDS.map((seed) =>
      GRAMMATICAL_AXES.map(({ axis }) => seed[axis]).join("|"),
    );

    expect(new Set(choices).size).toBe(choices.length);
  });

  it("keeps the emoji byte for byte, variation selectors included", () => {
    const emoji = GRAMMATICAL_COMBINATION_SEEDS.map((seed) => seed.emoji);

    expect(emoji).toContain("⏭️");
    expect(emoji).toContain("♾️");
  });
});
