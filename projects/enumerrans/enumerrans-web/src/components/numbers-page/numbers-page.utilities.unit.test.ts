import { HttpResponse } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";

import { serveGraphqlApi } from "@codebase/interface/testing";
import { ApiError, createQueryClient } from "@codebase/presentation";

import { enumerransApi } from "../../../testing/api/enumerrans-api";
import { serveNumbersApi } from "../../../testing/api/numbers-api";
import {
  CatalogDocument,
  LevelDocument,
} from "../../graphql/generated/operations";

import { queryApi } from "./numbers-page.constants";
import {
  describeFailure,
  orderFields,
  readFilterOptions,
  readLevel,
  readLimits,
  readRows,
  toApiQuery,
  toFilterSlug,
  validateNumbersSearch,
} from "./numbers-page.utilities";

import type { QueryState } from "@codebase/presentation";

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
        new ApiError("No slug.", "NOT_FOUND", 200),
      );
    });
  });

  describe(readLimits, () => {
    afterEach(() => {
      vi.restoreAllMocks();
    });

    it("asks once for limits it can do without", async () => {
      const request = vi
        .spyOn(globalThis, "fetch")
        .mockRejectedValue(new TypeError("fetch failed"));

      await expect(readLimits(createQueryClient())).resolves.toBeUndefined();
      expect(request).toHaveBeenCalledTimes(1);
    });
  });

  describe(describeFailure, () => {
    it("retitles only what the API did not find", () => {
      expect(describeFailure(new ApiError("Gone.", "NOT_FOUND"))).toMatchObject(
        { title: "Not found" },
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

    it("carries a range turned outside from the link to the API", () => {
      const condition = {
        field: "digit-sum",
        operator: "BETWEEN",
        values: ["3", "5"],
      };
      const rule = { ...condition, negated: true };
      const search = validateNumbersSearch({
        filtering: { rules: [rule] },
      });

      expect(search.filtering).toStrictEqual({ rules: [rule] });
      expect(toApiQuery(search, []).filtering).toStrictEqual({
        root: { and: [{ not: { condition } }] },
      });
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
