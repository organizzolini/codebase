import { renderHook } from "@testing-library/react";
import { HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { serveGraphqlApi } from "@codebase/interface/testing";

import { readApiQuery } from "../../../../../testing/api/api-query";
import { enumerransApi } from "../../../../../testing/api/enumerrans-api";
import { serveNumbersApi } from "../../../../../testing/api/numbers-api";
import { CATALOG } from "../../../../../testing/numbers-catalog";
import {
  FacetDocument,
  NumbersDocument,
} from "../../../../graphql/generated/operations";
import { VIEWS } from "../../numbers-page.constants";

import { useNumbersReads } from "./use-numbers-reads";

import type { QueryState } from "@codebase/presentation";

const { readFacet, readRows } = renderHook(() => useNumbersReads()).result
  .current;

describe(useNumbersReads, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useNumbersReads());

    expect(result.current).toStrictEqual({
      readFacet: expect.any(Function) as unknown,
      readRows: expect.any(Function) as unknown,
    });
  });

  describe("toApiQuery", () => {
    const state: QueryState = {
      display: ["compact"],
      grouping: { facets: ["parity"] },
      layout: "table",
    };

    it("drops the layout and display, and names no path for the top", async () => {
      await expect(readApiQuery([], state, [])).resolves.toStrictEqual({
        grouping: { facets: ["parity"] },
        pagination: { page: 1, size: 50 },
      });
    });

    it("leaves the metrics out of the selection, which headings ask for apart", async () => {
      const selecting = { attributes: ["ds"], metrics: ["mean"] };

      await expect(
        readApiQuery([], { ...state, selecting }, []).then(
          (sent) => sent.selecting,
        ),
      ).resolves.toStrictEqual({
        attributes: ["ds"],
      });
    });

    it("carries the path of the heading opened", async () => {
      await expect(
        readApiQuery([], state, ["parity/even"]).then((sent) => sent.path),
      ).resolves.toStrictEqual(["parity/even"]);
    });
  });

  describe("a view's link", () => {
    const link: QueryState = { display: [], layout: "list" };
    const pagination = { page: 1, size: 50 };
    const count = { field: "count", order: "DESCENDING" };

    it.each([
      [
        "perfect-family",
        {
          grouping: { facets: ["perfection-type"] },
          sorting: { facets: [count] },
        },
      ],
      [
        "aliquot-fates",
        { grouping: { facets: ["aliquot-fate", "aliquot-length-by-10"] } },
      ],
    ])(
      "asks the API for what %s sets, never for the view",
      async (view, sets) => {
        await expect(
          readApiQuery(VIEWS, { ...link, viewing: { view } }, []),
        ).resolves.toStrictEqual({ ...sets, pagination });
      },
    );

    it("keeps the link's own grouping and sort, a removed one too", async () => {
      const state: QueryState = {
        ...link,
        grouping: { facets: ["parity"] },
        sorting: { facets: [] },
        viewing: { view: "perfect-family" },
      };

      await expect(readApiQuery(VIEWS, state, [])).resolves.toStrictEqual({
        grouping: { facets: ["parity"] },
        pagination,
        sorting: { facets: [] },
      });
    });

    it("takes a view's selection where the link names none", async () => {
      const viewing = { view: "digit-sums" };

      await expect(
        readApiQuery(CATALOG.views, { ...link, viewing }, []).then(
          (sent) => sent.selecting,
        ),
      ).resolves.toStrictEqual({ attributes: ["digit-sum"] });
    });
  });

  describe("the reads of the results", () => {
    const query: QueryState = {
      display: [],
      layout: "list",
      selecting: { attributes: ["digit-sum"], metrics: ["mean-digit-sum"] },
    };

    it("reads a facet's headings with the metrics selected", async () => {
      const api = serveNumbersApi();

      const { headings, total } = await readFacet([], {
        path: [],
        query: { ...query, grouping: { facets: ["parity"] } },
      });

      expect(headings.map(({ name }) => name)).toStrictEqual(["even", "odd"]);
      expect(total).toBe(2);
      expect(api.facetRequests[0]?.metrics).toStrictEqual(["mean-digit-sum"]);
    });

    it("reads none where the API answers with the other kind", async () => {
      const none = {
        groups: null,
        numbers: null,
        pageInfo: { page: 1, size: 50, total: 4 },
      };
      serveGraphqlApi(
        enumerransApi.query(FacetDocument, () =>
          HttpResponse.json({ data: { numbers: none } }),
        ),
        enumerransApi.query(NumbersDocument, () =>
          HttpResponse.json({ data: { numbers: none } }),
        ),
      );
      const asked = { path: [], query };

      await expect(readFacet([], asked)).resolves.toStrictEqual({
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
});
