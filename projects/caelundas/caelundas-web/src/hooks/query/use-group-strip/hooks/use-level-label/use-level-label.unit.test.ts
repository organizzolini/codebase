import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLevelLabel } from "./use-level-label";

describe(useLevelLabel, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLevelLabel());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "getGroupHint",
      "hasGroupRows",
      "labelGroupLevel",
    ]);
  });
});
