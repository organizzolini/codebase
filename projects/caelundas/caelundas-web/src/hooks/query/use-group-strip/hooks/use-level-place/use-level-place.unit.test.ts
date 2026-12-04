import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLevelWants } from "../use-level-wants/use-level-wants";

import { useLevelPlace } from "./use-level-place";

describe(useLevelPlace, () => {
  it("returns its result", () => {
    const { result: dependency0 } = renderHook(() => useLevelWants());
    const { result } = renderHook(() =>
      useLevelPlace({ wantLevels: dependency0.current.wantLevels }),
    );

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "levelKey",
      "toGrouping",
    ]);
  });
});
