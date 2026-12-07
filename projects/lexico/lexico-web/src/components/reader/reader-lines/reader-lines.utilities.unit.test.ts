import { describe, expect, it } from "vitest";

import { mergeLines } from "./reader-lines.utilities";

import type { LineConnection } from "./reader-lines.types";

describe("reader-lines", () => {
  describe(mergeLines, () => {
    it("appends a later page of lines and takes its page info", () => {
      const loaded = {
        edges: [{ node: { index: 0 } }],
        pageInfo: { endCursor: "a", hasNextPage: true },
      } as LineConnection;
      const next = {
        edges: [{ node: { index: 1 } }],
        pageInfo: { endCursor: "b", hasNextPage: false },
      } as LineConnection;

      expect(mergeLines(loaded, next)).toStrictEqual({
        edges: [{ node: { index: 0 } }, { node: { index: 1 } }],
        pageInfo: { endCursor: "b", hasNextPage: false },
      });
    });
  });
});
