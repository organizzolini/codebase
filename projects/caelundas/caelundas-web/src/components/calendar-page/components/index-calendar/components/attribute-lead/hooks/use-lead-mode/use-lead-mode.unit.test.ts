import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLeadMode } from "./use-lead-mode";

import type { CalendarSymbols } from "../../../event-glyphs/calendar-symbols.types";
import type { AttributeLead } from "../../attribute-lead-icons.types";

function modeOf(lead: AttributeLead, symbols: CalendarSymbols): string {
  return renderHook(() => useLeadMode(lead, symbols)).result.current.mode;
}

describe(useLeadMode, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useLeadMode({ kind: "icon", value: "tag" }, "glyphs"),
    );

    expect(result.current).toStrictEqual({ mode: "icon" });
  });

  it("draws an icon as an icon under either setting", () => {
    expect(modeOf({ kind: "icon", value: "tag" }, "glyphs")).toBe("icon");
    expect(modeOf({ kind: "icon", value: "tag" }, "emojis")).toBe("icon");
  });

  it("draws a symbol as an icon under the glyphs setting and as text under emojis", () => {
    expect(modeOf({ kind: "glyph", value: "♀" }, "glyphs")).toBe("glyphs");
    expect(modeOf({ kind: "glyph", value: "♀" }, "emojis")).toBe("emoji");
  });

  it("draws a symbol with no emoji as an icon under emojis too", () => {
    expect(modeOf({ kind: "glyph", value: "" }, "emojis")).toBe("glyphs");
  });
});
