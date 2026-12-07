import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useQueryParameters } from "./use-query-parameters";

import type { QueryParameters } from "./use-query-parameters.types";

const navigate = vi.hoisted(() =>
  vi.fn<
    (options: {
      replace: boolean;
      search: (previous: QueryParameters) => QueryParameters;
    }) => Promise<void>
  >(),
);

vi.mock(import("@tanstack/react-router"), () => ({
  useNavigate: () => navigate as never,
  useSearch: ((options: { select: (search: QueryParameters) => unknown }) =>
    options.select({})) as never,
}));

/**
 * The search the latest navigation wrote, over an empty one or the one given.
 */
function readWritten(previous: QueryParameters = {}): {
  replace: boolean;
  search: QueryParameters;
} {
  const [options] = navigate.mock.lastCall ?? [];

  if (options === undefined) {
    throw new Error("Expected a navigation");
  }

  return { replace: options.replace, search: options.search(previous) };
}

describe(useQueryParameters, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useQueryParameters());

    expect(result.current).toStrictEqual({
      columns: undefined,
      filter: undefined,
      fold: undefined,
      grouping: [],
      handleColumnsChange: expect.any(Function),
      handleFilterChange: expect.any(Function),
      handleFoldChange: expect.any(Function),
      handleGroupingChange: expect.any(Function),
      handleMetricsChange: expect.any(Function),
      handlePageChange: expect.any(Function),
      handlePageSizeChange: expect.any(Function),
      handleSortChange: expect.any(Function),
      handleViewSelect: expect.any(Function),
      isDefaultGrouping: true,
      metrics: undefined,
      page: undefined,
      size: undefined,
      sort: undefined,
    });
  });

  it("drops an empty grouping or sort from the link, the default standing for none", () => {
    const { result } = renderHook(() => useQueryParameters());

    result.current.handleGroupingChange([]);

    expect(readWritten().search.group).toBeUndefined();

    result.current.handleSortChange([]);

    expect(readWritten().search.sort).toBeUndefined();

    result.current.handleGroupingChange([{ field: "tag:type" }]);

    expect(readWritten().search.group).toStrictEqual([{ field: "tag:type" }]);
  });

  it("writes no rule for a grouping without picked tags, and one for a level that picks them", () => {
    const { result } = renderHook(() => useQueryParameters());

    result.current.handleGroupingChange([{ field: "tag:type" }]);

    expect(readWritten().search).not.toHaveProperty("filter");
  });

  it("drops a group level's tags when the filter strip removes the rule it owns", () => {
    const { result } = renderHook(() => useQueryParameters());
    const empty = {
      combinator: "and" as const,
      id: "filter",
      rules: [],
      type: "group" as const,
    };
    const owned = {
      ...empty,
      rules: [
        {
          id: "group:tag:type",
          operator: "is_any_of",
          path: ["tag:type"],
          type: "rule" as const,
          value: ["a"],
        },
      ],
    };

    result.current.handleFilterChange(empty);

    expect(
      readWritten({
        filter: owned,
        group: [{ field: "tag:type", tags: ["a"] }],
      }).search,
    ).toStrictEqual({
      filter: empty,
      group: [{ field: "tag:type" }],
      page: undefined,
    });
  });

  it("writes a view's filter, group and sort in one entry, leaving the rest of the link", () => {
    const { result } = renderHook(() => useQueryParameters());
    const filter = {
      combinator: "and" as const,
      id: "filter",
      rules: [],
      type: "group" as const,
    };

    result.current.handleViewSelect({
      filter,
      group: [{ field: "tag:type" }],
      sort: undefined,
    });

    expect(readWritten({ fold: "group" })).toStrictEqual({
      replace: false,
      search: {
        filter,
        fold: "group",
        group: [{ field: "tag:type" }],
        page: undefined,
        sort: undefined,
      },
    });
  });

  it("goes to a page, dropping the first, which the link leaves to its default", () => {
    const { result } = renderHook(() => useQueryParameters());

    result.current.handlePageChange(3);

    expect(readWritten({ fold: "group" }).search).toStrictEqual({
      fold: "group",
      page: 3,
    });

    result.current.handlePageChange(1);

    expect(readWritten({ page: 3 }).search.page).toBeUndefined();
  });

  it("starts over at the first page with a new page size", () => {
    const { result } = renderHook(() => useQueryParameters());

    result.current.handlePageSizeChange(500);

    expect(readWritten({ page: 4 }).search).toStrictEqual({
      page: undefined,
      "page.size": 500,
    });
  });

  it("starts over at the first page when the sort changes, as it decides which rows each page holds", () => {
    const { result } = renderHook(() => useQueryParameters());

    result.current.handleSortChange([{ direction: "asc", key: "name" }]);

    expect(readWritten({ page: 4 }).search).toMatchObject({
      page: undefined,
    });
  });

  it("writes the folded strips in place, dropping them when none is folded", () => {
    const { result } = renderHook(() => useQueryParameters());

    result.current.handleFoldChange("select,group");

    expect(readWritten()).toStrictEqual({
      replace: true,
      search: { fold: "select,group" },
    });

    result.current.handleFoldChange(undefined);

    expect(readWritten().search.fold).toBeUndefined();
  });

  it("rewrites a link that names a tag the menus leave out, in place", () => {
    renderHook(() =>
      useQueryParameters([], { unoffered: { sort: undefined } }),
    );

    expect(
      readWritten({ sort: [{ direction: "asc", key: "name" }] }),
    ).toStrictEqual({
      replace: true,
      search: { sort: undefined },
    });
  });

  describe("columns", () => {
    const SORTS = [
      { direction: "asc", key: "name" },
      { direction: "desc", key: "duration" },
      { direction: "asc", key: "count" },
    ] as const;

    it("writes them as their own entry", () => {
      const { result } = renderHook(() => useQueryParameters());

      result.current.handleColumnsChange(["name", "start"]);

      expect(readWritten()).toStrictEqual({
        replace: false,
        search: {
          page: undefined,
          "select.columns": ["name", "start"],
          sort: undefined,
        },
      });
    });

    it("takes the sorts of a column no longer shown away in the same entry", () => {
      const { result } = renderHook(() => useQueryParameters());

      result.current.handleColumnsChange(["name", "start"]);

      expect(readWritten({ sort: SORTS }).search).toStrictEqual({
        page: undefined,
        "select.columns": ["name", "start"],
        sort: [SORTS[0], SORTS[2]],
      });
    });

    it("keeps every sort while every column stays", () => {
      const { result } = renderHook(() => useQueryParameters());

      result.current.handleColumnsChange(["name", "duration"]);

      expect(readWritten({ sort: SORTS }).search.sort).toStrictEqual(SORTS);
    });
  });

  it("writes the metrics, dropping an empty list for the layout's defaults", () => {
    const { result } = renderHook(() => useQueryParameters());

    result.current.handleMetricsChange(["events", "progressive-events"]);

    expect(readWritten()).toStrictEqual({
      replace: false,
      search: { "select.metrics": ["events", "progressive-events"] },
    });

    result.current.handleMetricsChange([]);

    expect(readWritten().search["select.metrics"]).toBeUndefined();

    result.current.handleMetricsChange(undefined);

    expect(readWritten().search["select.metrics"]).toBeUndefined();
  });
});
