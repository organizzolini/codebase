import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useFacetKeys } from "./use-facet-keys";

describe(useFacetKeys, () => {
  it("returns its result", () => {
    const { rerender, result } = renderHook(({ ids }) => useFacetKeys(ids), {
      initialProps: { ids: ["a", "b"] },
    });

    expect(result.current).toStrictEqual({ keys: ["facet-1", "facet-2"] });

    rerender({ ids: ["b", "c"] });

    expect(result.current).toStrictEqual({ keys: ["facet-2", "facet-3"] });
  });
});
