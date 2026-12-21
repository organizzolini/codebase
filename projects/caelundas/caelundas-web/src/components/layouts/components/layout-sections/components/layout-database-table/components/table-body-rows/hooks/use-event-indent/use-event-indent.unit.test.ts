import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useEventIndent } from "./use-event-indent";

describe(useEventIndent, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventIndent());

    expect(result.current).toStrictEqual({
      getEventIndent: expect.anything(),
    });
  });

  it("pads a half rem past the group's indent", () => {
    const { result } = renderHook(() => useEventIndent());

    expect(result.current.getEventIndent(0, 2)).toStrictEqual({
      paddingLeft: "3rem",
    });
  });

  it("pads only the first cell", () => {
    const { result } = renderHook(() => useEventIndent());

    expect(result.current.getEventIndent(1, 2)).toBeUndefined();
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useEventIndent());
    const first = result.current;

    rerender();

    expect(result.current.getEventIndent).toBe(first.getEventIndent);
  });
});
