import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../../../testing/render-with-search";

import { useSkyfieldStrips } from "./use-skyfield-strips";

describe(useSkyfieldStrips, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper({ layout: "skyfield" });
    const { result } = renderHook(() => useSkyfieldStrips(), { wrapper });

    expect(result.current).toStrictEqual({
      strips: expect.any(Array) as unknown,
    });
    expect(result.current.strips.map((strip) => strip.title)).toStrictEqual([
      "Points",
      "Lines",
      "Altitude",
      "Longitude",
      "Zoom",
    ]);
    expect(result.current.strips[2]?.names).toStrictEqual(["45°"]);
    expect(result.current.strips[3]?.names).toStrictEqual(["-74°"]);
    expect(result.current.strips[4]?.names).toStrictEqual(["1×"]);
  });
});
