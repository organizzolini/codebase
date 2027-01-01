import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SAMPLE_ROWS } from "../../../../../../../testing/calendar/calendar-builders";
import {
  dateRule,
  filterRule,
  periodRule,
} from "../../../../../../../testing/event-filters";
import { createSearchWrapper } from "../../../../../../../testing/render-with-search";
import { useCalendarQuery } from "../../../../../query-bar/hooks/use-calendar-query/use-calendar-query";

import { useIndexCalendar } from "./use-index-calendar";

import type { SortingFacetInput } from "../../../../../../graphql/generated/operations";
import type { FacetsGrouping } from "../../../../../calendar-frame/events-api.types";
import type { UseCalendarQueryResult } from "../../../../../query-bar/hooks/use-calendar-query/use-calendar-query.types";
import type { LayoutName } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { QueryFilterRule } from "@codebase/presentation";

/** What the writer is handed for the rules an event menu gives back. */
function editRules(rules: QueryFilterRule[]): undefined | unknown[] {
  const onChange = vi.fn<UseCalendarQueryResult["onChange"]>();
  const query = {
    onChange,
    value: { display: [], layout: "table" },
  } as unknown as UseCalendarQueryResult;
  const { result } = renderHook(() => useIndexCalendar({ query }));

  result.current.handleFilterChange(rules);

  return onChange.mock.calls[0];
}

/** The event menu's handlers on a layout, writing through the strips' writer. */
function useEventMenuHandlers(
  layout: LayoutName,
): ReturnType<typeof useIndexCalendar> {
  return useIndexCalendar({
    query: useCalendarQuery({ attributes: [], layout, valuedAttributes: [] }),
  });
}

/** The writers over a table's sample attributes. */
function useWriters(): ReturnType<typeof useIndexCalendar> {
  return useIndexCalendar({
    attributes: SAMPLE_ROWS,
    query: useCalendarQuery({
      attributes: SAMPLE_ROWS,
      layout: "charts",
      valuedAttributes: [],
    }),
    search: { layout: "timeline" },
  });
}

