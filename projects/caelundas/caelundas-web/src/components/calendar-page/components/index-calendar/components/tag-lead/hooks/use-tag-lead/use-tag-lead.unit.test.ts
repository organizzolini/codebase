import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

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
