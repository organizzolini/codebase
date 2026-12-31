import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../../../testing/render-with-search";

import { useSkyfieldLink } from "./use-skyfield-link";

describe(useSkyfieldLink, () => {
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

  it("draws the north whatever the latitude of an old link", async () => {
    const { wrapper } = await createSearchWrapper({ "skyfield.lat": -40 });
    const { result } = renderHook(() => useSkyfieldLink(), { wrapper });

    expect(result.current.options.pole).toBe("north");
  });
});
