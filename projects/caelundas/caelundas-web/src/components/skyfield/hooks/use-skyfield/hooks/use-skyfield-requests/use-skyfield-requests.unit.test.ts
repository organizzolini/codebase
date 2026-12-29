import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useSkyfieldPlayback } from "../../../../components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback";

import { useSkyfieldRequests } from "./use-skyfield-requests";

describe(useSkyfieldRequests, () => {
  it("returns its result", () => {
    const { getEmptySkyfieldPlayback } = renderHook(() => useSkyfieldPlayback())
      .result.current;
    const commitSky = vi.fn<() => void>();
    const { result } = renderHook(() =>
      useSkyfieldRequests({
        almanac: undefined,
        baseInput: undefined,
        commitSky,
        interactive: false,
        playback: getEmptySkyfieldPlayback(),
      }),
    );

    expect(result.current).toStrictEqual({});
  });
});
