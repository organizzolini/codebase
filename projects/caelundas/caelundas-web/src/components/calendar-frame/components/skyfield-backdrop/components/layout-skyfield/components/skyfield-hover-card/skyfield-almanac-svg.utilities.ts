import { DEFAULT_CALENDAR_SYMBOLS } from "../../../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.constants";
import {
  ensureSvgTintFilter,
  formatSvgBadgeMarkup,
  resolveSkyfieldIconFiles,
} from "../../../../hooks/use-skyfield-camera/skyfield-symbols.utilities";
import {
  SKYFIELD_ASPECT_EMOJIS,
  SKYFIELD_SVG_NAMESPACE,
} from "../../../../hooks/use-skyfield-camera/use-skyfield-camera.constants";

import {
  buildBodyOverlaysLayer,
  buildEclipsesLayer,
  escapeSvg,
} from "./skyfield-body-shapes.utilities";

import type { CalendarSymbols } from "../../../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type { SkyfieldBodyPoint } from "../../../../hooks/use-skyfield-camera/use-skyfield-camera.types";
import type {
  SkyfieldAlmanacAspect,
  SkyfieldAlmanacSnapshot,
  SkyfieldBodyDetail,
} from "../../../../hooks/use-skyfield/skyfield.types";

// 🌎 Public Functions

/** Renders or reconciles client-side aspect chords, Sun–Moon eclipse chords, and body glows from `calendarEvents`. */
export function applySkyfieldAlmanacSvg(
  spinGroup: SVGElement,
  context: Readonly<{
    almanac: SkyfieldAlmanacSnapshot;
    bodies: ReadonlyMap<string, SkyfieldBodyPoint>;
    bodyDetails: readonly SkyfieldBodyDetail[];
    symbols?: CalendarSymbols | undefined;
    transformSuffix: string;
  }>,
): void {
  const renderContext = createRenderContext(spinGroup, context);
  const diff = createAspectDiff(spinGroup);

  for (const aspect of context.almanac.aspects) {
    const key = `${renderContext.symbols}|${aspect.slug}|${aspect.bodyASlug}|${aspect.bodyBSlug}|${aspect.eventId}`;
    const pair = diff.existingPairs.get(key);

    if (pair?.line !== undefined && pair.label !== undefined) {
      if (
        updateAspectPair(
          { label: pair.label, line: pair.line },
          aspect,
          renderContext,
        )
      ) {
        diff.activeKeys.add(key);
      }
    } else {
      const entry = formatAspectEntry(aspect, key, renderContext);

      if (entry !== undefined) {
        diff.activeKeys.add(key);
        diff.added.push(entry);
      }
    }
  }

  commitAspectsLayer(spinGroup, diff);
  replaceSvgLayer(
    spinGroup,
    "eclipses",
    buildEclipsesLayer(context.almanac.eclipses, renderContext),
  );
  replaceSvgLayer(
    spinGroup,
    "body-overlays",
    buildBodyOverlaysLayer(context.almanac.bodyEvents, renderContext),
  );
}

// 🔏 Private Functions

/** Inserts newly added aspect polylines before existing labels and appends their midpoint badges. */
function appendAspectMarkup(
  layer: SVGElement,
  added: readonly { label: string; line: string }[],
): void {
  let lines = "";
  let labels = "";

  for (const entry of added) {
    lines += entry.line;
    labels += entry.label;
  }

  const parsed = new DOMParser().parseFromString(
    `<svg xmlns="${SKYFIELD_SVG_NAMESPACE}">${lines}${labels}</svg>`,
    "image/svg+xml",
  ).documentElement;
  const firstLabel = layer.querySelector("[data-aspect-label]");

  for (const node of parsed.children) {
    const imported = layer.ownerDocument.importNode(node, true);

    if (imported.tagName.toLowerCase() === "polyline" && firstLabel !== null) {
      firstLabel.before(imported);
    } else {
      layer.append(imported);
    }
  }
}

