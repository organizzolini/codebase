import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLevelWants } from "./use-level-wants";

describe(useLevelWants, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLevelWants());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "wantLevels",
    ]);
  });
});
