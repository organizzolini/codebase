import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSkyfieldBodies } from "./use-skyfield-bodies";

const bodies = [
  {
    color: "#ff0000",
    name: "Mars",
    point: [0, 0] as const,
    radius: 5,
    slug: "mars",
  },
];

describe(useSkyfieldBodies, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useSkyfieldBodies({ bodies, symbols: "glyphs" }),
    );

    expect(result.current).toStrictEqual({ requested: 1 });
  });

  it("asks for no icons in emoji mode", () => {
    const { result } = renderHook(() =>
      useSkyfieldBodies({ bodies, symbols: "emojis" }),
    );

    expect(result.current).toStrictEqual({ requested: 0 });
  });
});
