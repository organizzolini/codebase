import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useStickyPlan } from "./use-sticky-plan";

import type {
  StickyPlan,
  StickyRow,
} from "../../../../../../../components/layouts/layout-database-table/layout-database-table.types";

const HEIGHT = 36;
const SHOWN: StickyPlan = { clip: "", line: "", shift: "" };
const GONE: StickyPlan = {
  clip: "inset(100%)",
  line: "transparent",
  shift: "",
};

function body(top: number): StickyRow {
  return { bottom: top + HEIGHT, depth: undefined, stuck: false, top };
}

function group(depth: number, top: number): StickyRow {
  return { bottom: top + HEIGHT, depth, stuck: top <= depth * HEIGHT, top };
}

describe(useStickyPlan, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useStickyPlan({ getRowPlan: vi.fn(), getStuckPlan: vi.fn() }),
    );

    expect(result.current).toStrictEqual({
      getBoundaries: expect.any(Function),
      getPush: expect.any(Function),
      getVisibleBottom: expect.any(Function),
      planStickyRows: expect.any(Function),
    });
  });

  it("keeps its functions across a rerender, and plans anew for a new getRowPlan", () => {
    const getStuckPlan = vi.fn(() => SHOWN);
    const { rerender, result } = renderHook(
      ({ getRowPlan }) => useStickyPlan({ getRowPlan, getStuckPlan }),
      { initialProps: { getRowPlan: vi.fn(() => SHOWN) } },
    );
    const first = result.current;
    const rows = [body(0)];

    expect(first.planStickyRows(rows, 0)).toStrictEqual([SHOWN]);

    rerender({ getRowPlan: vi.fn(() => GONE) });

    expect(result.current.getBoundaries).toBe(first.getBoundaries);
    expect(result.current.planStickyRows).not.toBe(first.planStickyRows);
    expect(result.current.planStickyRows(rows, 0)).toStrictEqual([GONE]);
  });

  it("ends a group's section at the next group no deeper", () => {
    const { result } = renderHook(() =>
      useStickyPlan({ getRowPlan: vi.fn(), getStuckPlan: vi.fn() }),
    );

    expect(
      result.current.getBoundaries([group(0, 0), body(36), group(0, 72)]),
    ).toStrictEqual([72, Infinity, Infinity]);
  });

  it("plans a row by the shape it is given", () => {
    const { result } = renderHook(() =>
      useStickyPlan({ getRowPlan: () => GONE, getStuckPlan: () => SHOWN }),
    );

    expect(
      result.current.planStickyRows([group(0, 0), body(100)], 0),
    ).toStrictEqual([SHOWN, GONE]);
  });
});
