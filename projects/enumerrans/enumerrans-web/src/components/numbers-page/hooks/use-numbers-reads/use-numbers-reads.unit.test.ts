import { renderHook } from "@testing-library/react";
import { HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { serveGraphqlApi } from "@codebase/interface/testing";

import { enumerransApi } from "../../../../../testing/api/enumerrans-api";
import { serveNumbersApi } from "../../../../../testing/api/numbers-api";
import { CATALOG } from "../../../../../testing/numbers-catalog";
import {
  LevelDocument,
  NumbersDocument,
} from "../../../../graphql/generated/operations";
import { VIEWS } from "../../numbers-page.constants";

import { useNumbersReads } from "./use-numbers-reads";

import type { QueryState } from "@codebase/presentation";

const { readLevel, readRows, toApiQuery } = renderHook(() => useNumbersReads())
  .result.current;

describe(useNumbersReads, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useNumbersReads());

    expect(result.current).toStrictEqual({
      readLevel: expect.any(Function) as unknown,
      readRows: expect.any(Function) as unknown,
      toApiQuery: expect.any(Function) as unknown,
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
        {
          grouping: { levels: ["perfection-type"] },
          sorting: { levels: [count] },
        },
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
});
