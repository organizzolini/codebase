import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useViewChoices } from "./use-view-choices";

describe(useViewChoices, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useViewChoices());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "listViewChoices",
      "resolveViews",
    ]);
  });
});
