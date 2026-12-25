import { readFileSync } from "node:fs";
import path from "node:path";

import { HttpResponse } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";

import { serveGraphqlApi } from "@codebase/interface/testing";
import { ApiError } from "@codebase/presentation";

import { enumerransApi } from "../../../testing/api/enumerrans-api";
import { serveNumbersApi } from "../../../testing/api/numbers-api";
import { CATALOG } from "../../../testing/numbers-catalog";
import {
  AttributesDocument,
  LevelDocument,
  NumbersDocument,
} from "../../graphql/generated/operations";

import { queryApi, VIEWS } from "./numbers-page.constants";
import {
  describeFailure,
  orderFields,
  readLevel,
  readRows,
  toApiQuery,
  validateNumbersSearch,
} from "./numbers-page.utilities";

import type { QueryState } from "@codebase/presentation";

/** Each attribute's strips, as enumerrans-api's snapshot test publishes them. */
const STRIPS = new Map(
  readFileSync(
    path.resolve(
      import.meta.dirname,
      "../../../../enumerrans-api/testing/attribute-strips.txt",
    ),
    "utf8",
  )
    .split("\n")
    .map((line) => {
      const [slug = "", ...strips] = line.split(" ");

      return [slug, strips] as const;
    }),
);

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
      answerWith({ data: { attributes: "found" } });

      await expect(queryApi(AttributesDocument, {})).resolves.toStrictEqual({
        attributes: "found",
      });
    });

    it("throws a clear error when the answer holds no data", async () => {
      answerWith({ data: null });

      await expect(queryApi(AttributesDocument, {})).rejects.toThrow(
        "The API answered without data.",
      );
    });

    it("throws the first error with its code", async () => {
      answerWith({
        errors: [{ extensions: { code: "NOT_FOUND" }, message: "No slug." }],
      });

      await expect(queryApi(AttributesDocument, {})).rejects.toStrictEqual(
        new ApiError("No slug.", "NOT_FOUND", 200),
      );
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
      expect(toApiQuery([], state, [])).toStrictEqual({
        grouping: { levels: ["parity"] },
        pagination: { page: 1, size: 50 },
      });
    });

    it("leaves the metrics out of the selection, which headings ask for apart", () => {
      const selecting = { attributes: ["ds"], metrics: ["mean"] };

      expect(
        toApiQuery([], { ...state, selecting }, []).selecting,
      ).toStrictEqual({
        attributes: ["ds"],
      });
    });

    it("carries the path of the heading opened", () => {
      expect(toApiQuery([], state, ["parity/even"]).path).toStrictEqual([
        "parity/even",
      ]);
    });
  });

  describe("a view's link", () => {
    const link: QueryState = { display: [], layout: "list" };
    const pagination = { page: 1, size: 50 };
    const count = { field: "count", order: "DESCENDING" };

    it.each([
      [
        "perfect-family",
        { grouping: { levels: ["perfection"] }, sorting: { levels: [count] } },
      ],
      [
        "aliquot-fates",
        { grouping: { levels: ["aliquot-fate", "aliquot-length-by-10"] } },
      ],
    ])("asks the API for what %s sets, never for the view", (view, sets) => {
      expect(
        toApiQuery(VIEWS, { ...link, viewing: { view } }, []),
      ).toStrictEqual({ ...sets, pagination });
    });

    it("keeps the link's own grouping and sort, a removed one too", () => {
      const state: QueryState = {
        ...link,
        grouping: { levels: ["parity"] },
        sorting: { levels: [] },
        viewing: { view: "perfect-family" },
      };

      expect(toApiQuery(VIEWS, state, [])).toStrictEqual({
        grouping: { levels: ["parity"] },
        pagination,
        sorting: { levels: [] },
      });
    });

    it("takes a view's selection where the link names none", () => {
      const viewing = { view: "digit-sums" };

      expect(
        toApiQuery(CATALOG.views, { ...link, viewing }, []).selecting,
      ).toStrictEqual({ attributes: ["digit-sum"] });
    });
  });

  describe("the real views", () => {
    it.each(VIEWS.map((view) => [view.slug, view] as const))(
      "%s names only attributes the API offers for that use",
      (_slug, view) => {
        const uses = [
          ...view.grouping.map((slug) => [slug, "group"] as const),
          ...(view.selecting?.attributes ?? []).map(
            (slug) => [slug, "select"] as const,
          ),
          // `count` sorts headings by their size, and is no attribute.
          ...(view.sorting?.levels ?? [])
            .filter(({ field }) => field !== "count")
            .map(({ field }) => [field, "sort"] as const),
        ];

        for (const [slug, strip] of uses) {
          expect(STRIPS.get(slug)).toContain(strip);
        }
      },
    );
  });

  describe("the reads of the results", () => {
    const query: QueryState = {
      display: [],
      layout: "list",
      selecting: { attributes: ["digit-sum"], metrics: ["mean-digit-sum"] },
    };

    it("reads a level's headings with the metrics selected", async () => {
      const api = serveNumbersApi();

      const { headings, total } = await readLevel([], {
        path: [],
        query: { ...query, grouping: { levels: ["parity"] } },
      });

      expect(headings.map(({ name }) => name)).toStrictEqual(["even", "odd"]);
      expect(total).toBe(2);
      expect(api.levelRequests[0]?.metrics).toStrictEqual(["mean-digit-sum"]);
    });

    it("reads none where the API answers with the other kind", async () => {
      const none = {
        groups: null,
        numbers: null,
        pageInfo: { page: 1, size: 50, total: 4 },
      };
      serveGraphqlApi(
        enumerransApi.query(LevelDocument, () =>
          HttpResponse.json({ data: { numbers: none } }),
        ),
        enumerransApi.query(NumbersDocument, () =>
          HttpResponse.json({ data: { numbers: none } }),
        ),
      );
      const asked = { path: [], query };

      await expect(readLevel([], asked)).resolves.toStrictEqual({
        headings: [],
        total: 0,
      });
      await expect(readRows([], asked)).resolves.toStrictEqual({
        rows: [],
        total: 4,
      });
    });

    it("reads the numbers at a path", async () => {
      const api = serveNumbersApi();

      const { rows } = await readRows([], { path: ["parity/odd"], query });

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
      expect(toApiQuery([], search, []).filtering).toStrictEqual({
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
