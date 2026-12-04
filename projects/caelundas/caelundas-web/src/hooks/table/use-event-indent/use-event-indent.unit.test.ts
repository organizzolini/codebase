import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useEventIndent } from "./use-event-indent";

describe(useEventIndent, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventIndent(0));

    expect(result.current).toStrictEqual({ indent: "0.5rem" });
  });

  it("pads a half rem past the group's indent", () => {
    const { result } = renderHook(() => useEventIndent(2));

    expect(result.current.indent).toBe("3rem");
  });
});
