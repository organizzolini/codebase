import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../../../../../../../testing/render-with-search";

import { useLayoutQuery } from "./use-layout-query";

import type { SearchWrapper } from "../../../../../../../../../../../testing/render-with-search";
import type { UseLayoutQueryResult } from "./use-layout-query.types";

/**
 * Renders the hook on a link, once the router has settled.
 */
async function setup(
  search: Parameters<typeof createSearchWrapper>[0] = {},
): Promise<SearchWrapper & { result: { current: UseLayoutQueryResult } }> {
  const harness = await createSearchWrapper(search);
  const hook = renderHook(() => useLayoutQuery(), {
    wrapper: harness.wrapper,
  });

  await act(async () => {
    await Promise.resolve();
  });

  return { ...harness, result: hook.result };
}

describe(useLayoutQuery, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(() => useLayoutQuery(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current).toStrictEqual({
      isDefault: true,
      onChange: expect.any(Function),
      onReset: expect.any(Function),
      value: {},
    });
  });

  it("reads the layout's keys, leaving the display's and the query's out", async () => {
    const { result } = await setup({
      layout: "timeline",
      "layout.colors": false,
      "layout.compare": true,
      "layout.date": "2026-03-12",
      "layout.scale": "year",
      page: 2,
    });

    expect(result.current.value).toStrictEqual({
      layout: "timeline",
      "layout.compare": true,
      "layout.date": "2026-03-12",
      "layout.scale": "year",
    });
    expect(result.current.isDefault).toBe(false);
  });

  it("writes a change over the link as a new history entry, the rest staying", async () => {
    const { getHistoryLength, getSearch, result } = await setup({
      fold: "sort",
      "layout.end": "2026-03-31",
      page: 3,
    });
    const before = getHistoryLength();

    await act(async () => {
      result.current.onChange({
        layout: "week",
        "layout.end": undefined,
        page: undefined,
      });
      await Promise.resolve();
    });

    expect(getSearch()).toMatchObject({ fold: "sort", layout: "week" });
    expect(getSearch()).not.toHaveProperty("layout.end");
    expect(getSearch().page).toBeUndefined();
    expect(getHistoryLength()).toBe(before + 1);
  });

  it("frames the whole ecliptic into the Skyfield layout, and drops its view on the way out", async () => {
    const { getSearch, result } = await setup({
      layout: "month",
      "skyfield.lines": false,
      "skyfield.vFov": 40,
    });
    const write = async (
      change: Parameters<typeof result.current.onChange>[0],
    ): Promise<void> => {
      await act(async () => {
        result.current.onChange(change);
        await Promise.resolve();
      });
    };

    await write({ "layout.date": "2026-03-12" });

    expect(getSearch()).toHaveProperty(["skyfield.vFov"], 40);

    await write({ layout: "skyfield" });

    expect(getSearch()).toHaveProperty(["skyfield.focus"], "sky:whole");
    expect(getSearch()).not.toHaveProperty(["skyfield.vFov"]);

    await write({ layout: "week" });

    expect(getSearch()).not.toHaveProperty(["skyfield.focus"]);
    expect(getSearch()).toHaveProperty(["skyfield.lines"], false);
  });

  it("writes in place when asked to replace", async () => {
    const { getHistoryLength, getSearch, result } = await setup();
    const before = getHistoryLength();

    await act(async () => {
      result.current.onChange({ "layout.compare": true }, true);
      await Promise.resolve();
    });

    expect(getSearch()["layout.compare"]).toBe(true);
    expect(getHistoryLength()).toBe(before);
  });

  it("clears every layout key and the page on reset, the display staying", async () => {
    const { getSearch, result } = await setup({
      layout: "week",
      "layout.colors": false,
      "layout.compare": true,
      "layout.date": "2026-03-12",
      "layout.end": "2026-03-31",
      "layout.scale": "year",
      page: 2,
    });

    await act(async () => {
      result.current.onReset();
      await Promise.resolve();
    });

    expect(getSearch()).toMatchObject({ "layout.colors": false });
    expect(getSearch()).not.toHaveProperty("layout");
    expect(getSearch()).not.toHaveProperty("layout.compare");
    expect(getSearch()).not.toHaveProperty("layout.date");
    expect(getSearch()).not.toHaveProperty("layout.end");
    expect(getSearch()).not.toHaveProperty("layout.scale");
    expect(getSearch().page).toBeUndefined();
  });
});
