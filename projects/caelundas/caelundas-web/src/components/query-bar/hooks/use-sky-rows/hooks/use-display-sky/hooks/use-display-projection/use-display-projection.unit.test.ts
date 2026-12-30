import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../../../../../testing/render-with-search";
import { useSkyfieldSettings } from "../use-skyfield-settings/use-skyfield-settings";

import { useDisplayProjection } from "./use-display-projection";

import type { UseDisplayProjectionResult } from "./use-display-projection.types";

/** The rows on a link, and what the link then says. */
async function draw(search: Readonly<Record<string, unknown>>): Promise<{
  getSearch: () => Record<string, unknown>;
  result: { current: UseDisplayProjectionResult };
}> {
  const { getSearch, wrapper } = await createSearchWrapper(search);
  const { result } = renderHook(
    () => useDisplayProjection(useSkyfieldSettings()),
    { wrapper },
  );

  await act(async () => {
    await Promise.resolve();
  });

  return { getSearch: () => ({ ...getSearch() }), result };
}

describe(useDisplayProjection, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper({});
    const { result } = renderHook(
      () => useDisplayProjection(useSkyfieldSettings()),
      { wrapper },
    );

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current).toStrictEqual({
      items: expect.any(Array) as unknown,
      onPick: expect.any(Function) as unknown,
      picked: ["projection:stereographic", "pole:north"],
    });
  });

  it.each([
    ["orthographic", 10],
    ["hammer", 9],
  ])(
    "adds the pole to the nine for a polar map alone: %s",
    async (projection, count) => {
      const { result } = await draw({ "skyfield.projection": projection });

      expect(result.current.items).toHaveLength(count);
    },
  );

  it.each([
    ["projection:mercator", { "skyfield.projection": "mercator" }],
    [
      "projection:gnomonic",
      { "skyfield.altBottom": 10, "skyfield.projection": "gnomonic" },
    ],
    ["pole:south", { "skyfield.altBottom": 10, "skyfield.pole": "south" }],
  ])("writes %s to the link", async (leaf, written) => {
    const { getSearch, result } = await draw({ "skyfield.altBottom": 10 });

    await act(async () => {
      expect(result.current.onPick(leaf)).toBe(true);

      await Promise.resolve();
    });

    expect(getSearch()).toStrictEqual(written);
  });

  it.each([
    ["pole:north", { "skyfield.lat": -40, "skyfield.pole": "north" }],
    ["pole:south", { "skyfield.lat": -40 }],
  ])(
    "writes no key for the pole a southern latitude sees: %s",
    async (leaf, written) => {
      const { getSearch, result } = await draw({
        "skyfield.lat": -40,
        "skyfield.pole": leaf === "pole:north" ? undefined : "north",
      });

      await act(async () => {
        result.current.onPick(leaf);

        await Promise.resolve();
      });

      expect(getSearch()).toStrictEqual(written);
    },
  );

  it("leaves any other row alone", async () => {
    const { getSearch, result } = await draw({});

    expect(result.current.onPick("sky:lines")).toBe(false);
    expect(getSearch()).toStrictEqual({});
  });
});
