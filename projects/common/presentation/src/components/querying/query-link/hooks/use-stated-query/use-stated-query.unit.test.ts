import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useStatedQuery } from "./use-stated-query";

import type { QueryFilterRule } from "../../../query-bar/query-bar.types";
import type { StatedQueryDefaults } from "./use-stated-query.types";

const RULE: QueryFilterRule = {
  field: "body",
  operator: "IS",
  values: ["body_sun"],
};
const FILTERING = { rules: [RULE] };
const BY_NAME = { field: "name", order: "ASCENDING" as const };
const BY_SIZE = { field: "size", order: "DESCENDING" as const };
const DEFAULTS: StatedQueryDefaults<number> = {
  grouping: ["type"],
  pageSize: 100,
  sorting: [BY_NAME],
};
const { toColumnsQuery, toNamedParts, toStatedQuery, toTickedDisplay } =
  renderHook(() => useStatedQuery()).result.current;

describe(useStatedQuery, () => {
  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useStatedQuery());
    const first = result.current.toStatedQuery;

    rerender();

    expect(result.current.toStatedQuery).toBe(first);
  });

  describe("toColumnsQuery", () => {
    const COUNT = { ...BY_NAME, field: "count" };
    const defaults = {
      columns: ["name"],
      isKeptSort: (field: string) => field === "count",
      pageSize: 100,
    };

    it("keeps a shown column's sort, and one that needs no column", () => {
      const previous = {
        pagination: { page: 3, size: 25 },
        sorting: { levels: [BY_NAME, BY_SIZE, COUNT] },
      };

      expect(toColumnsQuery(previous, ["size"], defaults)).toStrictEqual({
        pagination: { page: 1, size: 25 },
        selecting: { attributes: ["size"] },
        sorting: { levels: [BY_SIZE, COUNT] },
      });
      expect(toColumnsQuery(previous, [], defaults).sorting).toStrictEqual({
        levels: [BY_NAME, COUNT],
      });
    });

    it("names no selection for the default columns, unless a metric is", () => {
      const selecting = { attributes: ["size"], metrics: ["count"] };

      expect(toColumnsQuery({}, ["name"], defaults)).toStrictEqual({
        pagination: undefined,
        selecting: undefined,
        sorting: undefined,
      });
      expect(
        toColumnsQuery({ selecting }, ["name"], defaults).selecting,
      ).toStrictEqual({ attributes: [], metrics: ["count"] });
    });
  });

  describe("toNamedParts", () => {
    it("leaves out what names nothing, a filter of no rules with it", () => {
      expect(
        toNamedParts({
          display: [],
          filtering: { rules: [] },
          grouping: undefined,
          layout: "table",
          selecting: undefined,
          sorting: undefined,
        }),
      ).toStrictEqual({ display: [], layout: "table" });
      expect(toNamedParts({ filtering: FILTERING })).toStrictEqual({
        filtering: FILTERING,
      });
    });
  });

  describe("toStatedQuery", () => {
    const previous = {
      filtering: FILTERING,
      pagination: { page: 3, size: 100 },
    };

    it("leaves out the defaults, and keeps the page where nothing changed", () => {
      expect(
        toStatedQuery(
          previous,
          {
            filtering: FILTERING,
            grouping: { levels: ["type"] },
            sorting: { levels: [BY_NAME] },
          },
          DEFAULTS,
        ),
      ).toStrictEqual({
        filtering: FILTERING,
        grouping: undefined,
        pagination: { page: 3, size: 100 },
        sorting: undefined,
      });
    });

    it.each([
      ["filter", { filtering: { rules: [] } }],
      ["grouping", { filtering: FILTERING, grouping: { levels: ["sign"] } }],
      ["sort", { filtering: FILTERING, sorting: { levels: [BY_SIZE] } }],
    ])("returns to the first page on a new %s", (_name, next) => {
      expect(
        toStatedQuery(previous, next, DEFAULTS).pagination,
      ).toBeUndefined();
    });
  });

  describe("toTickedDisplay", () => {
    const exclusive = new Set(["cards", "icons"]);

    it("keeps what the layout hides", () => {
      expect(
        toTickedDisplay({
          exclusive,
          linked: ["compare", "colors"],
          shown: ["colors"],
          ticked: ["emojis"],
        }),
      ).toStrictEqual(["compare", "emojis"]);
    });

    it("clears the other of an exclusive set as one is ticked", () => {
      expect(
        toTickedDisplay({
          exclusive,
          linked: ["icons", "colors"],
          shown: ["icons", "colors"],
          ticked: ["icons", "colors", "cards"],
        }),
      ).toStrictEqual(["colors", "cards"]);
    });
  });
});
