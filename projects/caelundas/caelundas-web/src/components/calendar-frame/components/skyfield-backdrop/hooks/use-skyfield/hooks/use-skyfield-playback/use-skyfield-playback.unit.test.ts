import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { getEmptySkyfieldPlayback } from "./skyfield-playback.utilities";
import { useSkyfieldPlayback } from "./use-skyfield-playback";

describe(useSkyfieldPlayback, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldPlayback());

    expect(result.current).toStrictEqual({
      playback: getEmptySkyfieldPlayback(),
      requestState: {
        current: {
          baseKey: "",
          fetchedTimes: new Set<number>(),
          inFlight: false,
          lastCommittedTime: undefined,
          mounted: true,
          queue: [],
          warned: new Set<string>(),
        },
      },
    });
  });
});
