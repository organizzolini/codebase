import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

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

  it("writes at once when let go", async () => {
    const { getDials, getSearch } = await draw();

    vi.useFakeTimers();
    act(() => {
      getDials()[0]?.onValueChange(60);
      getDials()[0]?.onRelease();
    });
    vi.useRealTimers();

    await waitFor(() => {
      expect(getSearch()["skyfield.altBottom"]).toBe(15);
    });
  });

  it("has no two places for one longitude", async () => {
    const { getDials } = await draw();
    const longitude = getDials().find(
      ({ strip }) => strip.title === "Longitude",
    );

    expect(longitude?.toText(longitude.minimum)).toBe("180°");
    expect(longitude?.toText(longitude.maximum)).toBe("-179°");
  });
});
