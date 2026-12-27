import { renderHook } from "@testing-library/react";
import { HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { serveGraphqlApi } from "@codebase/interface/testing";

import { meanderawApi } from "../../../../../testing/meanderaw-api";
import {
  LevelDocument,
  MeanderRowsDocument,
} from "../../../../graphql/generated/operations";

import { useMeandersReads } from "./use-meanders-reads";

const { readLevel, readRows, toApiQuery } = renderHook(() => useMeandersReads())
  .result.current;

describe(useMeandersReads, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMeandersReads());

    expect(result.current).toStrictEqual({
      readLevel: expect.any(Function) as unknown,
      readRows: expect.any(Function) as unknown,
      toApiQuery: expect.any(Function) as unknown,
    });
  });

  describe(toApiQuery, () => {
    it("sends a grouping's levels, and the path where one is opened", () => {
      const state = {
        display: [],
        grouping: { levels: ["density"] },
        layout: "list",
      };

      expect(toApiQuery(state, []).grouping).toStrictEqual(state.grouping);
      expect(toApiQuery(state, ["density/0-125"]).path).toStrictEqual([
        "density/0-125",
      ]);
    });
  });

  describe(toApiQuery, () => {
    it("never sends viewing, nor a slice with no levels", () => {
      expect(
        toApiQuery(
          {
            display: ["repeats-3"],
            grouping: { levels: [] },
            layout: "table",
            sorting: { levels: [] },
            viewing: { view: "arcade" },
          },
          [],
        ),
      ).toStrictEqual({ pagination: { page: 1, size: 50 } });
    });

    it("names the opened heading's path", () => {
      expect(
        toApiQuery(
          {
            display: [],
            grouping: { levels: ["pattern"] },
            layout: "list",
          },
          ["pattern/arcade"],
        ),
      ).toStrictEqual({
        grouping: { levels: ["pattern"] },
        pagination: { page: 1, size: 50 },
        path: ["pattern/arcade"],
      });
    });
  });

  describe("answers holding nothing", () => {
    const query = { display: [], layout: "list" } as const;

    it("reads no groups as no headings", async () => {
      serveGraphqlApi(
        meanderawApi.query(LevelDocument, () =>
          HttpResponse.json({ data: { meanders: { groups: null } } }),
        ),
      );

      await expect(readLevel(query, [])).resolves.toStrictEqual({
        headings: [],
        total: 0,
      });
    });

    it("reads no meanders as no rows", async () => {
      serveGraphqlApi(
        meanderawApi.query(MeanderRowsDocument, () =>
          HttpResponse.json({
            data: { meanders: { meanders: null, pageInfo: { total: 0 } } },
          }),
        ),
      );

      await expect(readRows(query, [])).resolves.toStrictEqual({
        rows: [],
        total: 0,
      });
    });
  });
});
