import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSkyfieldPlayback } from "../../../../../../../skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback";
import { useSkyfieldStore } from "../../../../../../../skyfield/hooks/use-skyfield-store/use-skyfield-store";
import { EMPTY_SKYFIELD_DETAILS } from "../../../../../../../skyfield/hooks/use-skyfield/skyfield.constants";

import { useSkyfieldStripSources } from "./use-skyfield-strip-sources";

describe(useSkyfieldStripSources, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldStripSources());

    expect(result.current).toStrictEqual({
      almanac: expect.any(Object) as unknown,
      loaded: expect.any(Object) as unknown,
      playback: expect.any(Object) as unknown,
    });

    const { publishSkyfieldDetails } = renderHook(() => useSkyfieldStore())
      .result.current;
    const { setSkyfieldPlaybackRange } = renderHook(() => useSkyfieldPlayback())
      .result.current;
    const details = { ...EMPTY_SKYFIELD_DETAILS, bodies: [] };

    act(() => {
      publishSkyfieldDetails(details);
      setSkyfieldPlaybackRange(1000, 5000);
    });

    expect(result.current.loaded).toBe(details);
    expect(result.current.playback).toMatchObject({
      currentTimeMs: 1000,
      rangeEndMs: 5000,
      rangeStartMs: 1000,
    });
  });
});
