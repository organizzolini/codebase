import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useFilterFields } from "./use-filter-fields";

describe(useFilterFields, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useFilterFields());

    expect(Object.keys(result.current)).not.toHaveLength(0);
  });
});
