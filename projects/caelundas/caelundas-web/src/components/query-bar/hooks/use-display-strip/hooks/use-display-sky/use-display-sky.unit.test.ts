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
    expect(result.current.value).toContain("sky:lines");
    expect(result.current.value).not.toContain("sky:boundaries");
  });

  it("ticks the boundaries the link turns on and the lines it turns off", async () => {
    const { wrapper } = await createSearchWrapper({
      layout: "table",
      "skyfield.boundaries": true,
      "skyfield.lines": false,
    });
    const { result } = renderHook(() => useDisplaySky(), { wrapper });

    expect(result.current.value).toContain("sky:boundaries");
    expect(result.current.value).not.toContain("sky:lines");
  });
});
