import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../../../testing/render-with-search";

import { useSkyfieldExplorer } from "./use-skyfield-explorer";

describe(useSkyfieldExplorer, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper({ layout: "skyfield" });
    const { result } = renderHook(() => useSkyfieldExplorer(), { wrapper });

    expect(result.current).toStrictEqual({
      dragging: false,
      hovered: undefined,
      onPointerCancel: expect.any(Function) as unknown,
      onPointerDown: expect.any(Function) as unknown,
      onPointerLeave: expect.any(Function) as unknown,
      onPointerMove: expect.any(Function) as unknown,
      onPointerUp: expect.any(Function) as unknown,
      surfaceRef: { current: null },
    });
    expect(result.current.onPointerDown).toBeTypeOf("function");
    expect(result.current.onPointerMove).toBeTypeOf("function");
    expect(result.current.onPointerUp).toBeTypeOf("function");
    expect(result.current.onPointerCancel).toBeTypeOf("function");
  });
});
