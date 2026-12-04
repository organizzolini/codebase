import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useRunNodes } from "./use-run-nodes";

describe(useRunNodes, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useRunNodes());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "collectRunTags",
      "findRunNodes",
      "flattenGroupRuns",
      "toGroupRuns",
      "toRunLevels",
    ]);
  });
});
