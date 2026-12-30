import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { readChangedMembers } from "@codebase/testing/react";

import {
  GROUP_ROW_HEIGHT_REM,
  INDENT_REM,
} from "../../../../layout-database-table.constants";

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
    expect(readChangedMembers(() => useGroupGeometry())).toStrictEqual([]);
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
