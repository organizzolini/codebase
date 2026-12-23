import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSkyfieldStar } from "../../../../../../../../../../../testing/browser/skyfield-scene";

import { useSkyfieldStrokes } from "./use-skyfield-strokes";

describe(useSkyfieldStrokes, () => {
  it("returns its result", () => {
    const stars = [
      createSkyfieldStar(),
      createSkyfieldStar({ color: "#ff0000" }),
    ];
    const { result } = renderHook(() => useSkyfieldStrokes(stars));

    expect(result.current).toStrictEqual({
      batches: new Map([
        ["#ff0000", [stars[1]]],
        ["#ffffff", [stars[0]]],
      ]),
    });
  });
});
