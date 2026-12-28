import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useRepeats } from "./use-repeats";

const { readRepeats, toDisplay } = renderHook(() => useRepeats()).result
  .current;

describe(useRepeats, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useRepeats());

    expect(result.current).toStrictEqual({
      readRepeats: expect.any(Function) as unknown,
      toDisplay: expect.any(Function) as unknown,
    });
  });

  describe(readRepeats, () => {
    it.each([
      [[], 12],
      [["repeats-3"], 3],
      [["repeats-24"], 24],
      [["repeats-25"], 12],
      [["repeats-0"], 12],
      [["repeats-x"], 12],
    ])("reads %j as %i", (display, repeats) => {
      expect(readRepeats(display)).toBe(repeats);
    });
  });

  describe(toDisplay, () => {
    it("keeps the repeats in the link unless they are the default", () => {
      expect(toDisplay(["other", "repeats-3"], 4)).toStrictEqual([
        "other",
        "repeats-4",
      ]);
      expect(toDisplay(["repeats-3"], 12)).toStrictEqual([]);
    });
  });
});
