import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useOpenGroups } from "./use-open-groups";

describe(useOpenGroups, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useOpenGroups());

    expect(result.current).toStrictEqual({
      getCardClassName: expect.anything(),
      getCardStyle: expect.anything(),
      getInitialOpen: expect.anything(),
      toggleOpen: expect.anything(),
    });
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useOpenGroups());
    const first = result.current;

    rerender();

    expect(result.current.getCardClassName).toBe(first.getCardClassName);
    expect(result.current.getCardStyle).toBe(first.getCardStyle);
    expect(result.current.getInitialOpen).toBe(first.getInitialOpen);
    expect(result.current.toggleOpen).toBe(first.toggleOpen);
  });
});
