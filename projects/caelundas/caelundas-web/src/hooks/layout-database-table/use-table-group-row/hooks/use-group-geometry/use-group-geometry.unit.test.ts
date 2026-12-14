import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  GROUP_ROW_HEIGHT_REM,
  INDENT_REM,
} from "../../../../../components/layouts/layout-database-table/layout-database-table.constants";

import { useGroupGeometry } from "./use-group-geometry";

describe(useGroupGeometry, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupGeometry());

    expect(result.current).toStrictEqual({
      getGroupHeight: expect.any(Function),
      getGroupIndent: expect.any(Function),
      getGroupTop: expect.any(Function),
    });
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useGroupGeometry());
    const first = result.current;

    rerender();

    expect(result.current.getGroupTop).toBe(first.getGroupTop);
    expect(result.current.getGroupIndent).toBe(first.getGroupIndent);
    expect(result.current.getGroupHeight).toBe(first.getGroupHeight);
  });

  it("measures a group by its depth", () => {
    const { result } = renderHook(() => useGroupGeometry());

    expect(result.current.getGroupHeight()).toBe(
      `${String(GROUP_ROW_HEIGHT_REM)}rem`,
    );
    expect(result.current.getGroupIndent(2)).toBe(
      `${String(2 * INDENT_REM)}rem`,
    );
    expect(result.current.getGroupTop(3)).toBe(
      `${String(3 * GROUP_ROW_HEIGHT_REM)}rem`,
    );
  });
});
