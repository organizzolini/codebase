import {
  ensureSvgTintFilter,
  formatSvgBadgeMarkup,
  resolveSkyfieldIconFiles,
  splitEventLabelSymbols,
} from "../../../../hooks/use-skyfield-camera/skyfield-symbols.utilities";
import { resolveSkyfieldOutline } from "../../../../hooks/use-skyfield-overrides/skyfield-store.utilities";
import {
  FALLBACK_LUNAR_PHASE_ANGLES,
  SKYFIELD_MOTION_STYLES,
  SKYFIELD_NEUTRAL_OUTLINE_COLOR,
  SKYFIELD_OUTLINE_RADIUS,
  SKYFIELD_OUTLINE_SIZES,
  SKYFIELD_SHAPE_REACHES,
} from "../../layout-skyfield.constants";

import type { CalendarSymbols } from "../../../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type {
  SkyfieldAlmanacEclipse,
  SkyfieldBodyDetail,
  SkyfieldBodyEventDetail,
  SkyfieldBodyOutline,
  SkyfieldBodyPoint,
} from "../../../../hooks/use-skyfield/skyfield.types";

// 🌎 Public Functions

/** Builds `<g data-layer="body-overlays">` markup and a coordinate-independent cache signature. */
export function buildBodyOverlaysLayer(
  bodyEvents: ReadonlyMap<string, readonly SkyfieldBodyEventDetail[]>,
  context: Readonly<{
    bodies: ReadonlyMap<string, SkyfieldBodyPoint>;
    detailBySlug: ReadonlyMap<string, SkyfieldBodyDetail>;
    transformSuffix: string;
  }>,
): { markup: string; signature: string } {
  const lunarPhaseDegrees = computeLunarPhaseDegrees(context.detailBySlug);
  const signature = buildOverlaysSignature(bodyEvents, lunarPhaseDegrees);
  // Dignity and synodic stage share the outline, so they add no shape here.
  const formatters = {
    dignity: () => "",
    helios: formatHeliosShape,
    lunar_apsis: formatApsisShape,
    lunar_phase: formatLunarPhaseShape,
    motion: formatMotionShape,
    synodic: () => "",
  };
  const groups: string[] = [];

  for (const [slug, events] of bodyEvents) {
    const point = context.bodies.get(slug);

    if (point === undefined || events.length === 0) {
      continue;
    }

    const radius = context.detailBySlug.get(slug)?.radius ?? 5;
    const outline = resolveSkyfieldOutline(events);
    let shapes = formatOutlineShape(radius, outline);

    for (const entry of events) {
      shapes += formatters[entry.kind](radius, entry.slug, lunarPhaseDegrees);
    }

    const [x, y] = [point.x.toFixed(1), point.y.toFixed(1)];

    groups.push(
      `<g data-skyfield-upright="" data-body="${slug}" data-overlay-body="${slug}" data-x="${x}" data-y="${y}" ` +
        `data-reach="${computeShapesReach(radius, events, outline).toFixed(1)}" ` +
        `transform="translate(${x} ${y}) ${context.transformSuffix}">${shapes}</g>`,
    );
  }

  return {
    markup:
      groups.length > 0
        ? `<g data-layer="body-overlays" style="pointer-events:none">${groups.join("")}</g>`
        : "",
    signature,
  };
}

