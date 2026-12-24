import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { dateRule } from "../../../../../../../testing/event-filters";
import { createSearchWrapper } from "../../../../../../../testing/render-with-search";

import { useLayoutQuery } from "./use-layout-query";

import type { SearchWrapper } from "../../../../../../../testing/render-with-search";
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

  it("reads the layout's keys, leaving the query's out", async () => {
    const { result } = await setup({
      display: ["compare"],
      filter: [dateRule("2026-03-12")],
      layout: "timeline",
      page: 2,
    });

    expect(result.current.value).toStrictEqual({
      display: ["compare"],
      filter: [dateRule("2026-03-12")],
      layout: "timeline",
    });
    expect(result.current.isDefault).toBe(false);
  });

  it("writes a change over the link as a new history entry, the rest staying", async () => {
    const { getHistoryLength, getSearch, result } = await setup({
      fold: ["sort"],
      page: 3,
    });
    const before = getHistoryLength();

    await act(async () => {
      result.current.onChange({
        layout: "calendar-week",
        page: undefined,
      });
      await Promise.resolve();
    });

    expect(getSearch()).toMatchObject({
      fold: ["sort"],
      layout: "calendar-week",
    });
    expect(getSearch().page).toBeUndefined();
    expect(getHistoryLength()).toBe(before + 1);
  });

  it("frames the whole ecliptic into the Skyfield layout, and drops its view on the way out", async () => {
    const { getSearch, result } = await setup({
      layout: "calendar-month",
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

    await write({ day: "2026-03-12" });

    expect(getSearch()).toHaveProperty(["skyfield.vFov"], 40);

    await write({ layout: "skyfield" });

    expect(getSearch()).toHaveProperty(["skyfield.focus"], "sky:whole");
    expect(getSearch()).not.toHaveProperty(["skyfield.vFov"]);

    await write({ layout: "calendar-week" });

    expect(getSearch()).not.toHaveProperty(["skyfield.focus"]);
    expect(getSearch()).toHaveProperty(["skyfield.lines"], false);
  });

  it("writes in place when asked to replace", async () => {
    const { getHistoryLength, getSearch, result } = await setup();
    const before = getHistoryLength();

    await act(async () => {
      result.current.onChange({ display: ["compare"] }, true);
      await Promise.resolve();
    });

    expect(getSearch().display).toStrictEqual(["compare"]);
    expect(getHistoryLength()).toBe(before);
  });

  it("clears every layout key and the page on reset, the display staying", async () => {
    const { getSearch, result } = await setup({
      display: [],
      filter: [dateRule("2026-03-12", "2026-03-31")],
      layout: "calendar-week",
      page: 2,
    });

    await act(async () => {
      result.current.onReset();
      await Promise.resolve();
    });

    expect(getSearch()).toMatchObject({ display: [] });
    expect(getSearch()).not.toHaveProperty("layout");
    // The days are the filter's, not the layout's, so a reset keeps them.
    expect(getSearch().filter).toStrictEqual([
      dateRule("2026-03-12", "2026-03-31"),
    ]);
    expect(getSearch().page).toBeUndefined();
  });

  it("drops the date groups a layout cannot draw as the layout changes", async () => {
    const { getSearch, result } = await setup({
      group: [["during_day"], ["body", "end_month"]],
      layout: "table",
    });

    await act(async () => {
      result.current.onChange({ layout: "calendar-month" });
      await Promise.resolve();
    });

    expect(getSearch().group).toStrictEqual([["body"]]);
  });

  it.each(["table", "charts", "totals"] as const)(
    "caps a longer range at 366 days from its first as the layout changes to %s",
    async (layout) => {
      const { getSearch, result } = await setup({
        filter: [dateRule("2026-03-04", "2028-03-03")],
        layout: "timeline",
      });

      await act(async () => {
        result.current.onChange({ layout });
        await Promise.resolve();
      });

      expect(getSearch().filter).toStrictEqual([
        dateRule("2026-03-04", "2027-03-04"),
      ]);
    },
  );
});