/** Reconciles `<g data-layer="aspects">` in place by removing exited aspects and inserting only newly entered ones. */
function commitAspectsLayer(
  spinGroup: SVGElement,
  diff: Readonly<{
    activeKeys: ReadonlySet<string>;
    added: readonly { label: string; line: string }[];
    existingPairs: ReadonlyMap<
      string,
      { label?: SVGElement; line?: SVGElement }
    >;
    layer: null | SVGElement;
  }>,
): void {
  if (diff.activeKeys.size === 0) {
    diff.layer?.remove();

    return;
  }

  const layer = ensureAspectsLayer(spinGroup, diff.layer);

  for (const [key, pair] of diff.existingPairs) {
    if (!diff.activeKeys.has(key)) {
      pair.line?.remove();
      pair.label?.remove();
    }
  }

  if (diff.added.length > 0) {
    appendAspectMarkup(layer, diff.added);
  }
}

/** Computes angular separation in degrees between two bodies if both details are known. */
function computeSeparation(
  bodyA: SkyfieldBodyDetail | undefined,
  bodyB: SkyfieldBodyDetail | undefined,
): number | undefined {
  if (bodyA === undefined || bodyB === undefined) {
    return undefined;
  }

  return Math.abs(
    ((((bodyA.eclipticLongitudeDegrees - bodyB.eclipticLongitudeDegrees + 540) %
      360) +
      360) %
      360) -
      180,
  );
}

/** Indexes existing aspect polyline/label pairs inside `<g data-layer="aspects">` for reconciliation. */
function createAspectDiff(spinGroup: SVGElement): {
  activeKeys: Set<string>;
  added: { label: string; line: string }[];
  existingPairs: Map<string, { label?: SVGElement; line?: SVGElement }>;
  layer: null | SVGElement;
} {
  const layer = spinGroup.querySelector<SVGElement>('[data-layer="aspects"]');
  const existingPairs = new Map<
    string,
    { label?: SVGElement; line?: SVGElement }
  >();

  for (const child of layer?.children ?? []) {
    if (!(child instanceof SVGElement)) {
      continue;
    }

    const key = child.dataset["aspectKey"];

    if (key === undefined) {
      continue;
    }

    const pair = existingPairs.get(key) ?? {};

    if (child.tagName.toLowerCase() === "polyline") {
      pair.line = child;
    } else {
      pair.label = child;
    }

    existingPairs.set(key, pair);
  }

  return { activeKeys: new Set(), added: [], existingPairs, layer };
}

/** Builds shared body lookup and glyph SVG context for one almanac render pass. */
function createRenderContext(
  spinGroup: SVGElement,
  context: Readonly<{
    bodies: ReadonlyMap<string, SkyfieldBodyPoint>;
    bodyDetails: readonly SkyfieldBodyDetail[];
    symbols?: CalendarSymbols | undefined;
    transformSuffix: string;
  }>,
): {
  bodies: ReadonlyMap<string, SkyfieldBodyPoint>;
  detailBySlug: Map<string, SkyfieldBodyDetail>;
  glyphSvg: SVGSVGElement | undefined;
  symbols: CalendarSymbols;
  transformSuffix: string;
} {
  const detailBySlug = new Map<string, SkyfieldBodyDetail>();

  for (const detail of context.bodyDetails) {
    detailBySlug.set(detail.slug, detail);
  }

  const svgElement = spinGroup.closest("svg");
  const symbols = context.symbols ?? DEFAULT_CALENDAR_SYMBOLS;

  return {
    bodies: context.bodies,
    detailBySlug,
    glyphSvg:
      symbols === "glyphs" && svgElement instanceof SVGSVGElement
        ? svgElement
        : undefined,
    symbols,
    transformSuffix: context.transformSuffix,
  };
}

/** Returns an existing `<g data-layer="aspects">` or inserts a fresh one before `[data-layer="bodies"]`. */
function ensureAspectsLayer(
  spinGroup: SVGElement,
  existingLayer: null | SVGElement,
): SVGElement {
  if (existingLayer !== null) {
    return existingLayer;
  }

  const layer = spinGroup.ownerDocument.createElementNS(
    SKYFIELD_SVG_NAMESPACE,
    "g",
  );

  layer.dataset["layer"] = "aspects";

  const bodiesLayer = spinGroup.querySelector('[data-layer="bodies"]');

  if (bodiesLayer === null) {
    spinGroup.append(layer);
  } else {
    bodiesLayer.before(layer);
  }

  return layer;
}

