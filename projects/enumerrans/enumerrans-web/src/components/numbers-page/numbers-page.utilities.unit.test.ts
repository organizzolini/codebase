import { HttpResponse } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";

import { serveGraphqlApi } from "@codebase/interface/testing";

import { enumerransApi } from "../../../testing/api/enumerrans-api";
import {
  CatalogDocument,
  LevelDocument,
} from "../../graphql/generated/operations";

import { ApiError } from "./numbers-page.constants";
import {
  findUnknownSlug,
  formatValue,
  orderFields,
  queryApi,
  readGroupFilters,
  toApiQuery,
  toBusyClassName,
  toChosen,
  toError,
  toFilterSlug,
  toGroupName,
  toLevelEnd,
  toQueryCatalog,
  toQueryDefaults,
  validateNumbersSearch,
} from "./numbers-page.utilities";

import type { NumbersState } from "./numbers-page.types";

const EMPTY = { displays: [], fields: [], layouts: [], tags: [], views: [] };

/** Answers the next fetch with a body. */
function answerWith(body: unknown): void {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json(body));
}

describe("numbers-page utilities", () => {
  it("pages a heading with more than a page, or past its first", () => {
    const level = {
      error: undefined,
      page: 1,
      path: ["a/b"],
      size: 50,
      total: 60,
    };
    const isPaged = (
      changes: Partial<Parameters<typeof toLevelEnd>[0]>,
    ): boolean => toLevelEnd({ ...level, ...changes }).isPaged;

    expect(isPaged({})).toBe(true);
    expect(isPaged({ total: 50 })).toBe(false);
    expect(isPaged({ page: 2, total: 50 })).toBe(true);
    expect(isPaged({ path: [] })).toBe(false);
    expect(isPaged({ total: undefined })).toBe(false);
  });

  it("gives a level a status until it holds rows", () => {
    const level = { error: undefined, page: 2, path: [], size: 50, total: 60 };

    expect(toLevelEnd(level)).toStrictEqual({
      hasStatus: false,
      isPaged: false,
      skipped: 50,
    });
    expect(toLevelEnd({ ...level, total: 50 }).hasStatus).toBe(true);
    expect(toLevelEnd({ ...level, total: undefined }).hasStatus).toBe(true);
    expect(toLevelEnd({ ...level, error: new Error("no") }).hasStatus).toBe(
      true,
    );
  });

  it("orders fields by the selection, and leaves them without one", () => {
    const fields = [{ slug: "a" }, { slug: "b" }];

    expect(orderFields(fields, ["b", "a"])).toStrictEqual([
      { slug: "b" },
      { slug: "a" },
    ]);
    expect(orderFields(fields, undefined)).toStrictEqual(fields);
  });

  it("dims what is busy, keeping its class name", () => {
    expect(toBusyClassName(true, "row")).toBe("row opacity-50");
    expect(toBusyClassName(true)).toBe("opacity-50");
    expect(toBusyClassName(false, "row")).toBe("row");
  });

  describe(formatValue, () => {
    it("rounds a decimal to four places and leaves a whole number alone", () => {
      expect(formatValue(4 / 3)).toBe("1.3333");
      expect(formatValue(6951.4158231220035)).toBe("6951.4158");
      expect(formatValue(1.5)).toBe("1.5");
      expect(formatValue(10_000)).toBe("10000");
    });

    it("draws a dash for a value that is not known", () => {
      expect(formatValue(null)).toBe("—");
      expect(formatValue(undefined)).toBe("—");
    });
  });

  describe(queryApi, () => {
    afterEach(() => {
      vi.restoreAllMocks();
    });

    it("returns the data of the answer", async () => {
      answerWith({ data: { catalog: "found" } });

      await expect(queryApi(CatalogDocument, {})).resolves.toStrictEqual({
        catalog: "found",
      });
    });

    it("throws a clear error when the answer holds no data", async () => {
      answerWith({ data: null });

      await expect(queryApi(CatalogDocument, {})).rejects.toThrow(
        "The API answered without data.",
      );
    });

    it("throws the first error with its code", async () => {
      answerWith({
        errors: [{ extensions: { code: "NOT_FOUND" }, message: "No slug." }],
      });

      await expect(queryApi(CatalogDocument, {})).rejects.toStrictEqual(
        new ApiError("No slug.", "NOT_FOUND"),
      );
    });
  });

  describe(readGroupFilters, () => {
    it("throws rather than truncate a group it cannot read whole", async () => {
      serveGraphqlApi(
        enumerransApi.query(LevelDocument, () =>
          HttpResponse.json({
            data: {
              level: {
                headings: [],
                pageInfo: { page: 1, size: 100, total: 5 },
              },
            },
          }),
        ),
      );

      await expect(readGroupFilters("parity")).rejects.toThrow(
        "The group parity holds more filters than can be read.",
      );
    });
  });

  describe(toFilterSlug, () => {
    it("takes what follows the first slash of the group's reference", () => {
      expect(toFilterSlug("size", "size/very-large")).toBe("very-large");
      expect(toFilterSlug("size", "size/a/b")).toBe("a/b");
    });

    it("throws for a reference of another group", () => {
      expect(() => toFilterSlug("size", "parity/even")).toThrow(
        "The filter parity/even is not one of size.",
      );
    });

    it("throws for a reference that names no slug", () => {
      expect(() => toFilterSlug("size", "size")).toThrow(
        "The filter size is not one of size.",
      );
    });
  });

  describe(toError, () => {
    it("keeps an error and wraps what is not one", () => {
      const error = new Error("Down.");

      expect(toError(error)).toBe(error);
      expect(toError("offline").message).toBe("offline");
    });
  });

  it("names a metric the catalog lacks, and none it holds", () => {
    const catalog = {
      ...EMPTY,
      groups: [],
      metrics: [{ name: "Mean", slug: "mean" }],
    };
    const find = (metric: string): string | undefined =>
      findUnknownSlug(catalog, {
        display: [],
        layout: "list",
        selecting: { fields: [], metrics: [metric], tags: [] },
      })?.message;

    expect(find("gone")).toBe("No metric is named gone.");
    expect(find("mean")).toBeUndefined();
  });

  describe(toGroupName, () => {
    const catalog = { groups: [{ name: "Parity", slug: "parity" }] };

    it("names a group of the catalog, or falls back to its slug", () => {
      expect(toGroupName({ ...EMPTY, ...catalog }, "parity")).toBe("Parity");
      expect(toGroupName({ ...EMPTY, ...catalog }, "size")).toBe("size");
    });
  });

  describe(toApiQuery, () => {
    const state: NumbersState = {
      display: ["compact"],
      grouping: { levels: ["parity"] },
      layout: "table",
    };

    it("drops the layout and display, and names no path for the top", () => {
      expect(toApiQuery(state, [])).toStrictEqual({
        grouping: { levels: ["parity"] },
        pagination: { page: 1, size: 50 },
      });
    });

    it("leaves the metrics out of the selection, which headings ask for apart", () => {
      const selecting = { fields: ["ds"], metrics: ["mean"], tags: [] };

      expect(toApiQuery({ ...state, selecting }, []).selecting).toStrictEqual({
        fields: ["ds"],
        tags: [],
      });
    });

    it("sends the group filters of a narrowed level, in their order", () => {
      const grouping = {
        filters: ["parity/even", "size/big", "parity/odd"],
        levels: ["parity", "size"],
      };

      expect(JSON.stringify(toApiQuery({ ...state, grouping }, []))).toBe(
        JSON.stringify({
          grouping,
          pagination: { page: 1, size: 50 },
        }),
      );
    });

    it("carries the path of the heading opened", () => {
      expect(toApiQuery(state, ["parity/even"]).path).toStrictEqual([
        "parity/even",
      ]);
    });
  });

  it("takes a view's own selection over the default", () => {
    const selecting = { fields: ["ds"], tags: [] };
    const catalog = {
      ...EMPTY,
      groups: [],
      views: [{ grouping: ["p"], name: "V", selecting, slug: "v" }],
    };
    const value = { display: [], layout: "list" };

    expect(
      toQueryDefaults(catalog, { ...value, viewing: { view: "v" } }),
    ).toStrictEqual({ depth: 1, selecting, sorting: undefined });
    expect(toQueryDefaults(catalog, value).selecting.fields).toStrictEqual([
      "divisor-count",
      "divisor-sum",
      "aliquot-sum",
    ]);
  });

  describe(toChosen, () => {
    const defaults = {
      selecting: { fields: ["ds"], tags: [] },
      sorting: {
        levels: [{ field: "count", order: "DESCENDING" as const }],
      },
    };
    const value = { display: [], layout: "list", viewing: { view: "v" } };
    const cleared = { ...value, sorting: { levels: [] } };

    it("leaves out the defaults a change comes back with", () => {
      expect(
        toChosen({ ...value, ...defaults }, value, defaults),
      ).toStrictEqual(value);
    });

    it("keeps what the reader chose", () => {
      const chosen = {
        ...value,
        selecting: { fields: [], tags: [] },
        sorting: { levels: [{ field: "ds", order: "ASCENDING" as const }] },
      };

      expect(toChosen(chosen, value, defaults)).toStrictEqual(chosen);
    });

    it("writes the removal of a view's sort, which its absence would restore", () => {
      const next = { ...value, selecting: defaults.selecting };

      expect(toChosen(next, value, defaults)).toStrictEqual(cleared);
      expect(toChosen(cleared, cleared, defaults).sorting).toStrictEqual({
        levels: [],
      });
    });

    it("forgets that removal once the view changes", () => {
      const next = {
        ...cleared,
        selecting: defaults.selecting,
        viewing: { view: "w" },
      };

      expect(toChosen(next, cleared, defaults)).toStrictEqual({
        ...value,
        viewing: { view: "w" },
      });
    });
  });

  describe(toQueryCatalog, () => {
    it("carries what a view selects", () => {
      const selecting = { fields: ["ds"], tags: [] };
      const view = { grouping: ["p"], name: "V", note: "", slug: "v" };
      const catalog = toQueryCatalog({
        fields: [],
        groups: [],
        metrics: [],
        tags: [],
        views: [{ ...view, selecting, sorting: null }],
      });

      expect(catalog.views[0]?.selecting).toStrictEqual(selecting);
    });

    it("links the OEIS sequences and leaves out an empty note", () => {
      const catalog = toQueryCatalog({
        fields: [
          { name: "Digit sum", note: "", oeis: ["A007953"], slug: "ds" },
        ],
        groups: [{ name: "Parity", note: "Even or odd", oeis: [], slug: "p" }],
        metrics: [{ name: "Mean", note: "", slug: "mean" }],
        tags: [],
        views: [],
      });

      expect(catalog.fields).toStrictEqual([
        {
          links: [{ href: "https://oeis.org/A007953", label: "A007953" }],
          name: "Digit sum",
          note: undefined,
          numeric: true,
          slug: "ds",
        },
      ]);
      expect(catalog.exclusiveSorts).toStrictEqual([["value", "ds"]]);
      expect(catalog.sorts?.map((sort) => sort.slug)).toStrictEqual([
        "count",
        "value",
      ]);
      expect(catalog.groups[0]?.note).toBe("Even or odd");
      expect(catalog.displays).toStrictEqual([]);
      expect(catalog.metrics?.map((metric) => metric.name)).toStrictEqual([
        "Mean",
      ]);
      expect(catalog.layouts.map((layout) => layout.slug)).toStrictEqual([
        "list",
        "table",
      ]);
    });
  });

  describe(validateNumbersSearch, () => {
    it("falls back to the defaults for a search that holds nothing valid", () => {
      const search = validateNumbersSearch({
        display: "mean",
        grouping: 3,
        layout: 5,
        pagination: { page: 0, size: 50 },
      });

      expect(search).toMatchObject({ display: [], layout: "list" });
      expect(search.grouping).toBeUndefined();
      expect(search.pagination).toBeUndefined();
    });

    it("keeps a valid query whole", () => {
      const search = {
        display: ["mean"],
        filtering: {
          rules: [
            { filters: ["even"], group: "parity", operator: "none" },
            { end: 9, field: "digit-sum" },
          ],
        },
        grouping: { filters: ["parity/even"], levels: ["parity"] },
        layout: "table",
        pagination: { page: 2, size: 25 },
        selecting: {
          fields: ["digit-sum"],
          metrics: ["mean"],
          tags: ["prime"],
        },
        sorting: { levels: [{ field: "digit-sum", order: "DESCENDING" }] },
        viewing: { view: "by-parity" },
      };

      expect(validateNumbersSearch(search)).toStrictEqual(search);
    });

    it("carries a range turned outside from the link to the API", () => {
      const rule = { end: 5, field: "digit-sum", outside: true, start: 3 };
      const search = validateNumbersSearch({
        filtering: { rules: [rule] },
      });

      expect(search.filtering).toStrictEqual({ rules: [rule] });
      expect(toApiQuery(search, []).filtering).toStrictEqual({
        root: {
          and: [{ not: { range: { end: 5, field: "digit-sum", start: 3 } } }],
        },
      });
    });

    it("keeps the latest field sort and the latest count sort of a link", () => {
      const search = validateNumbersSearch({
        sorting: {
          levels: [
            { field: "digit-sum", order: "ASCENDING" },
            { field: "count", order: "ASCENDING" },
            { field: "value", order: "DESCENDING" },
            { field: "count", order: "DESCENDING" },
          ],
        },
      });

      expect(search.sorting?.levels).toStrictEqual([
        { field: "value", order: "DESCENDING" },
        { field: "count", order: "DESCENDING" },
      ]);
    });

    it("keeps the first open paths of a link over the budget", () => {
      const keys = Array.from({ length: 500 }, (_, index) => `a/${index}`);
      const search = validateNumbersSearch({
        open: Object.fromEntries(keys.map((key) => [key, 1])),
      });
      const kept = Object.keys(search.open ?? {});

      expect(kept.length).toBeLessThan(500);
      expect(kept).toStrictEqual(keys.slice(0, kept.length));
    });
  });
});
