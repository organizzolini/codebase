import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useRemovalFocus } from "./use-removal-focus";

describe(useRemovalFocus, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useRemovalFocus([]));

    expect(Object.keys(result.current)).toStrictEqual(["facets", "ref"]);
  });

  it("leaves a facet that cannot be removed as it is", () => {
    const facet = { key: "a", label: "Parity", options: {} };
    const { result } = renderHook(() => useRemovalFocus([facet]));

    expect(result.current.facets[0]).toBe(facet);
  });
});
