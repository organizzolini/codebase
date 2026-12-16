import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useStickyShapes } from "./use-sticky-shapes";

import type { StickyRow } from "../../../../../../../components/layouts/layout-database-table/layout-database-table.types";

const ROW: StickyRow = {
  bottom: 136,
  depth: undefined,
  stuck: false,
  top: 100,
};

describe(useStickyShapes, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useStickyShapes());

    expect(result.current).toStrictEqual({
      getRowPlan: expect.any(Function),
      getStuckPlan: expect.any(Function),
    });
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useStickyShapes());
    const first = result.current;

    rerender();

    expect(result.current.getRowPlan).toBe(first.getRowPlan);
    expect(result.current.getStuckPlan).toBe(first.getStuckPlan);
  });

  it("shows a row whole, cut, or gone by how far the stack covers it", () => {
    const { result } = renderHook(() => useStickyShapes());
    const { getRowPlan } = result.current;

    expect(getRowPlan(ROW, 0)).toStrictEqual({ clip: "", line: "", shift: "" });
    expect(getRowPlan(ROW, 118).clip).toBe("inset(50% 0 0 0)");
    expect(getRowPlan(ROW, 200)).toStrictEqual({
      clip: "inset(100%)",
      line: "transparent",
      shift: "",
    });
  });

  it("shows a stuck group whole, pushed up, or gone", () => {
    const { result } = renderHook(() => useStickyShapes());
    const { getStuckPlan } = result.current;

    expect(getStuckPlan(0, true)).toStrictEqual({
      clip: "",
      line: "",
      shift: "",
    });
    expect(getStuckPlan(0.5, true).shift).toBe("translateY(-50%)");
    expect(getStuckPlan(1, true).clip).toBe("inset(100%)");
  });
});
