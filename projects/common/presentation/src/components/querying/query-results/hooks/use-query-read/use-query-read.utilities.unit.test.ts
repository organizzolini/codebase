import { describe, expect, it, vi } from "vitest";

import { serveReads } from "../../query-results.fixtures";

import { toLevelOptions, toRowsOptions } from "./use-query-read.utilities";

import type { QueryState } from "../../../query-bar/query-bar.types";
import type { Item } from "../../query-results.fixtures";
import type { QueryResultsShared } from "../../query-results.types";
import type { QueryReadSettings } from "./use-query-read.types";

const VALUE: QueryState = {
  display: [],
  grouping: { levels: ["color"] },
  layout: "list",
};

/** The settings of a level or page of rows, over fake reads. */
function toRead(
  value: QueryState = VALUE,
  noun = "items",
): Pick<QueryResultsShared<Item>, "readLevel" | "readRows"> &
  QueryReadSettings {
  const { readLevel, readRows } = serveReads();

  return { noun, readLevel, readRows, value };
}

describe("use-query-read utilities", () => {
  describe.each([
    ["levels", toLevelOptions],
    ["rows", toRowsOptions],
  ] as const)("a key of %s", (kind, toOptions) => {
    const { queryKey } = toOptions(toRead(), []);

    it("starts with the noun and the kind", () => {
      expect(queryKey.slice(0, 2)).toStrictEqual(["items", kind]);
      expect(toOptions(toRead(VALUE, "lemmas"), []).queryKey).not.toStrictEqual(
        queryKey,
      );
    });

    it("is the same for what no request holds, in any order", () => {
      const other: QueryState = {
        display: ["large"],
        folded: ["select"],
        grouping: { levels: ["color"] },
        layout: "table",
        open: { "color/red": 2 },
      };

      expect(toOptions(toRead(other), []).queryKey).toStrictEqual(queryKey);
    });

    it.each<[string, Partial<QueryState>, readonly string[]]>([
      ["another page", { pagination: { page: 2, size: 50 } }, []],
      ["another size", { pagination: { page: 1, size: 25 } }, []],
      ["another view", { viewing: { view: "other" } }, []],
      ["another path", {}, ["color/red"]],
    ])("differs for %s", (_what, change, path) => {
      expect(
        toOptions(toRead({ ...VALUE, ...change }), path).queryKey,
      ).not.toStrictEqual(queryKey);
    });
  });

  it("keys headings, not rows, by the metrics selected", () => {
    const value = {
      ...VALUE,
      selecting: { attributes: [], metrics: ["mean"] },
    };
    const plain = { ...VALUE, selecting: { attributes: [] } };

    expect(toLevelOptions(toRead(value), []).queryKey).not.toStrictEqual(
      toLevelOptions(toRead(plain), []).queryKey,
    );
    expect(toRowsOptions(toRead(value), []).queryKey).toStrictEqual(
      toRowsOptions(toRead(plain), []).queryKey,
    );
  });

  it("reads the page of its path, by the catalog's size, with the signal", async () => {
    const reads = serveReads();
    const { signal } = new AbortController();
    const settings = { ...reads, noun: "items", pageSizes: [10], value: VALUE };

    await toLevelOptions(settings, []).queryFn({ signal });
    await toRowsOptions(settings, ["color/red"]).queryFn({ signal });

    expect(reads.levelRequests[0]).toMatchObject({
      path: [],
      query: { pagination: { page: 1, size: 10 } },
      signal,
    });
    expect(reads.rowRequests[0]).toMatchObject({
      path: ["color/red"],
      query: { pagination: { page: 1, size: 10 } },
      signal,
    });
  });

  it("hands a reader the signal and nothing else of the client's", async () => {
    const { signal } = new AbortController();
    const context = { meta: undefined, queryKey: ["items"], signal };
    const { readLevel, readRows } = serveReads();
    const settings = {
      ...toRead(),
      readLevel: vi.fn(readLevel),
      readRows: vi.fn(readRows),
    };

    await toLevelOptions(settings, []).queryFn(context);
    await toRowsOptions(settings, []).queryFn(context);

    expect(settings.readLevel.mock.calls[0]?.[2]).toStrictEqual({ signal });
    expect(settings.readRows.mock.calls[0]?.[2]).toStrictEqual({ signal });
  });
});
