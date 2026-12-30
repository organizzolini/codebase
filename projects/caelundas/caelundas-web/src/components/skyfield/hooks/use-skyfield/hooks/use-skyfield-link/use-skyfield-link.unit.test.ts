import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createSearchWrapper } from "../../../../../../../testing/render-with-search";

import { useSkyfieldLink } from "./use-skyfield-link";

describe(useSkyfieldLink, () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper({});
    const { result } = renderHook(() => useSkyfieldLink(), { wrapper });

    expect(result.current).toStrictEqual({
      options: expect.any(Object) as unknown,
    });
  });

  it.each([{}, { layout: "skyfield" }])(
    "keeps the chosen pole and projection for %o",
    async (search) => {
      const { wrapper } = await createSearchWrapper({
        ...search,
        "skyfield.pole": "south",
        "skyfield.projection": "gnomonic",
      });
      const { result } = renderHook(() => useSkyfieldLink(), { wrapper });

      expect(result.current.options).toMatchObject({
        pole: "south",
        projection: "gnomonic",
      });
    },
  );

  it("keeps the south pole of a southern latitude, which the Skyfield layout resets", async () => {
    const { wrapper } = await createSearchWrapper({
      layout: "skyfield",
      "skyfield.lat": -40,
    });
    const { result } = renderHook(() => useSkyfieldLink(), { wrapper });

    expect(result.current.options).toMatchObject({
      latitudeDegrees: 90,
      pole: "south",
    });
  });

  it.each([
    ["gnomonic", 90, "84.0"],
    ["gnomonic", 40, "39.0"],
    ["stereographic", 40, "39.0"],
  ] as const)(
    "names the field of view the %s map really has from latitude %d",
    async (projection, latitudeDegrees, limit) => {
      const warn = vi.spyOn(console, "warn").mockReturnValue();

      const { wrapper } = await createSearchWrapper({
        "skyfield.lat": latitudeDegrees,
        "skyfield.projection": projection,
        "skyfield.vFov": 90,
      });

      renderHook(() => useSkyfieldLink(), { wrapper });

      expect(warn).toHaveBeenCalledExactlyOnceWith(
        `The skyfield's field of view was reduced to ${limit} degrees, the most this map can show with the pole off screen`,
      );
    },
  );

  it.each(["equirectangular", "mercator"])(
    "warns of no pole on a %s map",
    async (projection) => {
      const warn = vi.spyOn(console, "warn").mockReturnValue();

      const { wrapper } = await createSearchWrapper({
        "skyfield.lat": 40,
        "skyfield.projection": projection,
        "skyfield.vFov": 90,
      });

      renderHook(() => useSkyfieldLink(), { wrapper });

      expect(warn).not.toHaveBeenCalled();
    },
  );
});
