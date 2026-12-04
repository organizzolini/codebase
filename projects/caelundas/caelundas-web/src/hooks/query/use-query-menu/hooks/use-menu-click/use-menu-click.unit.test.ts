import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useMenuClick } from "./use-menu-click";

describe(useMenuClick, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMenuClick());

    expect(result.current).toStrictEqual({
      stopMenuClick: expect.any(Function) as unknown,
    });
  });
});
