import { renderHook } from "@testing-library/react";
import { HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { serveGraphqlApi } from "@codebase/interface/testing";

import { readApiQuery } from "../../../../../testing/api/api-query";
import { enumerransApi } from "../../../../../testing/api/enumerrans-api";
import { serveNumbersApi } from "../../../../../testing/api/numbers-api";
import {
  FacetDocument,
  NumbersDocument,
} from "../../../../graphql/generated/operations";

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
      viewing: { view: "by-parity" },
    };

    it("drops the view, layout and display", async () => {
      await expect(readApiQuery(state)).resolves.toStrictEqual({
        grouping: { facets: ["parity"] },
        pagination: { page: 1, size: 50 },
      });
    });

    it("leaves the metrics out of the selection, which headings ask for apart", async () => {
      const selecting = { attributes: ["ds"], metrics: ["mean"] };

      await expect(
        readApiQuery({ ...state, selecting }).then((sent) => sent.selecting),
      ).resolves.toStrictEqual({
        attributes: ["ds"],
      });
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

      const { headings, total } = await readFacet({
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
          HttpResponse.json({ data: { numbersByPath: [none] } }),
        ),
        enumerransApi.query(NumbersDocument, () =>
          HttpResponse.json({ data: { numbersByPath: [none] } }),
        ),
      );
      const asked = { path: [], query };

      await expect(readFacet(asked)).resolves.toStrictEqual({
        headings: [],
        total: 0,
      });
      await expect(readRows(asked)).resolves.toStrictEqual({
        rows: [],
        total: 4,
      });
    });

    it("reads the numbers at a path", async () => {
      const api = serveNumbersApi();

      const { rows } = await readRows({ path: ["parity/odd"], query });

      expect(rows.map(({ value }) => value)).toContain(2);
      expect(api.numbersRequests[0]?.query.path).toStrictEqual(["parity/odd"]);
    });
  });
});
