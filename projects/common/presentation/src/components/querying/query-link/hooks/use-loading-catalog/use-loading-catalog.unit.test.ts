import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SEARCH_EITHER } from "../../../query-bar/query-bar.constants";
import { useQuerySlices } from "../use-query-slices/use-query-slices";

import { useLoadingCatalog } from "./use-loading-catalog";

import type { QueryCatalog } from "../../../query-bar/query-bar.types";
import type { QueryState } from "../../components/query-language/query-language.types";

const { toLoadingCatalog } = renderHook(() => useLoadingCatalog()).result
  .current;

const UNREAD: QueryCatalog = {
  attributes: [],
  displays: [],
  layouts: [{ name: "Table", slug: "table" }],
  search: [],
  sorts: [{ name: "Count", slug: "count" }],
  views: [],
};

const QUERY: QueryState = {
  display: [],
  filtering: {
    rules: [
      { field: "body", operator: "IS", values: ["body-mars", "venus"] },
      { field: "hour", operator: "BETWEEN", values: ["1", "2"] },
      { field: "day", operator: "BETWEEN", values: ["2026-01-01", ""] },
      {
        either: SEARCH_EITHER,
        field: "text",
        operator: "CONTAINS",
        values: ["amo"],
      },
    ],
  },
  grouping: { facets: ["event-type", "root-body"] },
  layout: "table",
  selecting: { attributes: ["event-type"], metrics: ["total-duration"] },
  sorting: {
    facets: [
      { field: "count", order: "ASCENDING" },
      { field: "start", order: "ASCENDING" },
    ],
  },
  viewing: { view: "perfect-family" },
};

describe(useLoadingCatalog, () => {
  it("returns its result", () => {
    expect(renderHook(() => useLoadingCatalog()).result.current).toBeDefined();
  });

  it("names what the query names, each offered where it is picked", () => {
    const { attributes } = toLoadingCatalog(UNREAD, QUERY);
    const offered = attributes.map((attribute) => [
      attribute.name,
      attribute.parents[0]?.slug,
      (
        ["isFilterable", "isGroupable", "isSelectable", "isSortable"] as const
      ).filter((flag) => attribute[flag]),
      attribute.valueType,
    ]);

    expect(offered).toStrictEqual([
      ["Selected", undefined, [], undefined],
      ["Event type", "root-named", ["isGroupable", "isSelectable"], undefined],
      ["Body", "root-named", ["isGroupable"], undefined],
      ["Start", "root-named", ["isSortable"], undefined],
      ["Body", "root-named", ["isFilterable"], "CATEGORY"],
      ["Hour", "root-named", ["isFilterable"], "NUMBER"],
      ["Day", "root-named", ["isFilterable"], "DATE"],
      ["Text", "root-named", ["isFilterable"], "TEXT"],
      ["Mars", "body", [], undefined],
      ["Venus", "body", [], undefined],
    ]);
  });

  it("knows every slug the query names, so none is refused meanwhile", () => {
    const { findUnknownSlug } = renderHook(() => useQuerySlices()).result
      .current;
    const catalog = toLoadingCatalog(UNREAD, QUERY);

    expect(findUnknownSlug(catalog, QUERY)).toBeUndefined();
    expect(catalog.isLoading).toBe(true);
    expect(catalog.metrics).toStrictEqual([
      { name: "Total duration", slug: "total-duration" },
    ]);
    expect(catalog.views).toStrictEqual([
      { name: "Perfect family", slug: "perfect-family" },
    ]);
  });

  it("searches as the link does, and has no box where the catalog has none", () => {
    expect(toLoadingCatalog(UNREAD, QUERY).search).toMatchObject([
      { field: "text", operator: "CONTAINS" },
    ]);
    expect(toLoadingCatalog(UNREAD, {}).search).toStrictEqual([]);
    expect(
      toLoadingCatalog({ ...UNREAD, search: undefined }, QUERY).search,
    ).toBeUndefined();
  });

  it("searches by no pick that joined the search", () => {
    const picked = {
      either: SEARCH_EITHER,
      field: "gender",
      operator: "IS" as const,
      values: ["feminine"],
    };
    const rules = [picked, ...(QUERY.filtering?.rules ?? [])];

    expect(
      toLoadingCatalog(UNREAD, { filtering: { rules } }).search,
    ).toMatchObject([{ field: "text" }]);
  });

  it("leaves a page's own views alone", () => {
    const views = [{ name: "All", slug: "all" }];

    expect(toLoadingCatalog({ ...UNREAD, views }, QUERY).views).toBe(views);
  });

  it("offers no attribute for a query that names none", () => {
    expect(toLoadingCatalog(UNREAD, {}).attributes).toStrictEqual([]);
  });
});
