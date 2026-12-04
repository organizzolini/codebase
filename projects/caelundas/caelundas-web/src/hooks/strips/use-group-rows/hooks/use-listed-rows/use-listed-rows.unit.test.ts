import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useListedRows } from "./use-listed-rows";

describe(useListedRows, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useListedRows());

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "dropListedRows",
      "isOfferedRow",
      "nestTagItems",
    ]);
  });
});
