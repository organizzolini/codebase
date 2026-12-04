import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useDisplayItems } from "./use-display-items";

import type { CascaderNode } from "@codebase/presentation";

const { createDisplayItems } = renderHook(() => useDisplayItems()).result
  .current;

const LISTING = [
  { name: "Aries", zodiac: true },
  { name: "Orion", zodiac: false },
];

/**
 * The values of every row beneath these that lacks a description, apart from the many figure, step, and swatch values.
 */
function listMissingDescriptions(nodes: readonly CascaderNode[]): string[] {
  const missing: string[] = [];

  for (const node of nodes) {
    const isValue =
      node.value.startsWith("setting:") ||
      node.value.startsWith("constellation:");

    if (!isValue && (node.description ?? "").trim() === "") {
      missing.push(node.value);
    }

    missing.push(...listMissingDescriptions(node.children ?? []));
  }

  return missing;
}

describe(useDisplayItems, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useDisplayItems());

    expect(result.current).toStrictEqual({
      createDisplayItems: expect.any(Function) as unknown,
    });
  });

  describe(createDisplayItems, () => {
    it("describes every row", () => {
      expect(
        listMissingDescriptions(createDisplayItems({ listing: LISTING })),
      ).toStrictEqual([]);
    });

    it("offers Symbols, Colors and Skyfield, with no Layout and no Crowded days", () => {
      expect(
        createDisplayItems({ listing: LISTING }).map((item) => item.label),
      ).toStrictEqual(["Symbols", "Colors", "Skyfield"]);
    });

    it("offers Compare to previous period only for the metric layouts", () => {
      const labels = (view: "charts" | "table" | "totals"): string[] =>
        createDisplayItems({ listing: LISTING, view }).map(
          (item) => item.label,
        );

      expect(labels("charts")).toContain("Compare to previous period");
      expect(labels("totals")).toContain("Compare to previous period");
      expect(labels("table")).not.toContain("Compare to previous period");
      expect(
        createDisplayItems({ listing: LISTING }).map((item) => item.label),
      ).not.toContain("Compare to previous period");
    });

    it("keeps an icon on every option", () => {
      const items = createDisplayItems({ listing: LISTING });

      for (const item of items) {
        expect(item.icon).toBeDefined();
      }
    });

    it("nests Glyphs and Emojis as radios under Symbols, and offers Colors as one", () => {
      const items = createDisplayItems({ listing: LISTING });
      const symbols = items.find((item) => item.label === "Symbols");

      expect(symbols?.children?.map((item) => item.value)).toStrictEqual([
        "symbols:glyphs",
        "symbols:emojis",
      ]);
      expect(symbols?.children?.every((item) => item.radio)).toBe(true);

      const values = items.map((item) => item.value);

      expect(values).toContain("colors");
      expect(values).not.toContain("clusters");
    });

    it("offers no Hide empty groups option on any layout", () => {
      for (const view of ["table", "timeline", "charts", "month"] as const) {
        const values = createDisplayItems({ listing: LISTING, view }).map(
          (item) => item.value,
        );

        expect(values).not.toContain("hideEmpty");
      }
    });

    it("nests the sky's settings and figures under Skyfield", () => {
      const sky = createDisplayItems({ listing: LISTING }).find(
        (item) => item.label === "Skyfield",
      );

      expect(sky?.children?.map((item) => item.label)).toStrictEqual([
        "Show the skyfield",
        "Default skyfield",
        "Opacity",
        "Constellations",
        "Ecliptic",
        "Constellation lines",
        "Stars",
        "Angles",
        "Background",
      ]);
    });
  });
});
