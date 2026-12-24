import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { dateRule } from "../../../../../../../testing/event-filters";
import { createSearchWrapper } from "../../../../../../../testing/render-with-search";
import { useCalendarQuery } from "../../../../../query-bar/hooks/use-calendar-query/use-calendar-query";

import { useIndexCalendar } from "./use-index-calendar";

describe(useIndexCalendar, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(
      () => useIndexCalendar({ query: useCalendarQuery({ facets: [] }) }),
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
          page: { count: 3, limit: 25, page: 2, total: 60 },
          query: useCalendarQuery({ facets: [] }),
          search: {
            display: ["compare"],
            filter: [dateRule("2026-03-04")],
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
    expect(getSearch().sort).toBeDefined();

    await act(async () => {
      result.current.handleSortChange(undefined);
      await Promise.resolve();
    });

    expect(getSearch().sort).toBeUndefined();
  });
});
