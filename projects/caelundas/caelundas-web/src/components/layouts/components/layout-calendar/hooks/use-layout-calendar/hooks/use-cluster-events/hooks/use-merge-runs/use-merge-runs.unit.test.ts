import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { readChangedMembers } from "@codebase/testing/react";

import { useMergeRuns } from "./use-merge-runs";

describe(useMergeRuns, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMergeRuns());

    expect(result.current).toStrictEqual({
      mergeRuns: expect.any(Function),
    });
  });

  it("keeps each member the same across renders", () => {
    expect(readChangedMembers(() => useMergeRuns())).toStrictEqual([]);
  });
});
