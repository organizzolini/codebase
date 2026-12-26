import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSkyfieldStripSources } from "./use-skyfield-strip-sources";

describe(useSkyfieldStripSources, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldStripSources());

    expect(result.current).toStrictEqual({
      almanac: expect.any(Object) as unknown,
      loaded: expect.any(Object) as unknown,
      playback: expect.any(Object) as unknown,
      tools: expect.any(Object) as unknown,
    });
  });
});
