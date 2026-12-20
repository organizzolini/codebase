import {
  FILE_BY_SYMBOL,
  FILES_BY_COMPOSITE_SYMBOL,
  URL_BY_FILE,
  VARIATION_SELECTORS,
} from "../../../../../calendar-page/components/index-calendar/components/event-glyphs/hooks/use-event-icons/use-event-icons.constants";
import {
  SPACES,
  WORD_START,
} from "../../../../../layouts/components/layout-sections/components/layout-timeline/hooks/use-event-label/use-event-label.constants";

import {
  SKYFIELD_BODY_EMOJIS,
  SKYFIELD_EMOJI_FONT,
  SKYFIELD_LABEL_FONT,
  SKYFIELD_SIGN_EMOJIS,
  SKYFIELD_SVG_NAMESPACE,
  SKYFIELD_WHEEL_EMOJIS,
} from "./use-skyfield-camera.constants";

import type { CalendarSymbols } from "../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";

// 🌎 Public Functions

/** Applies `"glyphs"` (custom icons) or `"emojis"` mode to bodies, zodiac signs, and Wheel of the Year labels. */
export function applySkyfieldSymbolMode(
  svg: SVGSVGElement,
  spinGroup: SVGElement,
  mode: CalendarSymbols,
): void {
  updateBodySymbols(svg, spinGroup, mode);
  updateSignSymbols(svg, spinGroup, mode);
  updateWheelSymbols(svg, spinGroup, mode);
}

/** Ensures a color-tinting `<filter>` exists in `<defs>` for `color` and returns its ID. */
export function ensureSvgTintFilter(svg: SVGSVGElement, color: string): string {
  const id = `sky-tint-${color.replaceAll(/[^a-z\d]/giu, "").toLowerCase() || "default"}`;

  if (svg.querySelector(`#${id}`) !== null) {
    return id;
  }

  const defs =
    svg.querySelector("defs") ??
    svg.ownerDocument.createElementNS(SKYFIELD_SVG_NAMESPACE, "defs");

  if (defs.parentNode === null) {
    svg.append(defs);
  }

  const filter = svg.ownerDocument.createElementNS(
    SKYFIELD_SVG_NAMESPACE,
    "filter",
  );
  const flood = svg.ownerDocument.createElementNS(
    SKYFIELD_SVG_NAMESPACE,
    "feFlood",
  );
  const composite = svg.ownerDocument.createElementNS(
    SKYFIELD_SVG_NAMESPACE,
    "feComposite",
  );

  for (const [element, attributes] of [
    [filter, { "color-interpolation-filters": "sRGB", id }],
    [flood, { "flood-color": color, "flood-opacity": "1", result: "flood" }],
    [composite, { in: "flood", in2: "SourceAlpha", operator: "in" }],
  ] as const) {
    for (const [name, value] of Object.entries(attributes)) {
      element.setAttribute(name, value);
    }
  }

  filter.append(flood, composite);
  defs.append(filter);

  return id;
}

/** Builds an outlined SVG badge combining tinted glyph icons or emojis with optional text. */
export function formatSvgBadgeMarkup(
  options: Readonly<{
    color: string;
    filterId?: string | undefined;
    halo?: boolean | undefined;
    icons: readonly { file: string; url: string }[];
    iconY: number;
    symbolSource: string;
    text: string;
    textY: string;
  }>,
): string {
  const safeText = options.text
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

  if (options.icons.length > 0 && options.filterId !== undefined) {
    const iconWidth = options.icons.length * 13;
    const textWidth =
      options.text.length > 0 ? options.text.length * 6.2 + 3 : 0;
    const startX = -(iconWidth + textWidth) / 2;
    const halo =
      options.halo === true
        ? `<circle cx="${(startX + iconWidth / 2).toFixed(1)}" cy="0" r="8" fill="#04060f" fill-opacity="0.72"/>`
        : "";
    let images = "";

    for (const [index, icon] of options.icons.entries()) {
      images += `<image href="${icon.url}" x="${(startX + index * 13).toFixed(1)}" y="${options.iconY.toFixed(1)}" width="13" height="13" filter="url(#${options.filterId})" data-symbol-kind="glyph" data-icon="${icon.file}"/>`;
    }

    const textX = (startX + iconWidth + 3).toFixed(1);
    const label =
      safeText === ""
        ? ""
        : `<text x="${textX}" y="${options.textY}" text-anchor="start" fill="#04060f" stroke="#04060f" stroke-width="3.5" stroke-linejoin="round" font-size="11" font-weight="600" font-family="${SKYFIELD_LABEL_FONT}">${safeText}</text>` +
          `<text x="${textX}" y="${options.textY}" text-anchor="start" fill="${options.color}" font-size="11" font-weight="600" font-family="${SKYFIELD_LABEL_FONT}">${safeText}</text>`;

    return `${halo}${images}${label}`;
  }

  const emojiLabel = [options.symbolSource, safeText].filter(Boolean).join(" ");

  return (
    `<text x="0" y="${options.textY}" text-anchor="middle" fill="#04060f" stroke="#04060f" stroke-width="3.5" stroke-linejoin="round" font-size="11" font-weight="600" font-family="${SKYFIELD_EMOJI_FONT}" data-symbol-kind="emoji">${emojiLabel}</text>` +
    `<text x="0" y="${options.textY}" text-anchor="middle" fill="${options.color}" font-size="11" font-weight="600" font-family="${SKYFIELD_EMOJI_FONT}" data-symbol-kind="emoji">${emojiLabel}</text>`
  );
}

