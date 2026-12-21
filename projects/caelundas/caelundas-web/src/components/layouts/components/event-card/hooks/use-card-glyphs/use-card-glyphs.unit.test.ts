import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useCardGlyphs } from "./use-card-glyphs";

import type { EventLabel } from "../../../layout-sections/components/layout-timeline/hooks/use-event-label/use-event-label.types";

function glyphsOf(
  label: undefined | { details?: string; name: string },
  eventLabel: EventLabel,
): string | undefined {
  return renderHook(() => useCardGlyphs(label, eventLabel)).result.current
    .glyphs;
}

describe(useCardGlyphs, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useCardGlyphs(undefined, {
        details: undefined,
        glyphs: "♂️☌♀️",
        name: "Mars Conjunct Venus",
      }),
    );

    expect(result.current).toStrictEqual({ glyphs: "♂️☌♀️" });
  });

  it("gives none for an event drawn by its name alone", () => {
    expect(
      glyphsOf(undefined, {
        details: undefined,
        glyphs: "Plain",
        name: "Plain",
      }),
    ).toBeUndefined();
  });

  it("gives none for a marker that stands for several events", () => {
    expect(
      glyphsOf(
        { name: "3 events" },
        { details: undefined, glyphs: "♂️", name: "Mars" },
      ),
    ).toBeUndefined();
  });
});
