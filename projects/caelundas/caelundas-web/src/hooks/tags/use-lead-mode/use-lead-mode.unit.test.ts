import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLeadMode } from "./use-lead-mode";

import type { CalendarSymbols } from "../../../components/events/event-glyphs/calendar-symbols.types";
import type { TagLead } from "../../../components/events/tag-lead/tag-lead-icons.types";

function modeOf(lead: TagLead, symbols: CalendarSymbols): string {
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
});