/** Formats one aspect chord polyline and midpoint label when both bodies are plotted. */
function formatAspectEntry(
  aspect: Readonly<SkyfieldAlmanacAspect>,
  aspectKey: string,
  context: Readonly<{
    bodies: ReadonlyMap<string, SkyfieldBodyPoint>;
    detailBySlug: ReadonlyMap<string, SkyfieldBodyDetail>;
    glyphSvg: SVGSVGElement | undefined;
    transformSuffix: string;
  }>,
): undefined | { label: string; line: string } {
  const posA = context.bodies.get(aspect.bodyASlug);
  const posB = context.bodies.get(aspect.bodyBSlug);

  if (posA === undefined || posB === undefined) {
    return undefined;
  }

  const angle = computeSeparation(
    context.detailBySlug.get(aspect.bodyASlug),
    context.detailBySlug.get(aspect.bodyBSlug),
  );
  const points = `${posA.x.toFixed(1)},${posA.y.toFixed(1)} ${posB.x.toFixed(1)},${posB.y.toFixed(1)}`;
  const midX = ((posA.x + posB.x) / 2).toFixed(1);
  const midY = ((posA.y + posB.y) / 2).toFixed(1);
  const [compound, key] =
    aspect.compoundSlug === undefined
      ? ["", aspect.slug]
      : [
          ` data-compound="${escapeSvg(aspect.compoundSlug)}"`,
          aspect.compoundSlug,
        ];
  const [angleAttribute, angleText] =
    angle === undefined
      ? ["0.0", ""]
      : [angle.toFixed(1), `${angle.toFixed(1)}°`];
  const symbolSource = SKYFIELD_ASPECT_EMOJIS[key] ?? aspect.glyph;
  const [filterId, icons] =
    context.glyphSvg === undefined
      ? [undefined, []]
      : [
          ensureSvgTintFilter(context.glyphSvg, aspect.color),
          resolveSkyfieldIconFiles(symbolSource),
        ];
  const labelMarkup = formatSvgBadgeMarkup({
    color: aspect.color,
    filterId,
    halo: true,
    icons,
    iconY: -6.5,
    symbolSource,
    text: angleText,
    textY: "4",
  });
  const escapedKey = escapeSvg(aspectKey);

  return {
    label: `<g data-skyfield-upright="" data-aspect-label="" data-aspect-key="${escapedKey}" data-symbol-source="${escapeSvg(symbolSource)}" data-x="${midX}" data-y="${midY}" data-aspect="${escapeSvg(aspect.slug)}" data-body-a="${aspect.bodyASlug}" data-body-b="${aspect.bodyBSlug}" transform="translate(${midX} ${midY}) ${context.transformSuffix}">${labelMarkup}</g>`,
    line: `<polyline data-aspect-key="${escapedKey}" data-aspect="${escapeSvg(aspect.slug)}" data-aspect-name="${escapeSvg(aspect.name)}" data-aspect-glyph="${escapeSvg(aspect.glyph)}" data-angle="${angleAttribute}"${compound} data-event-id="${escapeSvg(aspect.eventId)}" data-body-a="${aspect.bodyASlug}" data-body-b="${aspect.bodyBSlug}" points="${points}" ${formatAspectStroke(aspect)} fill="none" stroke-linecap="round"/>`,
  };
}

/** Formats SVG stroke attributes for one aspect group. */
function formatAspectStroke(aspect: Readonly<SkyfieldAlmanacAspect>): string {
  const dash =
    aspect.group === "minor"
      ? ' stroke-dasharray="4 4"'
      : aspect.group === "specialty"
        ? ' stroke-dasharray="2 3"'
        : "";
  const opacity =
    aspect.group === "compound"
      ? "0.9"
      : aspect.group === "major"
        ? "0.78"
        : "0.6";
  const width = aspect.group === "compound" ? "2" : "1.35";

  return `stroke="${aspect.color}" stroke-opacity="${opacity}" stroke-width="${width}"${dash}`;
}

