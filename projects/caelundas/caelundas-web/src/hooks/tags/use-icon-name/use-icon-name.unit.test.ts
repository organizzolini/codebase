import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useIconName } from "./use-icon-name";

const { isIconName } = renderHook(() => useIconName()).result.current;

describe(useIconName, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useIconName());

    expect(result.current).toStrictEqual({
      isIconName: expect.any(Function) as unknown,
    });
  });

  it("knows a lucide slug and not another name", () => {
    expect(isIconName("moon")).toBe(true);
    expect(isIconName("not-an-icon")).toBe(false);
  });
});
