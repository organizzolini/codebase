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

import type { QueryInput } from "../../../../graphql/generated/operations";
import type { QueryState } from "@codebase/presentation";

const { readLevel, readRows } = renderHook(() => useMeandersReads()).result
  .current;

/** The API's query for a page, as the API receives it. */
const toApiQuery = async (
  state: QueryState,
  path: readonly string[],
): Promise<QueryInput> => {
  let sent: unknown;
  serveGraphqlApi(
    meanderawApi.query(MeanderRowsDocument, ({ variables }) => {
      sent = variables.query;

      return HttpResponse.json({
        data: { meanders: { meanders: null, pageInfo: { total: 0 } } },
      });
    }),
  );
  await readRows(state, path);

  return z.custom<QueryInput>().parse(sent);
};

describe(useMeandersReads, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMeandersReads());

    expect(result.current).toStrictEqual({
      readLevel: expect.any(Function) as unknown,
      readRows: expect.any(Function) as unknown,
    });
  });

  describe("toApiQuery", () => {
    it("sends a grouping's levels, and the path where one is opened", async () => {
      const state = {
        display: [],
        grouping: { levels: ["density"] },
        layout: "list",
      };

      await expect(
        toApiQuery(state, []).then((sent) => sent.grouping),
      ).resolves.toStrictEqual(state.grouping);
      await expect(
        toApiQuery(state, ["density/0-125"]).then((sent) => sent.path),
      ).resolves.toStrictEqual(["density/0-125"]);
    });
    it("never sends viewing, nor a slice with no levels", async () => {
      await expect(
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
      ).resolves.toStrictEqual({ pagination: { page: 1, size: 50 } });
    });

    it("names the opened heading's path", async () => {
      await expect(
        toApiQuery(
          {
            display: [],
            grouping: { levels: ["pattern"] },
            layout: "list",
          },
          ["pattern/arcade"],
        ),
      ).resolves.toStrictEqual({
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
