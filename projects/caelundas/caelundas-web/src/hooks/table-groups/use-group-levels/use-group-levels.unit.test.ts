import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupLevels } from "./use-group-levels";

describe(useGroupLevels, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupLevels());

    expect(result.current).toStrictEqual({
      keepPickedGroups: expect.any(Function) as unknown,
      setLevelsExpanded: expect.any(Function) as unknown,
    });
  });
});
