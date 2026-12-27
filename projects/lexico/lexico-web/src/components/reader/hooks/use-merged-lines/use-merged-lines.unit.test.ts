import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useMergedLines } from "./use-merged-lines";

import type { LineConnection } from "../../reader.types";

const { mergeLines } = renderHook(() => useMergedLines()).result.current;

describe(useMergedLines, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMergedLines());

    expect(result.current).toStrictEqual({
      mergeLines: expect.any(Function) as unknown,
    });
  });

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
});
