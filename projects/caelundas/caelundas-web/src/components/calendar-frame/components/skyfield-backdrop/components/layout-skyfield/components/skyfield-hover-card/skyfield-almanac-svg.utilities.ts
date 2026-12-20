import { DEFAULT_CALENDAR_SYMBOLS } from "../../../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.constants";
import {
  ensureSvgTintFilter,
  formatSvgBadgeMarkup,
  resolveSkyfieldIconFiles,
  splitEventLabelSymbols,
} from "../../../../hooks/use-skyfield-camera/skyfield-symbols.utilities";
import { SKYFIELD_ASPECT_EMOJIS } from "../../../../hooks/use-skyfield-camera/use-skyfield-camera.constants";
import {
  FALLBACK_LUNAR_PHASE_ANGLES,
  SKYFIELD_MOTION_STYLES,
} from "../../layout-skyfield.constants";

import type { CalendarSymbols } from "../../../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type { SkyfieldBodyPoint } from "../../../../hooks/use-skyfield-camera/use-skyfield-camera.types";
import type {
  SkyfieldAlmanacAspect,
  SkyfieldAlmanacEclipse,
  SkyfieldAlmanacSnapshot,
  SkyfieldBodyDetail,
  SkyfieldBodyEventDetail,
} from "../../../../hooks/use-skyfield/skyfield.types";

// 🌎 Public Functions

/** Renders client-side aspect chords, Sun–Moon eclipse chords, and body glows from `calendarEvents`. */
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
  const detailBySlug = new Map(
    context.bodyDetails.map((detail) => [detail.slug, detail]),
  );
  const svgElement = spinGroup.closest("svg");
  const symbols = context.symbols ?? DEFAULT_CALENDAR_SYMBOLS;
  const renderContext = {
    bodies: context.bodies,
    detailBySlug,
    glyphSvg:
      symbols === "glyphs" && svgElement instanceof SVGSVGElement
        ? svgElement
        : undefined,
    lunarPhaseDegrees: computeLunarPhaseDegrees(detailBySlug),
    transformSuffix: context.transformSuffix,
  };
  const aspectLines: string[] = [];
  const aspectLabels: string[] = [];

  for (const aspect of context.almanac.aspects) {
    const entry = formatAspectEntry(aspect, renderContext);

    if (entry !== undefined) {
      aspectLines.push(entry.line);
      aspectLabels.push(entry.label);
    }
  }

  replaceSvgLayer(
    spinGroup,
    "aspects",
    aspectLines.length > 0
      ? `<g data-layer="aspects">${aspectLines.join("")}${aspectLabels.join("")}</g>`
      : "",
  );
  replaceSvgLayer(
    spinGroup,
    "eclipses",
    buildEclipsesMarkup(context.almanac.eclipses, renderContext),
  );
  replaceSvgLayer(
    spinGroup,
    "body-overlays",
    buildBodyOverlaysMarkup(context.almanac.bodyEvents, renderContext),
  );
}

// 🔏 Private Functions

/** Builds `<g data-layer="body-overlays">` markup for retrograde, synodic, moon phase, apsis, helios, and dignity shapes. */
function buildBodyOverlaysMarkup(
  bodyEvents: ReadonlyMap<string, readonly SkyfieldBodyEventDetail[]>,
  context: Readonly<{
    bodies: ReadonlyMap<string, SkyfieldBodyPoint>;
    detailBySlug: ReadonlyMap<string, SkyfieldBodyDetail>;
    lunarPhaseDegrees: number | undefined;
    transformSuffix: string;
  }>,
): string {
  const groups: string[] = [];
  const formatters: Record<
    SkyfieldBodyEventDetail["kind"],
    (bodyRadius: number, eventSlug: string, phaseDegrees?: number) => string
  > = {
    dignity: formatDignityShape,
    helios: formatHeliosShape,
    lunar_apsis: formatApsisShape,
    lunar_phase: formatLunarPhaseShape,
    motion: formatMotionShape,
    synodic: formatSynodicShape,
  };

  for (const [slug, events] of bodyEvents) {
    const point = context.bodies.get(slug);

    if (point === undefined || events.length === 0) {
      continue;
    }

    const radius = context.detailBySlug.get(slug)?.radius ?? 5;
    let shapes = "";

    for (const entry of events) {
      shapes += formatters[entry.kind](
        radius,
        entry.slug,
        context.lunarPhaseDegrees,
      );
    }

    const x = point.x.toFixed(1);
    const y = point.y.toFixed(1);

    groups.push(
      `<g data-skyfield-upright="" data-body="${slug}" data-overlay-body="${slug}" data-x="${x}" data-y="${y}" ` +
        `transform="translate(${x} ${y}) ${context.transformSuffix}">${shapes}</g>`,
    );
  }

  return groups.length > 0
    ? `<g data-layer="body-overlays" style="pointer-events:none">${groups.join("")}</g>`
    : "";
}

