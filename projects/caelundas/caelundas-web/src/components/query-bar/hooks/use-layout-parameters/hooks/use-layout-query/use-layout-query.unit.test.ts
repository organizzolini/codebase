import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  dateRule,
  periodRule,
} from "../../../../../../../testing/event-filters";
import {
  createSearchWrapper,
  watchScroll,
} from "../../../../../../../testing/render-with-search";

import { useLayoutQuery } from "./use-layout-query";

import type { SearchWrapper } from "../../../../../../../testing/render-with-search";
import type { LayoutName } from "../../layout-names.types";
import type { UseLayoutQueryResult } from "./use-layout-query.types";

/**
 * Renders the hook on a link, once the router has settled.
 */
async function setup(
  search: Parameters<typeof createSearchWrapper>[0] = {},
  hasScroll = false,
): Promise<SearchWrapper & { result: { current: UseLayoutQueryResult } }> {
  const harness = await createSearchWrapper(search, { hasScroll });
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
      onChange: expect.any(Function),
      value: {},
    });
  });

  it("reads the layout's keys, leaving the query's out", async () => {
    const { result } = await setup({
      display: ["compare"],
      filtering: { rules: [dateRule("2026-03-12")] },
      layout: "timeline",
      pagination: { page: 2, size: 100 },
    });

    expect(result.current.value).toStrictEqual({
      display: ["compare"],
      filtering: { rules: [dateRule("2026-03-12")] },
      layout: "timeline",
    });
  });

  it("writes a change over the link as a new history entry, the rest staying", async () => {
    const { getHistoryLength, getSearch, result } = await setup({
      pagination: { page: 3, size: 250 },
      "skyfield.lines": false,
    });
    const before = getHistoryLength();

    await act(async () => {
      result.current.onChange({
        layout: "calendar-week",
      });
      await Promise.resolve();
    });

    expect(getSearch()).toMatchObject({
      layout: "calendar-week",
      "skyfield.lines": false,
    });
    expect(getSearch().pagination).toStrictEqual({ page: 1, size: 250 });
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

  it("opens the skyfield in a projection, as one history entry", async () => {
    const { getHistoryLength, getSearch, result } = await setup({
      layout: "calendar-month",
      "skyfield.altBottom": 20,
    });
    const before = getHistoryLength();

    await act(async () => {
      result.current.onChange({ layout: "skyfield", projection: "mercator" });
      await Promise.resolve();
    });

    expect(getSearch()).toMatchObject({
      layout: "skyfield",
      "skyfield.focus": "sky:whole",
      "skyfield.projection": "mercator",
    });
    expect(getSearch()).not.toHaveProperty("projection");
    expect(getSearch()).not.toHaveProperty(["skyfield.altBottom"]);
    expect(getHistoryLength()).toBe(before + 1);
  });

  it.each([
    ["gnomonic", 20],
    ["mercator", undefined],
    ["hammer", undefined],
  ] as const)(
    "changes an open skyfield to %s, its altitude then %s, and keeps the focus",
    async (projection, altitude) => {
      const { getHistoryLength, getSearch, result } = await setup({
        layout: "skyfield",
        "skyfield.altBottom": 20,
        "skyfield.focus": "body:mars",
        "skyfield.lon": 15,
      });
      const before = getHistoryLength();

      await act(async () => {
        result.current.onChange({ layout: "skyfield", projection });
        await Promise.resolve();
      });

      expect(getSearch()["skyfield.altBottom"]).toBe(altitude);
      expect(getSearch()).toMatchObject({
        "skyfield.focus": "body:mars",
        "skyfield.lon": 15,
        "skyfield.projection": projection,
      });
      expect(getHistoryLength()).toBe(before + 1);
    },
  );

  it("writes in place when asked to replace, the page staying where it is scrolled", async () => {
    const scrollTo = watchScroll();
    const { getHistoryLength, getSearch, result } = await setup({}, true);
    scrollTo.mockClear();
    const before = getHistoryLength();

    await act(async () => {
      result.current.onChange({ display: ["compare"] }, true);
      await Promise.resolve();
    });

    expect(getSearch().display).toStrictEqual(["compare"]);
    expect(getHistoryLength()).toBe(before);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("drops the date groups a layout cannot draw as the layout changes", async () => {
    const { getSearch, result } = await setup({
      grouping: { facets: ["end-day", "body", "end-month"] },
      layout: "table",
    });

    await act(async () => {
      result.current.onChange({ layout: "calendar-month" });
      await Promise.resolve();
    });

    expect(getSearch().grouping?.facets).toStrictEqual(["body"]);
  });

  it("drops a metric's sort where metrics are not drawn, and keeps an attribute's", async () => {
    const { getSearch, result } = await setup({
      layout: "charts",
      sorting: {
        facets: [
          { field: "unique-names", order: "ASCENDING" },
          { field: "kind", order: "ASCENDING" },
        ],
      },
    });

    await act(async () => {
      result.current.onChange({ layout: "table" });
      await Promise.resolve();
    });

    expect(getSearch().sorting?.facets).toStrictEqual([
      { field: "kind", order: "ASCENDING" },
    ]);
  });

  it.each(["table", "charts", "totals"] as const)(
    "caps a longer range at 366 days from its first as the layout changes to %s",
    async (layout) => {
      const { getSearch, result } = await setup({
        filtering: { rules: [dateRule("2026-03-04", "2028-03-03")] },
        layout: "timeline",
      });

      await act(async () => {
        result.current.onChange({ layout });
        await Promise.resolve();
      });

      expect(getSearch().filtering?.rules).toStrictEqual([
        dateRule("2026-03-04", "2027-03-04"),
      ]);
    },
  );

  it.each([
    ["calendar-week", "table", "this-week"],
    ["table", "calendar-month", "this-month"],
    ["calendar-month", "charts", "this-month"],
  ] as const)(
    "keeps the word from %s to %s, which draws %s",
    async (from, layout, word) => {
      const { getSearch, result } = await setup({
        filtering: { rules: [periodRule(word)] },
        layout: from,
      });

      await act(async () => {
        result.current.onChange({ layout });
        await Promise.resolve();
      });

      expect(getSearch().layout).toBe(layout);
      expect(getSearch().filtering?.rules).toStrictEqual([periodRule(word)]);
    },
  );

  it.each([
    ["day", ["2026-03-12", "2026-03-12"]],
    ["week", ["2026-03-08", "2026-03-14"]],
    ["month", ["2026-03-01", "2026-03-31"]],
    ["year", ["2026-01-01", "2026-12-31"]],
  ] as const)(
    "opens the timeline on the %s around the link's first day",
    async (scale, [first, last]) => {
      const { getSearch, result } = await setup({
        filtering: { rules: [dateRule("2026-03-12", "2026-04-20")] },
        layout: "table",
      });

      await act(async () => {
        result.current.onChange({ layout: "timeline", scale });
        await Promise.resolve();
      });

      expect(getSearch()).not.toHaveProperty("scale");
      expect(getSearch().layout).toBe("timeline");
      expect(getSearch().filtering?.rules).toStrictEqual([
        dateRule(first, last),
      ]);
    },
  );

  it("opens the timeline on the month a calendar's grid is about", async () => {
    const { getSearch, result } = await setup({
      filtering: { rules: [dateRule("2026-03-29", "2026-05-02")] },
      layout: "calendar-month",
    });

    await act(async () => {
      result.current.onChange({ layout: "timeline", scale: "month" });
      await Promise.resolve();
    });

    expect(getSearch().filtering?.rules).toStrictEqual([
      dateRule("2026-04-01", "2026-04-30"),
    ]);
  });

  it("keeps the word that names the timeline's period", async () => {
    const { getSearch, result } = await setup({
      filtering: { rules: [periodRule("this-week")] },
      layout: "calendar-week",
    });

    await act(async () => {
      result.current.onChange({ layout: "timeline", scale: "week" });
      await Promise.resolve();
    });

    expect(getSearch().filtering?.rules).toStrictEqual([
      periodRule("this-week"),
    ]);
  });

  it.each(["week", "month", "year"] as const)(
    "opens the timeline on this %s for a link naming no days",
    async (scale) => {
      const { getSearch, result } = await setup({ layout: "table" });

      await act(async () => {
        result.current.onChange({ layout: "timeline", scale });
        await Promise.resolve();
      });

      expect(getSearch().filtering?.rules).toStrictEqual([
        periodRule(`this-${scale}`),
      ]);
    },
  );

  it("opens the timeline on today for a link naming no days", async () => {
    const { getSearch, result } = await setup({ layout: "table" });
    const today = new Intl.DateTimeFormat("en-CA").format(new Date());

    await act(async () => {
      result.current.onChange({ layout: "timeline", scale: "day" });
      await Promise.resolve();
    });

    expect(getSearch().filtering?.rules).toStrictEqual([dateRule(today)]);
  });

  it("writes fixed dates on changing to a layout that draws less of the word", async () => {
    const { getSearch, result } = await setup({
      filtering: { rules: [periodRule("this-year")] },
      layout: "table",
    });

    await act(async () => {
      result.current.onChange({ layout: "calendar-day" });
      await Promise.resolve();
    });

    const year = String(new Date().getFullYear());

    expect(getSearch().filtering?.rules).toStrictEqual([
      dateRule(`${year}-01-01`),
    ]);
  });

  /** The grouping the link holds after it switches to a layout. */
  async function groupingOn(
    facets: string[],
    layout: LayoutName,
  ): Promise<unknown> {
    const { getSearch, result } = await setup({
      grouping: { facets },
      layout: "totals",
    });

    await act(async () => {
      result.current.onChange({ layout });
      await Promise.resolve();
    });

    return getSearch().grouping;
  }

  it("drops the periods the layout does not offer", async () => {
    const facets = ["end-day", "planet", "hour"];

    await expect(groupingOn(facets, "calendar-month")).resolves.toStrictEqual({
      facets: ["planet"],
    });
    await expect(groupingOn(facets, "timeline")).resolves.toStrictEqual({
      facets: ["planet", "hour"],
    });
    await expect(groupingOn(facets, "charts")).resolves.toStrictEqual({
      facets,
    });
  });

  it.each([
    ["calendar-day", { facets: [] }],
    ["calendar-month", undefined],
  ] as const)(
    "leaves the days of a week of no groups whole on a %s: %j",
    async (layout, grouping) => {
      await expect(groupingOn([], layout)).resolves.toStrictEqual(grouping);
    },
  );

  it("is none when no facet is left", async () => {
    await expect(
      groupingOn(["end-day"], "calendar-month"),
    ).resolves.toBeUndefined();
  });
});
