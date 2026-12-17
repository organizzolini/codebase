import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../../../testing/render-with-search";

import { useDisplaySky } from "./use-display-sky";

describe(useDisplaySky, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper({ layout: "table" });
    const { result } = renderHook(() => useDisplaySky(), { wrapper });

    expect(result.current).toStrictEqual({
      inputs: expect.any(Object),
      item: expect.objectContaining({
        label: "Skyfield",
        value: "branch:sky",
      }),
      onPick: expect.any(Function),
      value: expect.arrayContaining(["sky:visible"]),
    });
  });

  it("ticks the switches the link leaves on", async () => {
    const { wrapper } = await createSearchWrapper({ layout: "table" });
    const { result } = renderHook(() => useDisplaySky(), { wrapper });

    expect(result.current.value).toContain("sky:ecliptic");
  });
});
