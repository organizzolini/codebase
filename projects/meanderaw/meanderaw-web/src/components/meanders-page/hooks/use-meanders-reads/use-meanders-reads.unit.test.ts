import { renderHook } from "@testing-library/react";
import { HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import * as z from "zod/mini";

import { serveGraphqlApi } from "@codebase/interface/testing";

import { meanderawApi } from "../../../../../testing/meanderaw-api";
import {
  LevelDocument,
  MeanderRowsDocument,
} from "../../../../graphql/generated/operations";

import { useMeandersReads } from "./use-meanders-reads";

import type { MeanderRowsQueryVariables } from "../../../../graphql/generated/operations";
import type { QueryState } from "@codebase/presentation";

const { readLevel, readRows } = renderHook(() => useMeandersReads()).result
  .current;

/** The variables of a page's read, as the API receives them. */
const readVariables = async (
  state: QueryState,
  path: readonly string[],
): Promise<MeanderRowsQueryVariables> => {
  let sent: unknown;
  serveGraphqlApi(
    meanderawApi.query(MeanderRowsDocument, ({ variables }) => {
      sent = variables;

      return HttpResponse.json({
        data: { meandersByPath: [{ meanders: null, pageInfo: { total: 0 } }] },
      });
    }),
  );
  await readRows(state, path);

  return z.custom<MeanderRowsQueryVariables>().parse(sent);
};

describe(useMeandersReads, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMeandersReads());

    expect(result.current).toStrictEqual({
      readLevel: expect.any(Function) as unknown,
      readRows: expect.any(Function) as unknown,
    });
  });

  describe("the variables sent", () => {
    it("sends a grouping's levels, and the path where one is opened", async () => {
      const state = {
        display: [],
        grouping: { levels: ["density"] },
        layout: "list",
      };

      await expect(
        readVariables(state, []).then(({ query }) => query.grouping),
      ).resolves.toStrictEqual(state.grouping);
      await expect(
        readVariables(state, ["density/0-125"]).then(({ paths }) => paths),
      ).resolves.toStrictEqual([["density/0-125"]]);
    });
    it("never sends viewing, nor a slice with no levels", async () => {
      await expect(
        readVariables(
          {
            display: ["repeats-3"],
            grouping: { levels: [] },
            layout: "table",
            sorting: { levels: [] },
            viewing: { view: "arcade" },
          },
          [],
        ),
      ).resolves.toStrictEqual({
        paths: [[]],
        query: { pagination: { page: 1, size: 50 } },
      });
    });

    it("names the opened heading's path", async () => {
      await expect(
        readVariables(
          {
            display: [],
            grouping: { levels: ["pattern"] },
            layout: "list",
          },
          ["pattern/arcade"],
        ),
      ).resolves.toStrictEqual({
        paths: [["pattern/arcade"]],
        query: {
          grouping: { levels: ["pattern"] },
          pagination: { page: 1, size: 50 },
        },
      });
    });
  });

  describe("answers holding nothing", () => {
    const query = { display: [], layout: "list" } as const;

    it("reads no groups as no headings", async () => {
      serveGraphqlApi(
        meanderawApi.query(LevelDocument, () =>
          HttpResponse.json({ data: { meandersByPath: [{ groups: null }] } }),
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
            data: {
              meandersByPath: [{ meanders: null, pageInfo: { total: 0 } }],
            },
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