/** Builds `<g data-layer="eclipses">` markup connecting Sun and Moon like aspect chords. */
function buildEclipsesMarkup(
  eclipses: readonly SkyfieldAlmanacEclipse[],
  context: Readonly<{
    bodies: ReadonlyMap<string, SkyfieldBodyPoint>;
    glyphSvg: SVGSVGElement | undefined;
    transformSuffix: string;
  }>,
): string {
  const sun = context.bodies.get("sun");
  const moon = context.bodies.get("moon");

  if (sun === undefined || moon === undefined || eclipses.length === 0) {
    return "";
  }

  const points = `${sun.x.toFixed(1)},${sun.y.toFixed(1)} ${moon.x.toFixed(1)},${moon.y.toFixed(1)}`;
  const midX = ((sun.x + moon.x) / 2).toFixed(1);
  const midY = ((sun.y + moon.y) / 2).toFixed(1);
  let markup = "";

  for (const eclipse of eclipses) {
    const { label, symbols: leading } = splitEventLabelSymbols(eclipse.name);
    const symbolSource =
      leading || (eclipse.kind === "solar" ? "☀\uFE0F" : "🌙");
    const [filterId, icons] =
      context.glyphSvg === undefined
        ? [undefined, []]
        : [
            ensureSvgTintFilter(context.glyphSvg, eclipse.color),
            resolveSkyfieldIconFiles(symbolSource),
          ];
    const labelMarkup = formatSvgBadgeMarkup({
      color: eclipse.color,
      filterId,
      icons,
      iconY: -15.5,
      symbolSource,
      text: label,
      textY: "-6",
    });

    markup +=
      `<polyline data-body-a="sun" data-body-b="moon" points="${points}" stroke="${eclipse.color}" stroke-opacity="0.24" stroke-width="6" fill="none" stroke-linecap="round"/>` +
      `<polyline data-eclipse="${eclipse.kind}" data-eclipse-name="${escapeSvg(eclipse.name)}" data-eclipse-glyph="${eclipse.glyph}" data-event-id="${escapeSvg(eclipse.eventId)}" data-body-a="sun" data-body-b="moon" points="${points}" stroke="${eclipse.color}" stroke-opacity="0.95" stroke-width="2.4" stroke-dasharray="6 3" fill="none" stroke-linecap="round"/>` +
      `<g data-skyfield-upright="" data-x="${midX}" data-y="${midY}" data-eclipse="${eclipse.kind}" data-body-a="sun" data-body-b="moon" transform="translate(${midX} ${midY}) ${context.transformSuffix}">${labelMarkup}</g>`;
  }

  return `<g data-layer="eclipses">${markup}</g>`;
}

