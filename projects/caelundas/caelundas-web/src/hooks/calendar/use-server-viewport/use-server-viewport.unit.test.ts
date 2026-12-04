import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useServerViewport } from "./use-server-viewport";

describe(useServerViewport, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useServerViewport());

    expect(result.current).toStrictEqual({
      isWideOnServer: expect.any(Function) as unknown,
    });
  });

  it("assumes a wide window", () => {
    const { result } = renderHook(() => useServerViewport());

    expect(result.current.isWideOnServer()).toBe(true);
  });
});
