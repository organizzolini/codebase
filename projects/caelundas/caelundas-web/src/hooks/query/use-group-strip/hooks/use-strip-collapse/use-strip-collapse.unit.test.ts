import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLevelLabel } from "../use-level-label/use-level-label";

import { useStripCollapse } from "./use-strip-collapse";

describe(useStripCollapse, () => {
  it("returns its result", () => {
    const { result: dependency0 } = renderHook(() => useLevelLabel());
    const { result } = renderHook(() =>
      useStripCollapse({ hasGroupRows: dependency0.current.hasGroupRows }),
    );

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "createTagParent",
      "getCollapseHandlers",
    ]);
  });
});