/** Resolves a Caelundas symbol string into its ordered icon asset files and URLs. */
export function resolveSkyfieldIconFiles(
  symbols: string,
): readonly { file: string; url: string }[] {
  const icons: { file: string; url: string }[] = [];

  for (const character of symbols) {
    if (VARIATION_SELECTORS.has(character)) {
      continue;
    }

    const files = FILES_BY_COMPOSITE_SYMBOL[character] ?? [
      FILE_BY_SYMBOL[character],
    ];

    for (const file of files) {
      const url = file === undefined ? undefined : URL_BY_FILE[file];

      if (file !== undefined && url !== undefined) {
        icons.push({ file, url });
      }
    }
  }

  return icons;
}

/** Splits leading event symbols from an English event name, matching `useEventLabel`. */
export function splitEventLabelSymbols(text: string): {
  label: string;
  symbols: string;
} {
  const boundary = text.search(WORD_START);
  const symbols =
    boundary <= 0 ? "" : text.slice(0, boundary).replaceAll(SPACES, "");

  return symbols === ""
    ? { label: text, symbols: "" }
    : { label: text.slice(boundary).trim(), symbols };
}

// 🔏 Private Functions

/** Appends tinted SVG `<image>` elements for one or more Caelundas glyph icons. */
function appendSvgSymbolIcons(
  group: SVGElement,
  filterId: string,
  options: Readonly<{
    icons: readonly { file: string; url: string }[];
    opacity?: string | undefined;
    size: number;
    startX: number;
    y: number;
  }>,
): void {
  const { ownerDocument } = group;

  for (const [index, icon] of options.icons.entries()) {
    const image = ownerDocument.createElementNS(
      SKYFIELD_SVG_NAMESPACE,
      "image",
    );
    const attributes: Record<string, string | undefined> = {
      "data-icon": icon.file,
      "data-symbol-kind": "glyph",
      filter: `url(#${filterId})`,
      height: String(options.size),
      href: icon.url,
      opacity: options.opacity,
      width: String(options.size),
      x: (options.startX + index * options.size).toFixed(1),
      y: options.y.toFixed(1),
    };

    for (const [name, value] of Object.entries(attributes)) {
      if (value !== undefined) {
        image.setAttribute(name, value);
      }
    }

    group.append(image);
  }
}

/** Appends an SVG `<text>` element with attributes and safe `textContent`. */
function appendSvgText(
  group: SVGElement,
  attributes: Readonly<Record<string, string | undefined>>,
  text: string,
): void {
  const element = group.ownerDocument.createElementNS(
    SKYFIELD_SVG_NAMESPACE,
    "text",
  );

  for (const [name, value] of Object.entries(attributes)) {
    if (value !== undefined) {
      element.setAttribute(name, value);
    }
  }

  element.textContent = text;
  group.append(element);
}

/** Caches original label metadata from an API-rendered `<text>` element onto its parent `<g>`. */
function readCachedLabel(marker: SVGElement): {
  fill: string;
  label: string;
  opacity: string;
  x: string;
} {
  const { dataset } = marker;

  if (dataset["symbolLabel"] === undefined) {
    const textNode = marker.querySelector("text");
    const rawText = textNode === null ? "" : textNode.textContent.trim();
    const spaceIndex = rawText.indexOf(" ");

    for (const [key, attribute, fallback] of [
      ["symbolFill", "fill", "#ffffff"],
      ["symbolOpacity", "fill-opacity", "1"],
      ["symbolX", "x", "10"],
    ] as const) {
      dataset[key] = textNode?.getAttribute(attribute) ?? fallback;
    }

    dataset["symbolLabel"] =
      spaceIndex === -1 ? rawText : rawText.slice(spaceIndex + 1).trim();
  }

  return {
    fill: String(dataset["symbolFill"]),
    label: dataset["symbolLabel"],
    opacity: String(dataset["symbolOpacity"]),
    x: String(dataset["symbolX"]),
  };
}

/** Replaces the symbol/label child of an upright marker group with a fresh `<g>` wrapper. */
function replaceMarkerSymbolGroup(marker: SVGElement): SVGElement {
  const replacement = marker.ownerDocument.createElementNS(
    SKYFIELD_SVG_NAMESPACE,
    "g",
  );

  replacement.dataset["skyfieldSymbol"] = "";

  const existing =
    marker.querySelector("[data-skyfield-symbol]") ??
    marker.querySelector("text");

  if (existing === null) {
    marker.append(replacement);
  } else {
    existing.replaceWith(replacement);
  }

  return replacement;
}

