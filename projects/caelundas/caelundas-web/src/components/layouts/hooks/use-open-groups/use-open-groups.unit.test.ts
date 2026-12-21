import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useOpenGroups } from "./use-open-groups";

describe(useOpenGroups, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useOpenGroups());

    expect(result.current).toStrictEqual({
      getCalendarCardStyle: expect.anything(),
      getCardClassName: expect.anything(),
      getCardStyle: expect.anything(),
    });
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useOpenGroups());
    const first = result.current;

    rerender();

    expect(result.current.getCalendarCardStyle).toBe(
      first.getCalendarCardStyle,
    );
    expect(result.current.getCardClassName).toBe(first.getCardClassName);
    expect(result.current.getCardStyle).toBe(first.getCardStyle);
  });

  it("tints an open card and a subgroup's span, and leaves a closed pill and a whole block to what is around them", () => {
    const { getCalendarCardStyle, getCardStyle } = renderHook(() =>
      useOpenGroups(),
    ).result.current;
    const tint = getCardStyle("#336699");

    expect(getCalendarCardStyle(true, "#336699")).toStrictEqual(tint);
    expect(getCalendarCardStyle(false, "#336699", "span")).toStrictEqual(tint);
    expect(getCalendarCardStyle(false, "#336699")).toStrictEqual({});
    expect(getCalendarCardStyle(true, "#336699", "block")).toStrictEqual({});
  });
});