describe(useIndexCalendar, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(
      () =>
        useIndexCalendar({
          query: useCalendarQuery({
            attributes: [],
            layout: "calendar-month",
            valuedAttributes: [],
          }),
        }),
      { wrapper },
    );

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current).toStrictEqual({
      anchor: expect.any(Date),
      colors: true,
      compact: false,
      compare: false,
      fields: [],
      firstPosition: undefined,
      handleFilterChange: expect.any(Function),
      handleFilterClear: expect.any(Function),
      handleGroupingChange: expect.any(Function),
      handleSortChange: expect.any(Function),
      icons: false,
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
          query: useCalendarQuery({
            attributes: [],
            layout: "calendar-month",
            valuedAttributes: [],
          }),
          search: {
            display: ["compare"],
            filtering: { rules: [dateRule("2026-03-04")] },
          },
        }),
      { wrapper },
    );

    await act(async () => {
      result.current.handleSortChange("name", () => [
        { field: "name", order: "DESCENDING" },
      ]);
      await Promise.resolve();
    });

    expect(result.current.firstPosition).toBe(26);
    expect(result.current.colors).toBe(false);
    expect(result.current.compare).toBe(true);
    expect(result.current.anchor.toISOString().slice(0, 10)).toBe("2026-03-04");
    expect(getSearch().sorting?.facets).toBeDefined();

    await act(async () => {
      result.current.handleSortChange("name", () => undefined);
      await Promise.resolve();
    });

    expect(getSearch().sorting?.facets).toBeUndefined();
  });

  it("writes a date grouping from a link naming no layout with the layout, so the link reads back", async () => {
    const { getHistoryLength, getSearch, wrapper } = await createSearchWrapper({
      pagination: { page: 3, size: 100 },
      "skyfield.lines": false,
    });
    const { result } = renderHook(() => useEventMenuHandlers("table"), {
      wrapper,
    });
    const before = getHistoryLength();

    await act(async () => {
      result.current.handleGroupingChange("month", () => ({
        facets: ["month"],
      }));
      await Promise.resolve();
    });

    expect(getSearch()).toStrictEqual({
      grouping: { facets: ["month"] },
      layout: "table",
      "skyfield.lines": false,
    });
    expect(getHistoryLength()).toBe(before + 1);
  });

  it("keeps a root apiece as facets, which the default grouping is not", async () => {
    const { getSearch, wrapper } = await createSearchWrapper({
      grouping: { facets: ["body"] },
    });
    const { result } = renderHook(() => useEventMenuHandlers("table"), {
      wrapper,
    });

    await act(async () => {
      result.current.handleGroupingChange("aspect", () => ({
        facets: ["body", "aspect"],
      }));
      await Promise.resolve();
    });

    expect(getSearch().grouping?.facets).toStrictEqual(["body", "aspect"]);

    await act(async () => {
      result.current.handleGroupingChange("aspect", () => ({ facets: [] }));
      await Promise.resolve();
    });

    expect(getSearch().grouping?.facets).toBeUndefined();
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

  it("writes out a root only when the grouping pick is one of its attributes", async () => {
    const { getSearch, wrapper } = await createSearchWrapper({
      grouping: { facets: ["root-body"] },
    });
    const { result } = renderHook(() => useWriters(), { wrapper });
    const append =
      (id: string) =>
      ({ facets }: FacetsGrouping): FacetsGrouping => ({
        facets: [...facets.filter((facet) => facet !== id), id],
      });

    await act(async () => {
      result.current.handleGroupingChange("duration", append("duration"));
      await Promise.resolve();
    });

    expect(getSearch().grouping?.facets).toStrictEqual([
      "root-body",
      "duration",
    ]);

    await act(async () => {
      result.current.handleGroupingChange("body", append("body"));
      await Promise.resolve();
    });

    expect(getSearch().grouping?.facets).toStrictEqual([
      "body-class",
      "duration",
      "body",
    ]);
  });

  it("writes out a sorted root only when the pick is one of its attributes", async () => {
    const root = { field: "root-body", order: "DESCENDING" } as const;
    const { getSearch, wrapper } = await createSearchWrapper({
      sorting: { facets: [root] },
    });
    const { result } = renderHook(() => useWriters(), { wrapper });
    const first =
      (field: string) =>
      (facets: readonly SortingFacetInput[]): SortingFacetInput[] => [
        { field, order: "ASCENDING" },
        ...facets.filter((facet) => facet.field !== field),
      ];

    await act(async () => {
      result.current.handleSortChange("duration", first("duration"));
      await Promise.resolve();
    });

    expect(getSearch().sorting?.facets).toStrictEqual([
      { field: "duration", order: "ASCENDING" },
      root,
    ]);

    await act(async () => {
      result.current.handleSortChange("body-class", first("body-class"));
      await Promise.resolve();
    });

    expect(getSearch().sorting?.facets).toStrictEqual([
      { field: "body-class", order: "ASCENDING" },
      { field: "duration", order: "ASCENDING" },
      { field: "body", order: "DESCENDING" },
    ]);
  });

  it("takes the days out of the rules, null where there are none", () => {
    const hour = filterRule("hour", "GREATER_THAN", [2]);
    const days = dateRule("2026-03-01", "2026-03-31");
    const rules = [{ field: "hour", operator: "GREATER_THAN", values: ["2"] }];

    expect(
      editRules([filterRule("hour", "GREATER_THAN", ["2"]), days]),
    ).toStrictEqual([
      { display: [], filtering: { rules }, layout: "table" },
      { dates: ["2026-03-01", "2026-03-31"] },
    ]);
    expect(editRules([hour])?.[1]).toStrictEqual({ dates: null });
  });

  it("stays where the strips take the days it stands for", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-25T12:00:00Z"));

    expect(editRules([periodRule("this-week")])?.[1]).toStrictEqual({
      dates: ["2026-12-20", "2026-12-26"],
    });

    vi.useRealTimers();
  });
});