/** Switches `[data-layer="bodies"]` labels between custom glyph icons and emojis. */
function updateBodySymbols(
  svg: SVGSVGElement,
  spinGroup: SVGElement,
  mode: CalendarSymbols,
): void {
  for (const marker of spinGroup.querySelectorAll<SVGElement>(
    '[data-layer="bodies"] [data-body]',
  )) {
    const slug = marker.dataset["body"] ?? "";
    const emoji = SKYFIELD_BODY_EMOJIS[slug];

    if (emoji === undefined) {
      continue;
    }

    const { fill, label, x } = readCachedLabel(marker);
    const startX = Number(x) || 10;
    const icons = mode === "glyphs" ? resolveSkyfieldIconFiles(emoji) : [];
    const group = replaceMarkerSymbolGroup(marker);

    if (icons.length > 0) {
      appendSvgSymbolIcons(group, ensureSvgTintFilter(svg, fill), {
        icons,
        size: 13,
        startX,
        y: -6.5,
      });
      appendSvgText(
        group,
        {
          fill,
          "font-family": SKYFIELD_LABEL_FONT,
          "font-size": "12",
          "font-weight": "600",
          x: (startX + icons.length * 13 + 3).toFixed(1),
          y: "4",
        },
        label,
      );
    } else {
      appendSvgText(
        group,
        {
          "data-symbol-kind": "emoji",
          fill,
          "font-family": SKYFIELD_EMOJI_FONT,
          "font-size": "12",
          "font-weight": "600",
          x: startX.toFixed(1),
          y: "4",
        },
        `${emoji} ${label}`,
      );
    }
  }
}

/** Switches `[data-layer="sign-boundaries"]` paired boundary symbols between custom glyph icons and emojis. */
function updateSignSymbols(
  svg: SVGSVGElement,
  spinGroup: SVGElement,
  mode: CalendarSymbols,
): void {
  for (const marker of spinGroup.querySelectorAll<SVGElement>(
    '[data-layer="sign-boundaries"] [data-sign]',
  )) {
    const slug = marker.dataset["sign"] ?? "";
    const emoji = SKYFIELD_SIGN_EMOJIS[slug];

    if (emoji === undefined) {
      continue;
    }

    const { fill, opacity } = readCachedLabel(marker);
    const icons = mode === "glyphs" ? resolveSkyfieldIconFiles(emoji) : [];
    const group = replaceMarkerSymbolGroup(marker);

    if (icons.length > 0) {
      appendSvgSymbolIcons(group, ensureSvgTintFilter(svg, fill), {
        icons,
        opacity,
        size: 15,
        startX: -7.5,
        y: -7.5,
      });
    } else {
      appendSvgText(
        group,
        {
          "data-symbol-kind": "emoji",
          fill,
          "fill-opacity": opacity,
          "font-family": SKYFIELD_EMOJI_FONT,
          "font-size": "13",
          "text-anchor": "middle",
          x: "0",
          y: "5",
        },
        emoji,
      );
    }
  }
}

/** Switches `[data-layer="wheel-of-the-year"]` labels between custom glyph icons and emojis. */
function updateWheelSymbols(
  svg: SVGSVGElement,
  spinGroup: SVGElement,
  mode: CalendarSymbols,
): void {
  for (const marker of spinGroup.querySelectorAll<SVGElement>(
    '[data-layer="wheel-of-the-year"] [data-wheel]',
  )) {
    const slug = marker.dataset["wheel"] ?? "";
    const emoji = SKYFIELD_WHEEL_EMOJIS[slug];

    if (emoji === undefined) {
      continue;
    }

    const { fill, label, opacity } = readCachedLabel(marker);
    const icons = mode === "glyphs" ? resolveSkyfieldIconFiles(emoji) : [];
    const estimatedWidth = icons.length * 13 + 3 + label.length * 6.2;
    const iconStartX = -estimatedWidth / 2;
    const group = replaceMarkerSymbolGroup(marker);

    if (icons.length > 0) {
      appendSvgSymbolIcons(group, ensureSvgTintFilter(svg, fill), {
        icons,
        opacity,
        size: 13,
        startX: iconStartX,
        y: -6.5,
      });
      appendSvgText(
        group,
        {
          fill,
          "fill-opacity": opacity,
          "font-family": SKYFIELD_LABEL_FONT,
          "font-size": "11",
          "font-weight": "600",
          "text-anchor": "start",
          x: (iconStartX + icons.length * 13 + 3).toFixed(1),
          y: "4",
        },
        label,
      );
    } else {
      appendSvgText(
        group,
        {
          "data-symbol-kind": "emoji",
          fill,
          "fill-opacity": opacity,
          "font-family": SKYFIELD_EMOJI_FONT,
          "font-size": "11",
          "font-weight": "600",
          "text-anchor": "middle",
          x: "0",
          y: "4",
        },
        `${emoji} ${label}`,
      );
    }
  }
}
