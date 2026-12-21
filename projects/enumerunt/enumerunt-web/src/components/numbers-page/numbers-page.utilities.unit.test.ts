import { afterEach, describe, expect, it, vi } from "vitest";

import { CatalogDocument } from "../../graphql/generated/operations";

import { ApiError } from "./numbers-page.constants";
import {
  queryApi,
  toApiQuery,
  toQueryCatalog,
  validateNumbersSearch,
} from "./numbers-page.utilities";

import type { QueryState } from "@codebase/presentation";

/** Answers the next fetch with a body. */
function answerWith(body: unknown): void {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json(body));
}

describe("numbers-page utilities", () => {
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

    it("throws the first error with its code", async () => {
      answerWith({
        errors: [{ extensions: { code: "NOT_FOUND" }, message: "No slug." }],
      });

      await expect(queryApi(CatalogDocument, {})).rejects.toStrictEqual(
        new ApiError("No slug.", "NOT_FOUND"),
      );
    });
  });

  describe(toApiQuery, () => {
    const state: QueryState = {
      display: ["mean"],
      grouping: { levels: ["parity"] },
      layout: "table",
    };

    it("drops the layout and display, and names no path for the top", () => {
      expect(toApiQuery(state, [])).toStrictEqual({
        grouping: { levels: ["parity"] },
        pagination: { page: 1, size: 50 },
      });
    });

    it("carries the path of the heading opened", () => {
      expect(toApiQuery(state, ["parity/even"]).path).toStrictEqual([
        "parity/even",
      ]);
    });
  });

  describe(toQueryCatalog, () => {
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
      expect(catalog.groups[0]?.note).toBe("Even or odd");
      expect(catalog.displays[0]?.links).toStrictEqual([]);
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
          root: {
            and: [
              { filter: "parity/even" },
              { not: { or: [{ range: { end: 9, field: "digit-sum" } }] } },
            ],
          },
        },
        layout: "table",
        pagination: { page: 2, size: 25 },
        selecting: { fields: ["digit-sum"], tags: ["prime"] },
        sorting: { levels: [{ direction: "DESCENDING", slug: "digit-sum" }] },
        viewing: { view: "by-parity" },
      };

      expect(validateNumbersSearch(search)).toStrictEqual(search);
    });
  });
});
