import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupFields } from "./use-group-fields";

describe(useGroupFields, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupFields());

    expect(Object.keys(result.current)).not.toHaveLength(0);
  });
});
