import { describe, expect, it } from "vitest";

import { toReadKeys, toReadResult } from "./query-read.utilities";

const ASKED = { page: 1, path: ["a/b"], request: "{}", size: 50 };

describe("query-read utilities", () => {
  describe(toReadKeys, () => {
    it.each([{ page: 2 }, { size: 25 }])(
      "shares a scope between pages, each with its own key: %j",
      (change) => {
        const first = toReadKeys(ASKED);
        const second = toReadKeys({ ...ASKED, ...change });

        expect(second.scope).toBe(first.scope);
        expect(second.key).not.toBe(first.key);
      },
    );

    it.each([
      { path: ["a/c"] },
      { metrics: ["mean"] },
      { request: '{"viewing":{}}' },
    ])("has another scope for %j", (change) => {
      expect(toReadKeys({ ...ASKED, ...change }).scope).not.toBe(
        toReadKeys(ASKED).scope,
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