/** Builds `<g data-layer="eclipses">` markup and a coordinate-independent cache signature. */
export function buildEclipsesLayer(
  eclipses: readonly SkyfieldAlmanacEclipse[],
  context: Readonly<{
    bodies: ReadonlyMap<string, SkyfieldBodyPoint>;
    glyphSvg: SVGSVGElement | undefined;
    symbols: CalendarSymbols;
    transformSuffix: string;
  }>,
): { markup: string; signature: string } {
  const [sun, moon] = [context.bodies.get("sun"), context.bodies.get("moon")];

  if (sun === undefined || moon === undefined || eclipses.length === 0) {
    return { markup: "", signature: "" };
  }

  const points = `${sun.x.toFixed(1)},${sun.y.toFixed(1)} ${moon.x.toFixed(1)},${moon.y.toFixed(1)}`;
  const [midX, midY] = [
    ((sun.x + moon.x) / 2).toFixed(1),
    ((sun.y + moon.y) / 2).toFixed(1),
  ];
  const signatureParts: string[] = [context.symbols];
  let markup = "";

  for (const eclipse of eclipses) {
    signatureParts.push(`${eclipse.eventId}:${eclipse.kind}:${eclipse.name}`);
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

  return {
    markup: `<g data-layer="eclipses">${markup}</g>`,
    signature: signatureParts.join("|"),
  };
}

/** Escapes special XML characters for safe SVG attribute and text output. */
export function escapeSvg(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

/** Renders lunar apsis ring around the Moon. */
export function formatApsisShape(radius: number, slug: string): string {
  const close = slug === "perigee" || slug === "advancing";
  const ring = (
    radius * (close ? 2.8 : SKYFIELD_SHAPE_REACHES.lunar_apsis)
  ).toFixed(1);

  return (
    `<circle data-lunar-apsis="${slug}" r="${ring}" fill="none" ` +
    `stroke="${close ? "#fb923c" : "#94a3b8"}" stroke-opacity="0.75" stroke-width="1.3" ` +
    `stroke-dasharray="${close ? "2 2" : "4 3"}"/>`
  );
}

/** Renders perihelion/aphelion solar distance ring around the Sun. */
export function formatHeliosShape(radius: number, slug: string): string {
  const warm = slug === "perihelion" || slug === "advancing";

  return (
    `<circle data-helios="${slug}" r="${(radius * SKYFIELD_SHAPE_REACHES.helios).toFixed(1)}" fill="none" ` +
    `stroke="${warm ? "#f59e0b" : "#93c5fd"}" stroke-opacity="0.7" stroke-width="1.4" ` +
    `stroke-dasharray="${warm ? "3 2" : "5 3"}"/>`
  );
}

/** Renders a translucent Moon disc filled precisely to the current Sun–Moon phase angle. */
export function formatLunarPhaseShape(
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
export function formatMotionShape(radius: number, slug: string): string {
  if (slug === "station") {
    return (
      `<g data-motion="station">` +
      `<circle r="${(radius * SKYFIELD_SHAPE_REACHES.motion).toFixed(1)}" fill="#fbbf24" fill-opacity="0.22" ` +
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
    `<path d="M ${startX} -${ry} A ${rText} ${rText} 0 0 ${style.sweep} ${leadX} -${ry}" ` +
    `fill="none" stroke="${style.color}" stroke-opacity="${style.opacity}" stroke-width="${style.width}" stroke-linecap="round"/>` +
    `<path d="M ${leadX} ${ry} A ${rText} ${rText} 0 0 ${style.sweep} ${startX} ${ry}" ` +
    `fill="none" stroke="${style.color}" stroke-opacity="${style.opacity}" stroke-width="${style.width}" stroke-linecap="round"/>` +
    `<polygon points="${topArrow}" fill="${style.color}" fill-opacity="${style.opacity}"/>` +
    `<polygon points="${bottomArrow}" fill="${style.color}" fill-opacity="${style.opacity}"/></g>`
  );
}

/** Renders a body's dignity as a soft glow, and its synodic stage as a polygon of the same color. */
export function formatOutlineShape(
  radius: number,
  { dignity, hasMotion = false, stage }: Readonly<SkyfieldBodyOutline>,
): string {
  const size = SKYFIELD_OUTLINE_SIZES[hasMotion ? "arrows" : "glow"];
  const scale = (radius * size) / SKYFIELD_OUTLINE_RADIUS;
  // The glow ends inside the motion arrows; bodies sharing a dignity repeat its gradient.
  const glow =
    dignity === undefined
      ? ""
      : `<g data-dignity="${dignity.slug}">` +
        `<radialGradient id="skyfield-dignity-${dignity.slug}">` +
        `<stop offset="0.5" stop-color="${dignity.color}" stop-opacity="0.95"/>` +
        `<stop offset="1" stop-color="${dignity.color}" stop-opacity="0"/></radialGradient>` +
        `<circle r="${(radius * 2.3).toFixed(1)}" fill="url(#skyfield-dignity-${dignity.slug})"/></g>`;
  const polygon =
    stage === undefined
      ? ""
      : `<polygon data-synodic="${stage.slug}" points="${stage.points}" fill="none" ` +
        `stroke="${dignity?.color ?? SKYFIELD_NEUTRAL_OUTLINE_COLOR}" stroke-opacity="0.9" ` +
        `stroke-width="${(1.4 / scale).toFixed(2)}" stroke-linejoin="round" transform="scale(${scale.toFixed(2)})"/>`;

  return glow + polygon;
}

/** Slides each body's label right until it clears every shape drawn around the body. */
export function positionBodyLabels(spinGroup: SVGElement): void {
  for (const marker of spinGroup.querySelectorAll<SVGElement>(
    '[data-layer="bodies"] [data-body]',
  )) {
    const label = marker.querySelector("[data-skyfield-symbol], text");

    if (label === null) {
      continue;
    }

    const overlay = spinGroup.querySelector<SVGElement>(
      `[data-overlay-body="${String(marker.dataset["body"])}"]`,
    );
    // A redrawn label's original start is kept on its marker.
    const start = marker.dataset["symbolX"] ?? label.getAttribute("x");
    const shift = Number(overlay?.dataset["reach"]) + 2 - Number(start);

    if (shift > 0) {
      label.setAttribute("transform", `translate(${shift.toFixed(1)} 0)`);
    } else {
      label.removeAttribute("transform");
    }
  }
}

// 🔏 Private Functions

/** Builds a stable signature for body overlays independent of animated coordinates. */
function buildOverlaysSignature(
  bodyEvents: ReadonlyMap<string, readonly SkyfieldBodyEventDetail[]>,
  lunarPhaseDegrees: number | undefined,
): string {
  if (bodyEvents.size === 0) {
    return "";
  }

  const parts: string[] = [];

  for (const [slug, events] of bodyEvents) {
    for (const entry of events) {
      const phase =
        entry.kind === "lunar_phase" && lunarPhaseDegrees !== undefined
          ? `:${lunarPhaseDegrees.toFixed(0)}`
          : "";

      parts.push(`${slug}:${entry.kind}:${entry.slug}${phase}`);
    }
  }

  return parts.join("|");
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

/** Finds how far right of a body its outline and other shapes reach. */
function computeShapesReach(
  radius: number,
  events: readonly SkyfieldBodyEventDetail[],
  { hasMotion = false, stage }: Readonly<SkyfieldBodyOutline>,
): number {
  // The hexagon, the widest outline, reaches a tenth past the circle.
  let reach =
    stage === undefined
      ? 0
      : SKYFIELD_OUTLINE_SIZES[hasMotion ? "arrows" : "glow"] * 1.1;

  for (const { kind } of events) {
    reach = Math.max(reach, SKYFIELD_SHAPE_REACHES[kind]);
  }

  return radius * reach;
}
