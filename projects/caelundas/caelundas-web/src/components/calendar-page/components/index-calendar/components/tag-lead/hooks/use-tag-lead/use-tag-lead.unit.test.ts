import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  FILE_BY_TAG_NAME,
  ICON_BY_TAG_NAME,
} from "../../tag-lead-icons.constants";

import { useTagLead } from "./use-tag-lead";

import type { TagLead } from "../../tag-lead-icons.types";

function leadOf(icon: string | undefined, label: string): TagLead {
  return renderHook(() => useTagLead(icon, label)).result.current.lead;
}

describe(useTagLead, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTagLead(undefined, "Venus"));

    expect(result.current).toStrictEqual({
      lead: { kind: "glyph", value: "♀" },
    });
  });

  it("prefers the symbol of the name, even to an icon the tag has", () => {
    expect(leadOf("heart", "Venus")).toStrictEqual({
      kind: "glyph",
      value: "♀",
    });
  });

  it("leads a tag with its own icon file, and keeps its emoji where it has one", () => {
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

  it("leads Unique with the fingerprint icon, to an icon the tag has", () => {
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
    ["body-class_deep-sky", "Deep Sky", "sparkles"],
    ["aspect-nature", "Aspect Nature", "scale"],
    ["aspect-stage", "Aspect Stage", "hourglass"],
    ["eclipse-stage", "Eclipse Stage", "hourglass"],
  ])(
    "leads %s by its own file, not the lucide icon another tag leads with",
    (id, label, icon) => {
      const { result } = renderHook(() => useTagLead(icon, label, id));

      expect(result.current.lead).toStrictEqual({
        file: FILE_BY_TAG_NAME[label],
        kind: "glyph",
        value: "",
      });
      expect(FILE_BY_TAG_NAME[label]).toBeDefined();
    },
  );

  it("names no lucide icon for two tags", () => {
    const icons = Object.values(ICON_BY_TAG_NAME);

    expect(new Set(icons).size).toBe(icons.length);
  });

  it("falls back to the tag's icon when the name has no symbol and lucide has the icon", () => {
    expect(leadOf("moon", "Retrograde Period")).toStrictEqual({
      kind: "icon",
      value: "moon",
    });
  });

  it("falls back to the generic tag icon with no symbol and no icon lucide has", () => {
    expect(leadOf(undefined, "Retrograde Period")).toStrictEqual({
      kind: "icon",
      value: "tag",
    });
    expect(leadOf("not-an-icon", "Retrograde Period")).toStrictEqual({
      kind: "icon",
      value: "tag",
    });
  });

  it("has a symbol for each moon phase and for the apsides", () => {
    for (const name of [
      "New",
      "Waxing Crescent",
      "First Quarter",
      "Waxing Gibbous",
      "Full",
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
