import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useFacetIcons } from "./use-facet-icons";

describe(useFacetIcons, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useFacetIcons());

    expect(result.current).toStrictEqual({
      getFacetIcons: expect.anything(),
    });
  });
});
