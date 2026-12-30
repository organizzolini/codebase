import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  FILE_BY_ATTRIBUTE_NAME,
  ICON_BY_ATTRIBUTE_NAME,
} from "../../attribute-lead-icons.constants";

import { useAttributeLead } from "./use-attribute-lead";

import type { AttributeLead } from "../../attribute-lead-icons.types";

function leadOf(icon: string | undefined, label: string): AttributeLead {
  return renderHook(() => useAttributeLead(icon, label)).result.current.lead;
}

describe(useAttributeLead, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useAttributeLead(undefined, "Venus"));

    expect(result.current).toStrictEqual({
      lead: { kind: "glyph", value: "♀" },
    });
  });

  it("prefers the symbol of the name, even to an icon the attribute has", () => {
    expect(leadOf("heart", "Venus")).toStrictEqual({
      kind: "glyph",
      value: "♀",
    });
  });

  it("leads an attribute with its own icon file, and keeps its emoji where it has one", () => {
    expect(leadOf("crown", "Domicile")).toStrictEqual({
      file: "domicile-icon.svg",
      kind: "glyph",
      value: "",
    });
    expect(leadOf(undefined, "Forming")).toStrictEqual({
      file: "aspect-forming-icon.svg",
      kind: "glyph",
      value: "➡️",
    });
  });

  it("leads Unique with the fingerprint icon, to an icon the attribute has", () => {
    expect(leadOf("tag", "Unique")).toStrictEqual({
      kind: "icon",
      value: "fingerprint",
    });
    expect(leadOf(undefined, "Harmonic / Unique")).toStrictEqual({
      kind: "icon",
      value: "fingerprint",
    });
  });

  it.each([
    ["simple-aspect", "Simple Aspect", "triangle"],
    ["compound-aspect", "Compound Aspect", "hexagon"],
    ["synodic-phase", "Synodic Phase", "locate"],
    ["eclipse", "Eclipse", "eclipse"],
    ["body-class-deep-sky", "Deep Sky", "sparkles"],
    ["aspect-nature", "Aspect Nature", "scale"],
    ["aspect-stage", "Aspect Stage", "hourglass"],
    ["eclipse-stage", "Eclipse Stage", "hourglass"],
  ])(
    "leads %s by its own file, not the lucide icon another attribute leads with",
    (id, label, icon) => {
      const { result } = renderHook(() => useAttributeLead(icon, label, id));

      expect(result.current.lead).toStrictEqual({
        file: FILE_BY_ATTRIBUTE_NAME[label],
        kind: "glyph",
        value: "",
      });
      expect(FILE_BY_ATTRIBUTE_NAME[label]).toBeDefined();
    },
  );

  it("leads the Earth by its globe, and the element that shares its name by its own symbol", () => {
    expect(leadOf("earth", "Earth")).toMatchObject({ value: "🌍" });

    const { result } = renderHook(() =>
      useAttributeLead("earth", "Element Earth", "element-earth"),
    );

    expect(result.current.lead).toStrictEqual({ kind: "glyph", value: "🜃" });
  });

  it("names no lucide icon for two attributes", () => {
    const icons = Object.values(ICON_BY_ATTRIBUTE_NAME);

    expect(new Set(icons).size).toBe(icons.length);
  });

  it("falls back to the attribute's icon when the name has no symbol and lucide has the icon", () => {
    expect(leadOf("moon", "Retrograde Period")).toStrictEqual({
      kind: "icon",
      value: "moon",
    });
  });

  it("falls back to the generic attribute icon with no symbol and no icon lucide has", () => {
    expect(leadOf(undefined, "Retrograde Period")).toStrictEqual({
      kind: "icon",
      value: "tag",
    });
    expect(leadOf("not-an-icon", "Retrograde Period")).toStrictEqual({
      kind: "icon",
      value: "tag",
    });
  });

  it("has a symbol for each lunar phase and for the apsides", () => {
    for (const name of [
      "New Moon",
      "Waxing Crescent",
      "First Quarter",
      "Waxing Gibbous",
      "Full Moon",
      "Waning Gibbous",
      "Last Quarter",
      "Waning Crescent",
      "Perigee",
      "Apogee",
    ]) {
      expect(leadOf(undefined, name).kind).toBe("glyph");
    }
  });
});
