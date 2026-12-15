import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLevelIcons } from "./use-level-icons";

describe(useLevelIcons, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLevelIcons());

    expect(result.current).toStrictEqual({
      getLevelIcons: expect.anything(),
    });
  });
});
