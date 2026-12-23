import { HttpResponse } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";

import { serveGraphqlApi } from "@codebase/interface/testing";

import { enumerransApi } from "../../../testing/api/enumerrans-api";
import { serveNumbersApi } from "../../../testing/api/numbers-api";
import {
  CatalogDocument,
  LevelDocument,
} from "../../graphql/generated/operations";

import { ApiError } from "./numbers-page.constants";
import {
  describeFailure,
  orderFields,
  queryApi,
  readFilterOptions,
  readLevel,
  readRows,
  toApiQuery,
  toColumns,
  toFilterSlug,
  toQueryCatalog,
  toQueryDefaults,
  toShown,
  toTableColumns,
  toUnknownError,
  validateNumbersSearch,
} from "./numbers-page.utilities";

import type { QueryState } from "@codebase/presentation";

const EMPTY = { attributes: [], displays: [], layouts: [], views: [] };

/** Answers the next fetch with a body. */
function answerWith(body: unknown): void {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json(body));
}

describe("numbers-page utilities", () => {
  it("orders fields by the selection, and leaves them without one", () => {
    const fields = [{ slug: "a" }, { slug: "b" }];

    expect(orderFields(fields, ["b", "a"])).toStrictEqual([
      { slug: "b" },
      { slug: "a" },
    ]);
    expect(orderFields(fields, undefined)).toStrictEqual(fields);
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

  describe(describeFailure, () => {
    it("retitles only what the API did not find", () => {
      expect(describeFailure(new ApiError("Gone.", "NOT_FOUND"))).toMatchObject(
        {
          title: "Not found",
        },
      );
      expect(
        describeFailure(new ApiError("Down.", "INTERNAL")),
      ).toBeUndefined();
      expect(describeFailure(new Error("Down."))).toBeUndefined();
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
    ).toStrictEqual({
      depth: 1,
      selecting,
      sorting: undefined,
    });
    expect(toQueryDefaults(catalog, value).selecting.attributes).toStrictEqual([
      "divisor-count",
      "divisor-sum",
      "aliquot-sum",
    ]);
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

    it("carries what a view selects, and nothing for one that selects none", () => {
      const selecting = { attributes: ["ds", "prime"] };
      const view = { grouping: ["p"], name: "V", note: "", slug: "v" };
      const catalog = toQueryCatalog({
        ...empty,
        views: [
          { ...view, selecting, sorting: null },
          { ...view, selecting: null, slug: "w", sorting: null },
        ],
      });

      expect(catalog.views.map((found) => found.selecting)).toStrictEqual([
        selecting,
        undefined,
      ]);
    });

    it("gives no note of its own for selecting a tag whose note is empty", () => {
      const catalog = toQueryCatalog({
        ...empty,
        attributes: [
          {
            ...attribute,
            name: "Prime",
            note: "Two divisors.",
            slug: "prime",
            strips: ["SELECT"],
          },
        ],
        tags: [{ name: "Prime", note: "", oeis: [], slug: "prime" }],
      });

      expect(catalog.attributes[0]?.select).toStrictEqual({ heading: "Tags" });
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
          { oeis: [], slug: "kind" },
          { oeis: [], slug: "fate" },
          { oeis: [], slug: "tens" },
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

  describe(toShown, () => {
    it("fills the defaults in where the reader chose nothing", () => {
      const sorting = {
        levels: [{ field: "count", order: "DESCENDING" as const }],
      };
      const views = [{ grouping: [], name: "V", slug: "v", sorting }];
      const value = { display: [], layout: "list", viewing: { view: "v" } };

      expect(toShown({ ...EMPTY, views }, value).shown).toStrictEqual({
        ...value,
        selecting: {
          attributes: ["divisor-count", "divisor-sum", "aliquot-sum"],
        },
        sorting,
      });
    });
  });

  describe(toTableColumns, () => {
    const catalog = {
      ...EMPTY,
      attributes: [{ name: "Sum", slug: "sum", strips: [] }],
    };

    it("heads the number, each field, and any tags once", () => {
      expect(
        toTableColumns(catalog, {
          fields: ["sum", "gone"],
          tags: ["prime", "odd"],
        }).map(({ name }) => name),
      ).toStrictEqual(["Number", "Sum", "gone", "Tags"]);
    });

    it("heads no tags when none are selected", () => {
      expect(toTableColumns(catalog, { fields: [], tags: [] })).toStrictEqual([
        { name: "Number", slug: "number" },
      ]);
    });
  });

  describe(toUnknownError, () => {
    it("answers for an unknown slug as the API does, and not for a known one", () => {
      const catalog = { ...EMPTY, metrics: [{ name: "Mean", slug: "mean" }] };
      const find = (metric: string): ApiError | undefined =>
        toUnknownError(catalog, {
          display: [],
          layout: "list",
          selecting: { attributes: [], metrics: [metric] },
        });

      expect(find("gone")).toStrictEqual(
        new ApiError("No metric is named gone.", "NOT_FOUND"),
      );
      expect(find("mean")).toBeUndefined();
    });

    it("names a relevance sort unknown, as nothing here scores a match", () => {
      expect(
        toUnknownError(EMPTY, {
          display: [],
          layout: "list",
          sorting: {
            levels: [{ field: "relevance", order: "DESCENDING" }],
          },
        }),
      ).toStrictEqual(
        new ApiError("No field is named relevance.", "NOT_FOUND"),
      );
    });
  });

  describe(readFilterOptions, () => {
    /** Answers each page of a group's level with headings of these references. */
    function servePages(
      pages: readonly (readonly string[])[],
      total: number,
    ): void {
      serveGraphqlApi(
        enumerransApi.query(LevelDocument, ({ variables }) => {
          const { page, size } = variables.query.pagination;
          const headings = (pages[page - 1] ?? []).map((filter) => ({
            count: 1,
            filter,
            metrics: [],
            name: filter.toUpperCase(),
            note: null,
          }));

          return HttpResponse.json({
            data: { level: { headings, pageInfo: { page, size, total } } },
          });
        }),
      );
    }

    it("reads every page of a group's headings as its options", async () => {
      const first = Array.from({ length: 100 }, (_, at) => `parity/a${at}`);
      servePages([first, ["parity/b"]], 101);

      const options = await readFilterOptions("parity");

      expect(options).toHaveLength(101);
      expect(options.at(-1)).toStrictEqual({
        name: "PARITY/B",
        note: undefined,
        slug: "b",
      });
    });

    it("throws for a heading of another group", async () => {
      servePages([["size/large"]], 1);

      await expect(readFilterOptions("parity")).rejects.toThrow(
        "The filter size/large is not one of parity.",
      );
    });

    it("throws rather than truncate a group it cannot read whole", async () => {
      servePages([], 5);

      await expect(readFilterOptions("parity")).rejects.toThrow(
        "The group parity holds more filters than can be read.",
      );
    });
  });

  describe(toFilterSlug, () => {
    it("takes what follows the first slash of the group's reference", () => {
      expect(toFilterSlug("size", "size/very-large")).toBe("very-large");
      expect(toFilterSlug("size", "size/a/b")).toBe("a/b");
    });

    it.each(["parity/even", "size"])("throws for the reference %s", (bad) => {
      expect(() => toFilterSlug("size", bad)).toThrow(
        `The filter ${bad} is not one of size.`,
      );
    });
  });

  describe("the reads of the results", () => {
    const query: QueryState = {
      display: [],
      layout: "list",
      selecting: { attributes: ["digit-sum"], metrics: ["mean-digit-sum"] },
    };

    it("reads a level's headings with the metrics selected", async () => {
      const api = serveNumbersApi();

      const { headings, total } = await readLevel(
        { ...query, grouping: { levels: ["parity"] } },
        [],
      );

      expect(headings.map(({ name }) => name)).toStrictEqual(["even", "odd"]);
      expect(total).toBe(2);
      expect(api.levelRequests[0]?.metrics).toStrictEqual(["mean-digit-sum"]);
    });

    it("reads the numbers at a path", async () => {
      const api = serveNumbersApi();

      const { rows } = await readRows(query, ["parity/odd"]);

      expect(rows.map(({ value }) => value)).toContain(2);
      expect(api.numbersRequests[0]?.query.path).toStrictEqual(["parity/odd"]);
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
        sorting: { levels: [{ field: "digit-sum", order: "DESCENDING" }] },
        viewing: { view: "by-parity" },
      };

      expect(validateNumbersSearch(search)).toStrictEqual(search);
    });

    it("carries a range turned outside from the link to the API", () => {
      const rule = {
        field: "digit-sum",
        negated: true,
        operator: "BETWEEN",
        values: ["3", "5"],
      };
      const search = validateNumbersSearch({
        filtering: { rules: [rule] },
      });

      expect(search.filtering).toStrictEqual({ rules: [rule] });
      expect(toApiQuery(search, []).filtering).toStrictEqual({
        root: {
          and: [
            {
              not: {
                condition: {
                  field: "digit-sum",
                  operator: "BETWEEN",
                  values: ["3", "5"],
                },
              },
            },
          ],
        },
      });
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
