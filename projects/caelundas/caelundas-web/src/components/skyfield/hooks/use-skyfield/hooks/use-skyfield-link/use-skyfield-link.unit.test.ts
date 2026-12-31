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

  it.each(["stereographic", "gnomonic", "mercator"])(
    "warns of nothing on a wide %s map from an old link's latitude",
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
