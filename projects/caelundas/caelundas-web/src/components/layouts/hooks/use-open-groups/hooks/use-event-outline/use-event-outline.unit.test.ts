import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { readChangedMembers } from "@codebase/testing/react";

import { useEventOutline } from "./use-event-outline";

const { getEventOutline } = renderHook(() => useEventOutline()).result.current;

describe(useEventOutline, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventOutline());

    expect(result.current).toStrictEqual({
      getEventOutline: expect.anything(),
    });
  });

  it("keeps its functions across a rerender", () => {
    expect(readChangedMembers(() => useEventOutline())).toStrictEqual([]);
  });

  describe(getEventOutline, () => {
    it("is one translucent neutral from the foreground, whatever a card's color", () => {
      // The token holds bare components, so it must sit inside hsl() to be a color.
      expect(getEventOutline().borderColor).toContain("hsl(var(--foreground))");
      expect(getEventOutline().borderColor).toContain("transparent");
    });

    it("returns its result", () => {
      const { result } = renderHook(() => useEventOutline());

      expect(result.current).toStrictEqual({
        getEventOutline: expect.any(Function),
      });
    });
  });
});
