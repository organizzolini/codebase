import { describe, expect, it } from "vitest";

import { toReadKeys, toReadResult } from "./query-read.utilities";

const QUERY = { display: [], layout: "list" };
const TURNED = { ...QUERY, pagination: { page: 2, size: 50 } };

describe("query-read utilities", () => {
  describe(toReadKeys, () => {
    it("shares a scope between pages, each with its own key", () => {
      const first = toReadKeys({ path: ["a/b"], query: QUERY });
      const second = toReadKeys({ path: ["a/b"], query: TURNED });

      expect(second.scope).toBe(first.scope);
      expect(second.key).not.toBe(first.key);
    });

    it.each([
      ["path", { path: ["a/c"], query: QUERY }],
      ["metrics", { metrics: ["mean"], path: ["a/b"], query: QUERY }],
      [
        "sort",
        {
          path: ["a/b"],
          query: {
            ...QUERY,
            sorting: {
              levels: [{ direction: "ASCENDING" as const, slug: "weight" }],
            },
          },
        },
      ],
    ])("has another scope for another %s", (_part, asked) => {
      expect(toReadKeys(asked).scope).not.toBe(
        toReadKeys({ path: ["a/b"], query: QUERY }).scope,
      );
    });
  });

  describe(toReadResult, () => {
    const answer = { data: 1, key: "page-1", scope: "query" };
    const asked = { key: "page-2", scope: "query", settled: undefined };

    it("draws a settled answer, else the last of its query", () => {
      expect(toReadResult(answer, undefined, asked)).toStrictEqual({
        data: 1,
        error: undefined,
        isLoading: true,
      });
      expect(
        toReadResult(answer, undefined, { ...asked, settled: 2 }).data,
      ).toBe(2);
      expect(
        toReadResult(answer, undefined, { ...asked, scope: "another" }).data,
      ).toBeUndefined();
    });

    it("holds the failure of its own read alone, with the last page", () => {
      const failure = { error: new Error("Down."), key: "page-2" };

      expect(toReadResult(answer, failure, asked)).toStrictEqual({
        data: 1,
        error: failure.error,
        isLoading: false,
      });
      expect(
        toReadResult(answer, failure, { ...asked, key: "page-3" }).error,
      ).toBeUndefined();
    });
  });
});