/** Formats updated angle text for an existing aspect badge in glyph or emoji mode. */
function formatUpdatedAspectText(
  label: SVGElement,
  angleText: string,
  hasGlyphSvg: boolean,
): string {
  if (
    hasGlyphSvg &&
    label.querySelector('image[data-symbol-kind="glyph"]') !== null
  ) {
    return angleText;
  }

  const prefix = label.dataset["symbolSource"] ?? "";

  if (prefix === "") {
    return angleText;
  }

  return angleText === "" ? prefix : `${prefix} ${angleText}`;
}

/** Inserts a layer element before `[data-layer="bodies"]` or replaces `existing` in place. */
function mountSvgLayer(
  spinGroup: SVGElement,
  existing: null | SVGElement,
  imported: SVGElement,
): void {
  if (existing !== null) {
    existing.replaceWith(imported);

    return;
  }

  const bodiesLayer = spinGroup.querySelector('[data-layer="bodies"]');

  if (bodiesLayer === null) {
    spinGroup.append(imported);
  } else {
    bodiesLayer.before(imported);
  }
}

/** Replaces or removes one named `<g data-layer="...">` when its signature changed. */
function replaceSvgLayer(
  spinGroup: SVGElement,
  layerName: string,
  layer: Readonly<{ markup: string; signature: string }>,
): void {
  const existing = spinGroup.querySelector<SVGElement>(
    `[data-layer="${layerName}"]`,
  );

  if (existing?.dataset["layerSignature"] === layer.signature) {
    return;
  }

  const replacement =
    layer.markup.length === 0
      ? null
      : new DOMParser()
          .parseFromString(
            `<svg xmlns="${SKYFIELD_SVG_NAMESPACE}">${layer.markup}</svg>`,
            "image/svg+xml",
          )
          .querySelector<SVGElement>(`[data-layer="${layerName}"]`);

  if (replacement === null) {
    existing?.remove();

    return;
  }

  const imported = spinGroup.ownerDocument.importNode(replacement, true);

  imported.dataset["layerSignature"] = layer.signature;
  mountSvgLayer(spinGroup, existing, imported);
}

/** Updates one continuing aspect chord's coordinates and angle text in place without replacing DOM nodes. */
function updateAspectPair(
  pair: Readonly<{ label: SVGElement; line: SVGElement }>,
  aspect: Readonly<SkyfieldAlmanacAspect>,
  context: Readonly<{
    bodies: ReadonlyMap<string, SkyfieldBodyPoint>;
    detailBySlug: ReadonlyMap<string, SkyfieldBodyDetail>;
    glyphSvg: SVGSVGElement | undefined;
    transformSuffix: string;
  }>,
): boolean {
  const posA = context.bodies.get(aspect.bodyASlug);
  const posB = context.bodies.get(aspect.bodyBSlug);

  if (posA === undefined || posB === undefined) {
    return false;
  }

  const angle = computeSeparation(
    context.detailBySlug.get(aspect.bodyASlug),
    context.detailBySlug.get(aspect.bodyBSlug),
  );
  const angleText = angle === undefined ? "" : `${angle.toFixed(1)}°`;
  const midX = ((posA.x + posB.x) / 2).toFixed(1);
  const midY = ((posA.y + posB.y) / 2).toFixed(1);

  pair.line.dataset["angle"] = angle === undefined ? "0.0" : angle.toFixed(1);
  pair.line.setAttribute(
    "points",
    `${posA.x.toFixed(1)},${posA.y.toFixed(1)} ${posB.x.toFixed(1)},${posB.y.toFixed(1)}`,
  );
  pair.label.setAttribute(
    "transform",
    `translate(${midX} ${midY}) ${context.transformSuffix}`,
  );

  const displayText = formatUpdatedAspectText(
    pair.label,
    angleText,
    context.glyphSvg !== undefined,
  );

  for (const textNode of pair.label.querySelectorAll("text")) {
    textNode.textContent = displayText;
  }

  return true;
}
