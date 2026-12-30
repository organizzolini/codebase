import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../../../testing/render-with-search";

import { useSkyfieldStrips } from "./use-skyfield-strips";

describe(useSkyfieldStrips, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper({ layout: "skyfield" });
    const { result } = renderHook(() => useSkyfieldStrips(), { wrapper });

    expect(result.current).toStrictEqual({
      camera: result.current.strips.slice(0, 3),
      focus: result.current.strips[3],
      formatZoom: expect.any(Function) as unknown,
      playback: expect.objectContaining({ playing: false }) as unknown,
      playbackStrip: expect.objectContaining({ title: "Play" }) as unknown,
      strips: expect.any(Array) as unknown,
      timestamp: expect.any(String) as unknown,
      viewed: expect.objectContaining({
        longitudeDegrees: -74,
      }) as unknown,
    });
    expect(result.current.strips.map((strip) => strip.title)).toStrictEqual([
      "Altitude",
      "Longitude",
      "Zoom",
      "Focus",
      "Play",
    ]);
    expect(
      result.current.strips
        .slice(0, 3)
        .map((strip) => strip.facets[0]?.segments?.[0]?.label),
    ).toStrictEqual(["45°", "-74°", "1×"]);
  });
});
