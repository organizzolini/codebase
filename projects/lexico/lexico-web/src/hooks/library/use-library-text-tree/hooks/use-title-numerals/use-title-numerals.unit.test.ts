import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTitleNumerals } from "./use-title-numerals";

const { trailingNumerals } = renderHook(() => useTitleNumerals()).result
  .current;

describe(useTitleNumerals, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTitleNumerals());

    expect(result.current).toStrictEqual({
      trailingNumerals: expect.any(Function) as unknown,
    });
  });

  it("reads Arabic digits and Roman numerals at the end of a title", () => {
    expect(trailingNumerals(["Book", "7"])).toStrictEqual([7]);
    expect(trailingNumerals(["Liber", "Xxii"])).toStrictEqual([22]);
    expect(trailingNumerals(["Liber", "XIV"])).toStrictEqual([14]);
  });

  it("reads a range of two numbers in reading order", () => {
    expect(trailingNumerals(["Carmina", "21", "40"])).toStrictEqual([21, 40]);
  });

  it("reads none when the title does not end in a number", () => {
    expect(trailingNumerals(["Aeneid"])).toStrictEqual([]);
    expect(trailingNumerals(["Mix", "Ix1x"])).toStrictEqual([]);
  });
});
