import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLeadMode } from "./use-lead-mode";

const { getLeadMode } = renderHook(() => useLeadMode()).result.current;

describe(useLeadMode, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLeadMode());

    expect(result.current).toStrictEqual({
      getLeadMode: expect.any(Function) as unknown,
    });
  });

  it("draws an icon as an icon under either setting", () => {
    expect(getLeadMode({ kind: "icon", value: "tag" }, "glyphs")).toBe("icon");
    expect(getLeadMode({ kind: "icon", value: "tag" }, "emojis")).toBe("icon");
  });

  it("draws a symbol as an icon under the glyphs setting and as text under emojis", () => {
    expect(getLeadMode({ kind: "glyph", value: "♀" }, "glyphs")).toBe("glyphs");
    expect(getLeadMode({ kind: "glyph", value: "♀" }, "emojis")).toBe("emoji");
  });
});
