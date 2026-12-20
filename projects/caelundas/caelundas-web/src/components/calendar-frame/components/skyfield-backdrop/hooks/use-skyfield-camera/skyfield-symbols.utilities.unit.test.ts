import { describe, expect, it } from "vitest";

import {
  applySkyfieldSymbolMode,
  ensureSvgTintFilter,
  formatSvgBadgeMarkup,
  formatSvgSymbolIcons,
  resolveSkyfieldIconFiles,
  splitEventLabelSymbols,
} from "./skyfield-symbols.utilities";

function createSkyfieldSvg(bodyMarkup: string): {
  spinGroup: SVGElement;
  svg: SVGSVGElement;
} {
  const container = document.createElement("div");

  container.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg"><g data-skyfield-spin="">${bodyMarkup}</g></svg>`;

  const svg = container.querySelector("svg");
  const spinGroup = container.querySelector<SVGElement>("[data-skyfield-spin]");

  if (!(svg instanceof SVGSVGElement) || spinGroup === null) {
    throw new Error("Missing skyfield SVG fixture");
  }

  return { spinGroup, svg };
}

describe("skyfield-symbols.utilities", () => {
  it("resolves single, composite, variation-selector, and unknown symbols to icon files", () => {
    expect(resolveSkyfieldIconFiles("☀\uFE0F")).toStrictEqual([
      expect.objectContaining({ file: "sun-icon.svg" }),
    ]);
    expect(resolveSkyfieldIconFiles("🌚")).toStrictEqual([
      expect.objectContaining({ file: "moon-icon.svg" }),
      expect.objectContaining({ file: "apoapsis-icon.svg" }),
    ]);
    expect(resolveSkyfieldIconFiles("?")).toStrictEqual([]);
  });

  it("splits leading event symbols from English event labels", () => {
    expect(splitEventLabelSymbols("♃↩️ Jupiter Retrograde")).toStrictEqual({
      label: "Jupiter Retrograde",
      symbols: "♃↩️",
    });
    expect(splitEventLabelSymbols("Total Solar Eclipse")).toStrictEqual({
      label: "Total Solar Eclipse",
      symbols: "",
    });
  });

  it("creates and reuses color-tinting SVG filters in <defs>", () => {
    const { svg } = createSkyfieldSvg("");

    const firstId = ensureSvgTintFilter(svg, "#FDE68A");
    const secondId = ensureSvgTintFilter(svg, "#fde68a");
    const fallbackId = ensureSvgTintFilter(svg, "---");

    expect(firstId).toBe("sky-tint-fde68a");
    expect(secondId).toBe(firstId);
    expect(fallbackId).toBe("sky-tint-default");
    expect(svg.querySelectorAll("defs filter")).toHaveLength(2);
  });

  it("formats tinted SVG symbol icons and outlined badge labels in glyph and emoji modes", () => {
    const icons = resolveSkyfieldIconFiles("△");

    expect(
      formatSvgSymbolIcons("sky-tint-fff", {
        icons,
        opacity: "0.7",
        size: 14,
        startX: -7,
        y: -7,
      }),
    ).toContain('opacity="0.7"');

    const glyphBadge = formatSvgBadgeMarkup({
      color: "#38bdf8",
      filterId: "sky-tint-38bdf8",
      halo: true,
      icons,
      iconY: -6.5,
      symbolSource: "△",
      text: "120.0°",
      textY: "4",
    });

    expect(glyphBadge).toContain("<circle");
    expect(glyphBadge).toContain('data-symbol-kind="glyph"');
    expect(glyphBadge).toContain("120.0°");

    const iconOnlyBadge = formatSvgBadgeMarkup({
      color: "#38bdf8",
      filterId: "sky-tint-38bdf8",
      icons,
      iconY: -6.5,
      symbolSource: "△",
      text: "",
      textY: "4",
    });

    expect(iconOnlyBadge).not.toContain("<text");
    expect(iconOnlyBadge).not.toContain("<circle");

    const emojiBadge = formatSvgBadgeMarkup({
      color: "#38bdf8",
      icons: [],
      iconY: -6.5,
      symbolSource: "△",
      text: "120.0°",
      textY: "4",
    });

    expect(emojiBadge).toContain('data-symbol-kind="emoji"');
    expect(emojiBadge).toContain("△ 120.0°");
  });

  it("switches bodies, sign boundaries, and Wheel of the Year markers between glyphs and emojis", () => {
    const { spinGroup, svg } = createSkyfieldSvg(
      '<g data-layer="bodies">' +
        '<g data-body="sun"><text x="12" fill="#ffd166">☉ Sun</text></g>' +
        '<g data-body="lunar_apogee"><text fill="#94a3b8">⚸ Lunar Apogee</text></g>' +
        '<g data-body="unknown"><text>?</text></g>' +
        "</g>" +
        '<g data-layer="sign-boundaries">' +
        '<g data-sign="aries"><text fill="#c4b5fd" fill-opacity="0.72">♈</text></g>' +
        '<g data-sign="unknown"><text>?</text></g>' +
        "</g>" +
        '<g data-layer="wheel-of-the-year">' +
        '<g data-wheel="spring"><text fill="#f9a8d4" fill-opacity="0.8">🌸 Spring</text></g>' +
        '<g data-wheel="unknown"><text>?</text></g>' +
        "</g>",
    );

    applySkyfieldSymbolMode(svg, spinGroup, "glyphs");

    expect(
      spinGroup.querySelectorAll(
        '[data-body="sun"] image[data-symbol-kind="glyph"]',
      ),
    ).toHaveLength(1);
    expect(
      spinGroup.querySelectorAll(
        '[data-body="lunar_apogee"] image[data-symbol-kind="glyph"]',
      ),
    ).toHaveLength(2);
    expect(
      spinGroup.querySelector(
        '[data-sign="aries"] image[data-icon="aries-icon.svg"]',
      ),
    ).not.toBeNull();
    expect(
      spinGroup.querySelector(
        '[data-wheel="spring"] image[data-icon="ostara-icon.png"]',
      ),
    ).not.toBeNull();

    applySkyfieldSymbolMode(svg, spinGroup, "emojis");

    expect(
      spinGroup.querySelector(
        '[data-body="sun"] text[data-symbol-kind="emoji"]',
      )?.textContent,
    ).toBe("☀\uFE0F Sun");
    expect(
      spinGroup.querySelector(
        '[data-body="lunar_apogee"] text[data-symbol-kind="emoji"]',
      )?.textContent,
    ).toBe("🌚 Lunar Apogee");
    expect(
      spinGroup.querySelector(
        '[data-sign="aries"] text[data-symbol-kind="emoji"]',
      )?.textContent,
    ).toBe("♈\uFE0F");
    expect(
      spinGroup.querySelector(
        '[data-wheel="spring"] text[data-symbol-kind="emoji"]',
      )?.textContent,
    ).toBe("🌸 Spring");

    // Switching back to glyphs reuses cached metadata and replaces existing symbol wrappers.
    applySkyfieldSymbolMode(svg, spinGroup, "glyphs");

    expect(
      spinGroup.querySelector(
        '[data-body="sun"] image[data-icon="sun-icon.svg"]',
      ),
    ).not.toBeNull();

    // Handles a marker whose original <text> element is absent.
    const bare = document.createElementNS("http://www.w3.org/2000/svg", "g");

    bare.dataset["sign"] = "leo";
    spinGroup.querySelector('[data-layer="sign-boundaries"]')?.append(bare);
    applySkyfieldSymbolMode(svg, spinGroup, "emojis");

    expect(
      bare.querySelector('text[data-symbol-kind="emoji"]')?.textContent,
    ).toBe("♌\uFE0F");
  });
});