/** Computes Sun–Moon ecliptic elongation in degrees when both bodies are present. */
function computeLunarPhaseDegrees(
  detailBySlug: ReadonlyMap<string, SkyfieldBodyDetail>,
): number | undefined {
  const sun = detailBySlug.get("sun");
  const moon = detailBySlug.get("moon");

  return sun !== undefined && moon !== undefined
    ? (((moon.eclipticLongitudeDegrees - sun.eclipticLongitudeDegrees) % 360) +
        360) %
        360
    : undefined;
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

/** Escapes special XML characters for safe SVG attribute and text output. */
function escapeSvg(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

/** Renders lunar apsis ring around the Moon. */
function formatApsisShape(radius: number, slug: string): string {
  const close = slug === "perigee" || slug === "advancing";
  const ring = (radius * (close ? 2.8 : 3.5)).toFixed(1);

  return (
    `<circle data-lunar-apsis="${slug}" r="${ring}" fill="none" ` +
    `stroke="${close ? "#fb923c" : "#94a3b8"}" stroke-opacity="0.75" stroke-width="1.3" ` +
    `stroke-dasharray="${close ? "2 2" : "4 3"}"/>`
  );
}

/** Formats one aspect chord polyline and midpoint label when both bodies are plotted. */
function formatAspectEntry(
  aspect: Readonly<SkyfieldAlmanacAspect>,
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

  return {
    label: `<g data-skyfield-upright="" data-x="${midX}" data-y="${midY}" data-aspect="${escapeSvg(aspect.slug)}" data-body-a="${aspect.bodyASlug}" data-body-b="${aspect.bodyBSlug}" transform="translate(${midX} ${midY}) ${context.transformSuffix}">${labelMarkup}</g>`,
    line: `<polyline data-aspect="${escapeSvg(aspect.slug)}" data-aspect-name="${escapeSvg(aspect.name)}" data-aspect-glyph="${escapeSvg(aspect.glyph)}" data-angle="${angleAttribute}"${compound} data-event-id="${escapeSvg(aspect.eventId)}" data-body-a="${aspect.bodyASlug}" data-body-b="${aspect.bodyBSlug}" points="${points}" ${formatAspectStroke(aspect)} fill="none" stroke-linecap="round"/>`,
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

/** Renders essential dignity diamond around a body. */
function formatDignityShape(radius: number, slug: string): string {
  const size = (radius * 2.9).toFixed(1);
  const color =
    slug === "domicile" || slug === "exaltation" ? "#fde047" : "#f87171";

  return (
    `<polygon data-dignity="${slug}" points="0,-${size} ${size},0 0,${size} -${size},0" ` +
    `fill="none" stroke="${color}" stroke-opacity="0.65" stroke-width="1"/>`
  );
}

/** Renders perihelion/aphelion solar distance ring around the Sun. */
function formatHeliosShape(radius: number, slug: string): string {
  const warm = slug === "perihelion" || slug === "advancing";

  return (
    `<circle data-helios="${slug}" r="${(radius * 3.1).toFixed(1)}" fill="none" ` +
    `stroke="${warm ? "#f59e0b" : "#93c5fd"}" stroke-opacity="0.7" stroke-width="1.4" ` +
    `stroke-dasharray="${warm ? "3 2" : "5 3"}"/>`
  );
}

/** Renders a translucent Moon disc filled precisely to the current Sun–Moon phase angle. */
function formatLunarPhaseShape(
  radius: number,
  slug: string,
  phaseDegrees?: number,
): string {
  const angle = phaseDegrees ?? FALLBACK_LUNAR_PHASE_ANGLES[slug] ?? 180;
  const disc = Math.max(14, radius * 2.8);
  const rText = disc.toFixed(1);
  const cos = Math.cos((angle * Math.PI) / 180);
  const illumination = (1 - cos) / 2;
  const wrapper = `data-lunar-phase="${slug}" data-lunar-elongation="${angle.toFixed(1)}" data-lunar-illumination="${String(Math.round(illumination * 100))}%"`;

  if (illumination <= 0.015) {
    return (
      `<g ${wrapper}>` +
      `<circle r="${rText}" fill="#04060f" fill-opacity="0.72" ` +
      `stroke="#94a3b8" stroke-opacity="0.88" stroke-width="1.3" stroke-dasharray="2.5 2.5"/></g>`
    );
  }

  if (illumination >= 0.985) {
    return (
      `<g ${wrapper}>` +
      `<circle r="${(disc * 1.18).toFixed(1)}" fill="#fef9c3" fill-opacity="0.16"/>` +
      `<circle data-lunar-lit="" r="${rText}" fill="#fef9c3" fill-opacity="0.58" ` +
      `stroke="#fef08a" stroke-opacity="0.92" stroke-width="1.4"/></g>`
    );
  }

  const [outerSweep, innerSweep] =
    angle < 180 ? [1, cos < 0 ? 1 : 0] : [0, cos > 0 ? 1 : 0];
  const terminatorRx = Math.max(0.01, disc * Math.abs(cos)).toFixed(1);

  return (
    `<g ${wrapper}>` +
    `<circle r="${rText}" fill="#060916" fill-opacity="0.68" stroke="#cbd5e1" stroke-opacity="0.78" stroke-width="1.2"/>` +
    `<path data-lunar-lit="" d="M 0 -${rText} A ${rText} ${rText} 0 0 ${String(outerSweep)} 0 ${rText} ` +
    `A ${terminatorRx} ${rText} 0 0 ${String(innerSweep)} 0 -${rText} Z" ` +
    `fill="#fef9c3" fill-opacity="0.58"/></g>`
  );
}

/** Renders clockwise (prograde), counterclockwise (retrograde), or station indicator around a body. */
function formatMotionShape(radius: number, slug: string): string {
  if (slug === "station") {
    return (
      `<g data-motion="station">` +
      `<circle r="${(radius * 3.4).toFixed(1)}" fill="#fbbf24" fill-opacity="0.22" ` +
      `stroke="#fbbf24" stroke-opacity="0.95" stroke-width="1.6"/>` +
      `<circle r="${(radius * 2.2).toFixed(1)}" fill="none" stroke="#fde68a" stroke-width="1.1"/></g>`
    );
  }

  const style =
    slug === "retrograde"
      ? SKYFIELD_MOTION_STYLES.retrograde
      : SKYFIELD_MOTION_STYLES.prograde;
  const ring = Math.max(style.minimumRing, radius * style.scale);
  const endX = ring * 0.819;
  const endY = ring * 0.574;
  const [rText, ry, startX, leadX] = [
    ring.toFixed(1),
    endY.toFixed(1),
    (-style.sign * endX).toFixed(1),
    (style.sign * endX).toFixed(1),
  ];
  const [tipX, tipY, outerX, outerY, innerX, innerY] = [
    style.sign * (endX + 1.38),
    -endY + 1.97,
    style.sign * (endX + 1.06),
    -endY - 3.19,
    style.sign * (endX - 3.36),
    -endY - 0.09,
  ];
  const topArrow = `${tipX.toFixed(1)},${tipY.toFixed(1)} ${outerX.toFixed(1)},${outerY.toFixed(1)} ${innerX.toFixed(1)},${innerY.toFixed(1)}`;
  const bottomArrow = `${(-tipX).toFixed(1)},${(-tipY).toFixed(1)} ${(-outerX).toFixed(1)},${(-outerY).toFixed(1)} ${(-innerX).toFixed(1)},${(-innerY).toFixed(1)}`;

  return (
    `<g data-motion="${style.label}" data-motion-direction="${style.direction}">` +
    `<circle r="${rText}" fill="${style.color}" fill-opacity="${style.glowOpacity}"/>` +
    `<path d="M ${startX} -${ry} A ${rText} ${rText} 0 0 ${style.sweep} ${leadX} -${ry}" ` +
    `fill="none" stroke="${style.color}" stroke-opacity="${style.opacity}" stroke-width="${style.width}" stroke-linecap="round"/>` +
    `<path d="M ${leadX} ${ry} A ${rText} ${rText} 0 0 ${style.sweep} ${startX} ${ry}" ` +
    `fill="none" stroke="${style.color}" stroke-opacity="${style.opacity}" stroke-width="${style.width}" stroke-linecap="round"/>` +
    `<polygon points="${topArrow}" fill="${style.color}" fill-opacity="${style.opacity}"/>` +
    `<polygon points="${bottomArrow}" fill="${style.color}" fill-opacity="${style.opacity}"/></g>`
  );
}

/** Renders a synodic phase crescent arc or peak diamond around a planet. */
function formatSynodicShape(radius: number, slug: string): string {
  if (
    slug.includes("brightest") ||
    slug.includes("elongation") ||
    slug.includes("opposition")
  ) {
    const peak = (radius * 3.4).toFixed(1);

    return (
      `<polygon data-synodic="${slug}" points="0,-${peak} ${peak},0 0,${peak} -${peak},0" ` +
      `fill="#fde047" fill-opacity="0.2" stroke="#fde047" stroke-opacity="0.9" stroke-width="1.4"/>`
    );
  }

  const ring = (radius * 2.9).toFixed(1);
  const isMorning = slug.includes("morning") || slug.includes("rise");
  const color = isMorning ? "#fbbf24" : "#818cf8";
  const sweep = isMorning ? 1 : 0;

  return (
    `<path data-synodic="${slug}" d="M 0 -${ring} A ${ring} ${ring} 0 0 ${String(sweep)} 0 ${ring}" ` +
    `fill="none" stroke="${color}" stroke-opacity="0.9" stroke-width="2" stroke-linecap="round"/>`
  );
}

/** Replaces or removes one named `<g data-layer="...">` inside `[data-skyfield-spin]`. */
function replaceSvgLayer(
  spinGroup: SVGElement,
  layerName: string,
  markup: string,
): void {
  const existing = spinGroup.querySelector(`[data-layer="${layerName}"]`);
  const replacement =
    markup.length === 0
      ? null
      : new DOMParser()
          .parseFromString(
            `<svg xmlns="http://www.w3.org/2000/svg">${markup}</svg>`,
            "image/svg+xml",
          )
          .querySelector(`[data-layer="${layerName}"]`);

  if (replacement === null) {
    existing?.remove();

    return;
  }

  const imported = spinGroup.ownerDocument.importNode(replacement, true);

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
