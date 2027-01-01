import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useHiddenStrips } from "./use-hidden-strips";

const PAGE = { count: 2, page: 1, size: 100, total: 150 };

describe(useHiddenStrips, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useHiddenStrips("table", PAGE));

    expect(result.current).toStrictEqual({ hidden: [] });
  });

  it.each([
    ["skyfield", PAGE, ["group", "sort", "select", "page"]],
    ["calendar-week", PAGE, ["select", "page"]],
    ["charts", PAGE, ["page"]],
    ["table", null, ["page"]],
    ["list", PAGE, []],
    ["grid", PAGE, []],
    ["list", null, ["page"]],
  ] as const)("leaves out what the %s has no use for", (layout, page, left) => {
    const { result } = renderHook(() => useHiddenStrips(layout, page));

    expect(result.current.hidden).toStrictEqual(left);
  });

  it("keeps the table's Page strip while its page loads", () => {
    const { result } = renderHook(() => useHiddenStrips("table", null, true));

    expect(result.current.hidden).not.toContain("page");
  });
});
