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
      settings: [expect.objectContaining({ value: "branch:pole" })],
    });
  });

  it.each([
    ["orthographic", 1],
    ["hammer", 0],
  ])("gives the pole of a polar map alone: %s", async (projection, count) => {
    const { result } = await draw({ "skyfield.projection": projection });

    expect(result.current.items).toHaveLength(9);
    expect(result.current.settings).toHaveLength(count);
  });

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

  it("writes no key for the north pole, the default", async () => {
    const { getSearch, result } = await draw({ "skyfield.pole": "south" });

    await act(async () => {
      result.current.onPick("pole:north");

      await Promise.resolve();
    });

    expect(getSearch()).toStrictEqual({});
  });

  it("leaves any other row alone", async () => {
    const { getSearch, result } = await draw({});

    expect(result.current.onPick("sky:lines")).toBe(false);
    expect(getSearch()).toStrictEqual({});
  });
});
