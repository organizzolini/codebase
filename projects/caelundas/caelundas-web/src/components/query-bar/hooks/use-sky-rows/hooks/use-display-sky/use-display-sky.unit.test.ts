import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../../../testing/render-with-search";

import { useDisplaySky } from "./use-display-sky";

describe(useDisplaySky, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper({ layout: "table" });
    const { result } = renderHook(() => useDisplaySky(), { wrapper });

    expect(result.current).toStrictEqual({
      backdrop: expect.any(Array),
      background: expect.any(Array),
      boundaries: expect.any(Array),
      ecliptic: expect.any(Array),
      lines: expect.any(Array),
      onPick: expect.any(Function),
      parallel: [],
      picked: expect.any(Array),
      poles: [expect.objectContaining({ label: "Pole" })],
      projection: expect.any(Array),
      reset: expect.objectContaining({ label: "Default skyfield" }),
      stars: expect.any(Array),
    });
  });

  it.each([
    ["signs:pie", "skyfield.signPie", true],
    ["sky:stars", "skyfield.stars", false],
    ["sky:visible", "skyfield", "off"],
  ])("writes a pick of %s to the link", async (leaf, key, written) => {
    const { getSearch, wrapper } = await createSearchWrapper({
      layout: "table",
    });
    const { result } = renderHook(() => useDisplaySky(), { wrapper });

    await act(async () => {
      result.current.onPick(leaf);
      await Promise.resolve();
    });

    expect(getSearch()).toMatchObject({ [key]: written });
  });
});
