import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useChipMenu } from "./use-chip-menu";

describe(useChipMenu, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useChipMenu());

    expect(Object.keys(result.current)).not.toHaveLength(0);
  });
});
