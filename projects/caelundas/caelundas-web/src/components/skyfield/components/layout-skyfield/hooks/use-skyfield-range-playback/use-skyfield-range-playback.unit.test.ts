import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSkyfieldRangePlayback } from "./use-skyfield-range-playback";

describe(useSkyfieldRangePlayback, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useSkyfieldRangePlayback({
        first: "2026-01-01",
        last: "2026-01-02",
        playing: false,
      }),
    );

    expect(result.current).toStrictEqual({});
  });
});
