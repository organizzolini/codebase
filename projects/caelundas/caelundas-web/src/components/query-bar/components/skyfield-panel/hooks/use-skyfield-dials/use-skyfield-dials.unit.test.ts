import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../../../testing/render-with-search";
import { useSkyfieldStrips } from "../../../skyfield-strips/hooks/use-skyfield-strips/use-skyfield-strips";

import { useSkyfieldDials } from "./use-skyfield-dials";

import type { SkyfieldDialModel } from "./use-skyfield-dials.types";

/** The dials of a skyfield link, and what the link then says. */
async function draw(): Promise<{
  getDials: () => SkyfieldDialModel[];
  getSearch: () => Record<string, unknown>;
}> {
  const { getSearch, wrapper } = await createSearchWrapper({
    layout: "skyfield",
  });
  const { result } = renderHook(() => useSkyfieldDials(useSkyfieldStrips()), {
    wrapper,
  });

  return {
    getDials: () => result.current.dials,
    getSearch: () => ({ ...getSearch() }),
  };
}

describe(useSkyfieldDials, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper({ layout: "skyfield" });
    const { result } = renderHook(() => useSkyfieldDials(useSkyfieldStrips()), {
      wrapper,
    });

    expect(result.current).toStrictEqual({
      dials: expect.any(Array) as unknown,
    });
    expect(
      result.current.dials.map(({ strip, toText, value }) => [
        strip.title,
        toText(value),
      ]),
    ).toStrictEqual([
      ["Altitude", "45°"],
      ["Longitude", "-74°"],
      ["Zoom", "1×"],
    ]);
  });

  it.each([
    ["Altitude", 60, "skyfield.altBottom", 15],
    ["Longitude", 100, "skyfield.lon", -100],
    ["Zoom", 1, "skyfield.vFov", 45],
  ])("writes %s once its slider rests", async (title, place, key, expected) => {
    const { getDials, getSearch } = await draw();

    act(() => {
      getDials()
        .find(({ strip }) => strip.title === title)
        ?.onValueChange(place);
    });

    expect(getSearch()[key]).toBeUndefined();

    await waitFor(() => {
      expect(getSearch()[key]).toBe(expected);
    });

    expect(getDials().find(({ strip }) => strip.title === title)?.value).toBe(
      place,
    );
  });

  it("runs each slider the way its buttons step", async () => {
    const { getDials } = await draw();

    for (const title of ["Altitude", "Longitude", "Zoom"]) {
      const find = (): SkyfieldDialModel | undefined =>
        getDials().find(({ strip }) => strip.title === title);
      const before = find()?.value ?? 0;

      act(() => {
        find()?.strip.facets[0]?.segments?.at(-1)?.onPress?.();
      });
      await waitFor(() => {
        expect(find()?.value).toBeGreaterThan(before);
      });
    }
  });
});
