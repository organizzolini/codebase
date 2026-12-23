import { afterEach, describe, expect, it, vi } from "vitest";

import { CatalogDocument } from "../../graphql/generated/operations";

import { ApiError } from "./numbers-page.constants";
import {
  findUnknownSlug,
  formatValue,
  orderFields,
  queryApi,
  toApiQuery,
  toBusyClassName,
  toChosen,
  toColumns,
  toError,
  toGroupName,
  toLevelEnd,
  toQueryCatalog,
  toQueryDefaults,
  validateNumbersSearch,
} from "./numbers-page.utilities";

import type { QueryState } from "@codebase/presentation";

const EMPTY = { attributes: [], displays: [], layouts: [], views: [] };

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

  describe(toError, () => {
    it("keeps an error and wraps what is not one", () => {
      const error = new Error("Down.");

      expect(toError(error)).toBe(error);
      expect(toError("offline").message).toBe("offline");
    });
  });

  it("names a metric the catalog lacks, and none it holds", () => {
    const catalog = { ...EMPTY, metrics: [{ name: "Mean", slug: "mean" }] };
    const find = (metric: string): string | undefined =>
      findUnknownSlug(catalog, {
        display: [],
        layout: "list",
        selecting: { attributes: [], metrics: [metric] },
      })?.message;

    expect(find("gone")).toBe("No metric is named gone.");
    expect(find("mean")).toBeUndefined();
  });

  describe(toGroupName, () => {
    const catalog = {
      ...EMPTY,
      attributes: [{ name: "Parity", slug: "parity", strips: [] }],
    };

    it("names a group of the catalog, or falls back to its slug", () => {
      expect(toGroupName(catalog, "parity")).toBe("Parity");
      expect(toGroupName(catalog, "size")).toBe("size");
    });
  });

  describe(toApiQuery, () => {
    const state: QueryState = {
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
      const selecting = { attributes: ["ds"], metrics: ["mean"] };

      expect(toApiQuery({ ...state, selecting }, []).selecting).toStrictEqual({
        attributes: ["ds"],
      });
    });

    it("carries the path of the heading opened", () => {
      expect(toApiQuery(state, ["parity/even"]).path).toStrictEqual([
        "parity/even",
      ]);
    });
  });

  it("takes a view's own selection over the default", () => {
    const selecting = { attributes: ["ds"] };
    const catalog = {
      ...EMPTY,
      groups: [],
      views: [{ grouping: ["p"], name: "V", selecting, slug: "v" }],
    };
    const value = { display: [], layout: "list" };

    expect(
      toQueryDefaults(catalog, { ...value, viewing: { view: "v" } }),
    ).toStrictEqual({ depth: 1, selecting, sorting: undefined });
    expect(toQueryDefaults(catalog, value).selecting.attributes).toStrictEqual([
      "divisor-count",
      "divisor-sum",
      "aliquot-sum",
    ]);
  });

  describe(toChosen, () => {
    const defaults = {
      selecting: { attributes: ["ds"] },
      sorting: {
        levels: [{ direction: "DESCENDING" as const, slug: "count" }],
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
        selecting: { attributes: [] },
        sorting: { levels: [{ direction: "ASCENDING" as const, slug: "ds" }] },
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
    const empty = {
      attributes: [],
      fields: [],
      groups: [],
      metrics: [],
      tags: [],
      views: [],
    };
    const attribute = {
      isDiscrete: false,
      isNumeric: false,
      note: "",
    };

    it("carries what a view selects, fields before tags", () => {
      const selecting = { fields: ["ds"], tags: ["prime"] };
      const view = { grouping: ["p"], name: "V", note: "", slug: "v" };
      const catalog = toQueryCatalog({
        ...empty,
        views: [{ ...view, selecting, sorting: null }],
      });

      expect(catalog.views[0]?.selecting).toStrictEqual({
        attributes: ["ds", "prime"],
      });
    });

    it("links the OEIS sequences and leaves out an empty note", () => {
      const catalog = toQueryCatalog({
        ...empty,
        attributes: [
          {
            ...attribute,
            isNumeric: true,
            name: "Digit sum",
            slug: "ds",
            strips: ["FILTER", "SELECT", "SORT"],
          },
        ],
        fields: [
          { name: "Digit sum", note: "", oeis: ["A007953"], slug: "ds" },
        ],
        metrics: [{ name: "Mean", note: "", slug: "mean" }],
      });

      expect(catalog.attributes).toStrictEqual([
        {
          continuous: { kind: "number" },
          links: [{ href: "https://oeis.org/A007953", label: "A007953" }],
          name: "Digit sum",
          note: undefined,
          select: { heading: "Fields" },
          slug: "ds",
          strips: ["filter", "select", "sort"],
        },
      ]);
      expect(catalog.exclusiveSorts).toStrictEqual([["value", "ds"]]);
      expect(catalog.sorts?.map((sort) => sort.slug)).toStrictEqual([
        "count",
        "value",
      ]);
      expect(catalog.displays).toStrictEqual([]);
      expect(catalog.metrics?.map((metric) => metric.name)).toStrictEqual([
        "Mean",
      ]);
      expect(catalog.layouts.map((layout) => layout.slug)).toStrictEqual([
        "list",
        "table",
      ]);
    });

    it("lists a tagged group once, selected as its tag reads and orders", () => {
      const group = {
        ...attribute,
        isDiscrete: true,
        strips: ["FILTER" as const, "GROUP" as const, "SELECT" as const],
      };
      const selected = { ...attribute, strips: ["SELECT" as const] };
      const catalog = toQueryCatalog({
        ...empty,
        attributes: [
          { ...group, name: "Kind", note: "Group kind", slug: "kind" },
          { ...group, name: "Fate", note: "Same fate", slug: "fate" },
          { ...group, name: "Tens", slug: "tens", strips: ["GROUP"] },
          {
            ...selected,
            isNumeric: true,
            name: "Sum",
            slug: "sum",
          },
          { ...selected, name: "Odd", slug: "odd" },
        ],
        groups: [
          { name: "Kind", note: "Group kind", oeis: [], slug: "kind" },
          { name: "Fate", note: "Same fate", oeis: [], slug: "fate" },
          { name: "Tens", note: "", oeis: [], slug: "tens" },
        ],
        tags: [
          { name: "Fate", note: "Same fate", oeis: [], slug: "fate" },
          { name: "Odd", note: "", oeis: ["A005408"], slug: "odd" },
          { name: "Kind", note: "Tag kind", oeis: [], slug: "kind" },
        ],
      });

      // Grouped tags take the groups' order, which the group strip keeps.
      expect(
        catalog.attributes.map(({ select, slug }) => [slug, select]),
      ).toStrictEqual([
        ["sum", { heading: "Fields" }],
        ["kind", { heading: "Tags", note: "Tag kind" }],
        ["odd", { heading: "Tags" }],
        ["fate", { heading: "Tags" }],
        ["tens", undefined],
      ]);
      expect(catalog.attributes[1]?.note).toBe("Group kind");
      expect(catalog.attributes[2]?.links?.[0]?.label).toBe("A005408");
    });
  });

  it("splits a selection into field columns and tags, unknowns as fields", () => {
    const attributes = [
      {
        name: "Prime",
        select: { heading: "Tags" },
        slug: "prime",
        strips: ["select" as const],
      },
      {
        name: "Sum",
        select: { heading: "Fields" },
        slug: "sum",
        strips: ["select" as const],
      },
    ];

    expect(
      toColumns(
        { ...EMPTY, attributes },
        { attributes: ["prime", "gone", "sum"] },
      ),
    ).toStrictEqual({ fields: ["gone", "sum"], tags: ["prime"] });
  });

  it("checks a filter against what filters, a level against what groups", () => {
    const catalog = {
      ...EMPTY,
      attributes: [
        { name: "Narrow", slug: "narrow", strips: ["filter" as const] },
        { name: "Nest", slug: "nest", strips: ["group" as const] },
      ],
    };
    const find = (filtered: string, level: string): string | undefined =>
      findUnknownSlug(catalog, {
        display: [],
        filtering: {
          rules: [{ field: filtered, operator: "IS", values: ["a"] }],
        },
        grouping: { levels: [level] },
        layout: "list",
      })?.message;

    expect(find("narrow", "nest")).toBeUndefined();
    expect(find("nest", "nest")).toBe("No group is named nest.");
    expect(find("narrow", "narrow")).toBe("No group is named narrow.");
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
            {
              field: "parity",
              negated: true,
              operator: "IS",
              values: ["even"],
            },
            { field: "digit-sum", operator: "BETWEEN", values: ["", "9"] },
          ],
        },
        grouping: { filters: ["parity/even"], levels: ["parity"] },
        layout: "table",
        pagination: { page: 2, size: 25 },
        selecting: { attributes: ["digit-sum", "prime"] },
        sorting: { levels: [{ direction: "DESCENDING", slug: "digit-sum" }] },
        viewing: { view: "by-parity" },
      };

      expect(validateNumbersSearch(search)).toStrictEqual(search);
    });

    it("drops the filters and selection of a link in the old shape", () => {
      const search = validateNumbersSearch({
        filtering: { rules: [{ field: "digit-sum", start: 1 }] },
        layout: "table",
        selecting: { fields: ["digit-sum"], tags: [] },
      });

      expect(search.filtering).toBeUndefined();
      expect(search.selecting).toBeUndefined();
      expect(search.layout).toBe("table");
    });

    it.each([
      ["one bound", ["4"]],
      ["three bounds", ["1", "2", "3"]],
      ["text", ["abc", ""]],
      ["a space", [" ", "4"]],
      ["an exponent", ["1e3", ""]],
      ["hexadecimal", ["0x10", ""]],
      ["a number too large", ["9".repeat(400), ""]],
    ])("drops a range of %s alone, keeping the rest", (_name, values) => {
      const kept = { field: "parity", operator: "IS", values: ["even"] };
      const search = validateNumbersSearch({
        filtering: {
          rules: [{ field: "digit-sum", operator: "BETWEEN", values }, kept],
        },
        layout: "table",
      });

      expect(search.filtering).toStrictEqual({ rules: [kept] });
      expect(search.layout).toBe("table");
    });

    it("keeps a range of plain decimals, either side open", () => {
      const rules = [
        { field: "digit-sum", operator: "BETWEEN", values: ["-4.5", ""] },
        { field: "digit-sum", operator: "BETWEEN", values: ["", "9"] },
      ];

      expect(
        validateNumbersSearch({ filtering: { rules } }).filtering,
      ).toStrictEqual({ rules });
    });

    it("keeps the latest field sort and the latest count sort of a link", () => {
      const search = validateNumbersSearch({
        sorting: {
          levels: [
            { direction: "ASCENDING", slug: "digit-sum" },
            { direction: "ASCENDING", slug: "count" },
            { direction: "DESCENDING", slug: "value" },
            { direction: "DESCENDING", slug: "count" },
          ],
        },
      });

      expect(search.sorting?.levels).toStrictEqual([
        { direction: "DESCENDING", slug: "value" },
        { direction: "DESCENDING", slug: "count" },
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
