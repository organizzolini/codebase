import { renderHook } from "@testing-library/react";
/* cspell:words operaque */
import { afterEach, describe, expect, it, vi } from "vitest";

import { useLexemeWords } from "./use-lexeme-words";

import type { LexemeResult } from "../../lexeme-card.types";

const { chooseHeading, describeFrequency } = renderHook(() => useLexemeWords())
  .result.current;

describe(useLexemeWords, () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  describe(describeFrequency, () => {
    it.each([
      [0, "Not in the library"],
      [1, "1 time in the library"],
      [1204, "1,204 times in the library"],
    ])("says %i as %s", (frequency, words) => {
      expect(describeFrequency(frequency)).toBe(words);
    });
  });

  describe(chooseHeading, () => {
    const result = {
      inflection: { conjugation: "first" },
      principalParts: ["amō"],
    } as unknown as LexemeResult;

    it("keeps the chosen parts and leaves out the rest", () => {
      expect(chooseHeading(result, new Set(["inflection"]))).toStrictEqual({
        inflection: { conjugation: "first" },
        principalParts: [],
      });
      expect(chooseHeading(result, new Set(["principal-parts"]))).toStrictEqual(
        {
          inflection: null,
          principalParts: ["amō"],
        },
      );
    });
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useLexemeWords());

    expect(result.current).toStrictEqual({
      chooseHeading: expect.any(Function) as unknown,
      describeFrequency: expect.any(Function) as unknown,
      describePartOfSpeech: expect.any(Function) as unknown,
    });
  });
});
