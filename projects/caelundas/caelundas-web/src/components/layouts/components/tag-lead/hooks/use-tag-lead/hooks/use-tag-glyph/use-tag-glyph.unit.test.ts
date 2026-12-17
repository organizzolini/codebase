import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTagGlyph } from "./use-tag-glyph";

function glyph(label: string): string | undefined {
  return renderHook(() => useTagGlyph(label)).result.current.glyph;
}

describe(useTagGlyph, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTagGlyph("Venus"));

    expect(result.current).toStrictEqual({ glyph: "♀" });
  });

  it("gives the symbol of a body, a sign, and an aspect", () => {
    expect(glyph("Venus")).toBe("♀");
    expect(glyph("Aries")).toBe("♈");
    expect(glyph("Conjunct")).toBe("☌");
  });

  it("reads the last name of a label that is a path", () => {
    expect(glyph("Planet / Venus")).toBe("♀");
  });

  it("gives a focal body the symbol of its body", () => {
    expect(glyph("Sun Focal")).toBe("☀️");
    expect(glyph("Aspect / Compound / Focal Body / Venus Focal")).toBe("♀");
  });

  it("gives the lunar nodes, the days of the Sun's year and the compound aspects their symbols", () => {
    expect(glyph("North Lunar Node")).toBe("☊");
    expect(glyph("South Lunar Node")).toBe("☋");
    expect(glyph("Vernal Equinox")).toBe("🌸");
    expect(glyph("Beltane")).toBe("🌼");
    expect(glyph("First Hexadecan")).toBe("🌳");
    expect(glyph("T Square")).toBe("⊤");
    expect(glyph("Grand Trine")).toBe("△");
    expect(glyph("Triple")).toBe("✨");
    expect(glyph("Stellium")).toBe("🎆");
  });

  it("gives the elements their alchemical symbols and the polarities two distinct ones", () => {
    expect(glyph("Fire")).toBe("🜂");
    expect(glyph("Earth")).toBe("🜃");
    expect(glyph("Air")).toBe("🜁");
    expect(glyph("Water")).toBe("🜄");
    expect(glyph("Positive")).not.toBe(glyph("Negative"));
  });

  it("tells the planets' Polarity from the signs' by their own names, so neither borrows a glyph", () => {
    expect(glyph("Body / Planet / Polarity")).toBeUndefined();
    expect(glyph("Sign / Polarity")).toBeUndefined();
    expect(glyph("Sign / Polarity / Positive")).toBe(glyph("Positive"));
  });

  it("gives the planets' cycles their symbols", () => {
    expect(glyph("Martian")).toBe("♂");
    expect(glyph("Planetary / Direction / Retrograde")).toBe("↩️");
    expect(glyph("Prograde")).toBe("↪️");
  });

  it("tells the Moon's advancing from the Sun's by the node above it", () => {
    expect(glyph("Apsides / Advancing")).toBe("🌝");
    expect(glyph("Helios / Advancing")).toBeUndefined();
  });

  it("gives nothing for a tag with no known symbol", () => {
    expect(glyph("Hours")).toBeUndefined();
  });
});
