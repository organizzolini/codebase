import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSkyfieldHover } from "./use-skyfield-hover";

describe(useSkyfieldHover, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useSkyfieldHover({ constellationCards: true, starCards: false }),
    );

    expect(result.current).toStrictEqual({
      clearHover: expect.any(Function) as unknown,
      findClickedBody: expect.any(Function) as unknown,
      hovered: undefined,
      updateHover: expect.any(Function) as unknown,
    });
  });
});
