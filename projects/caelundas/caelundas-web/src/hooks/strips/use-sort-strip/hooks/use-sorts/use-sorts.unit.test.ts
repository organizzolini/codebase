import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSorts } from "./use-sorts";

describe(useSorts, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSorts());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "parseSortToken",
      "toSortToken",
      "toSortValue",
      "toSorts",
    ]);
  });
});
