import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useRunSplice } from "./use-run-splice";

describe(useRunSplice, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useRunSplice());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "withJoined",
      "withoutAllMoved",
    ]);
  });
});
