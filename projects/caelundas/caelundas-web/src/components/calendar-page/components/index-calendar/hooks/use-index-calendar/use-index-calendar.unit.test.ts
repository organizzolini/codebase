import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  dateRule,
  filterRule,
} from "../../../../../../../testing/event-filters";
import { createSearchWrapper } from "../../../../../../../testing/render-with-search";
import { useCalendarQuery } from "../../../../../query-bar/hooks/use-calendar-query/use-calendar-query";

import { useIndexCalendar } from "./use-index-calendar";

import type { LayoutName } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";

/** The event menu's handlers on a layout, writing through the strips' writer. */
function useEventMenuHandlers(
  layout: LayoutName,
): ReturnType<typeof useIndexCalendar> {
  return useIndexCalendar({
    query: useCalendarQuery({ facets: [], layout }),
  });
}

describe(useIndexCalendar, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(
      () =>
        useIndexCalendar({
          query: useCalendarQuery({ facets: [], layout: "calendar-month" }),
        }),
      { wrapper },
    );

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current).toStrictEqual({
      allDayMode: undefined,
      anchor: expect.any(Date),
      colors: true,
      compare: false,
      fields: [],
      firstPosition: undefined,
      handleFilterChange: expect.any(Function),
      handleFilterClear: expect.any(Function),
      handleGroupingChange: expect.any(Function),
      handleSortChange: expect.any(Function),
      sort: undefined,
      symbols: "glyphs",
    });
  });

  it("computes the first row position and updates sort state", async () => {
    const { getSearch, wrapper } = await createSearchWrapper();
    const { result } = renderHook(
      () =>
        useIndexCalendar({
          page: { count: 3, page: 2, size: 25, total: 60 },
          query: useCalendarQuery({ facets: [], layout: "calendar-month" }),
          search: {
            display: ["compare"],
            filtering: { rules: [dateRule("2026-03-04")] },
          },
        }),
      { wrapper },
    );

    await act(async () => {
      result.current.handleSortChange([{ field: "name", order: "DESCENDING" }]);
      await Promise.resolve();
    });

    expect(result.current.firstPosition).toBe(26);
    expect(result.current.colors).toBe(false);
    expect(result.current.compare).toBe(true);
    expect(result.current.anchor.toISOString().slice(0, 10)).toBe("2026-03-04");
    expect(getSearch().sorting?.levels).toBeDefined();

    await act(async () => {
      result.current.handleSortChange(undefined);
      await Promise.resolve();
    });

    expect(getSearch().sorting?.levels).toBeUndefined();
  });

  it("writes a date grouping from a link naming no layout with the layout, so the link reads back", async () => {
    const { getHistoryLength, getSearch, wrapper } = await createSearchWrapper({
      folded: ["group"],
      pagination: { page: 3, size: 100 },
    });
    const { result } = renderHook(() => useEventMenuHandlers("table"), {
      wrapper,
    });
    const before = getHistoryLength();

    await act(async () => {
      result.current.handleGroupingChange({ levels: ["month"] });
      await Promise.resolve();
    });

    expect(getSearch()).toStrictEqual({
      folded: ["group"],
      grouping: { levels: ["month"] },
      layout: "table",
    });
    expect(getHistoryLength()).toBe(before + 1);
  });

  it("keeps a root apiece as levels, which the default grouping is not", async () => {
    const { getSearch, wrapper } = await createSearchWrapper({
      grouping: { levels: ["body"] },
    });
    const { result } = renderHook(() => useEventMenuHandlers("table"), {
      wrapper,
    });

    await act(async () => {
      result.current.handleGroupingChange({ levels: ["body", "aspect"] });
      await Promise.resolve();
    });

    expect(getSearch().grouping?.levels).toStrictEqual(["body", "aspect"]);

    await act(async () => {
      result.current.handleGroupingChange({ levels: [] });
      await Promise.resolve();
    });

    expect(getSearch().grouping?.levels).toBeUndefined();
  });

  it("snaps the days an event menu filter edits, keeps the rest, and drops an cleared day", async () => {
    const days = dateRule("2026-03-04", "2026-03-20");
    const rule = filterRule("body", "IS", ["body-sun"]);
    const { getSearch, wrapper } = await createSearchWrapper({
      filtering: { rules: [days] },
      pagination: { page: 2, size: 100 },
    });
    const { result } = renderHook(() => useEventMenuHandlers("calendar-week"), {
      wrapper,
    });

    await act(async () => {
      result.current.handleFilterChange([days, rule]);
      await Promise.resolve();
    });

    expect(getSearch()).toStrictEqual({ filtering: { rules: [rule, days] } });

    await act(async () => {
      result.current.handleFilterChange([rule, dateRule("2026-04-01")]);
      await Promise.resolve();
    });

    expect(getSearch().filtering?.rules).toStrictEqual([
      rule,
      dateRule("2026-03-29", "2026-04-04"),
    ]);

    await act(async () => {
      result.current.handleFilterChange([rule]);
      await Promise.resolve();
    });

    expect(getSearch().filtering?.rules).toStrictEqual([rule]);
  });

  it("clears the rules and keeps the days", async () => {
    const days = dateRule("2026-03-04");
    const { getSearch, wrapper } = await createSearchWrapper({
      filtering: { rules: [days, filterRule("body", "IS", ["body-sun"])] },
    });
    const { result } = renderHook(() => useEventMenuHandlers("table"), {
      wrapper,
    });

    await act(async () => {
      result.current.handleFilterClear();
      await Promise.resolve();
    });

    expect(getSearch().filtering?.rules).toStrictEqual([days]);
  });
});
