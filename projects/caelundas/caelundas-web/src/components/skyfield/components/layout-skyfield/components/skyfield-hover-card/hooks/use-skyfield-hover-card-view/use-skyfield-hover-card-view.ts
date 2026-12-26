import { useCallback } from "react";

import { useSkyfieldGeometry } from "../../../../../../hooks/use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry";
import { useSkyfieldStore } from "../../../../../../hooks/use-skyfield-store/use-skyfield-store";
import { useSkyfieldRings } from "../../../../../skyfield-canvas/hooks/use-skyfield-bodies/hooks/use-skyfield-rings/use-skyfield-rings";
import { useSkyfieldMarks } from "../../../../../skyfield-canvas/hooks/use-skyfield-marks/use-skyfield-marks";
import { SKYFIELD_BODY_EMOJIS } from "../../../../../skyfield-canvas/skyfield-canvas.constants";

import type {
  SkyfieldBodyDetail,
  SkyfieldConstellationDetail,
  SkyfieldHoverCardTarget,
  SkyfieldHoverCardView,
} from "../../../../../../hooks/use-skyfield/skyfield.types";
import type {
  CardTools,
  UseSkyfieldHoverCardViewResult,
} from "./use-skyfield-hover-card-view.types";

// 🧩 Hook

/**
 * Gives the display lines of a hovered body, star or constellation.
 */
export function useSkyfieldHoverCardView(): UseSkyfieldHoverCardViewResult {
  // 🪝 Hooks
  const { clampCardPosition } = useSkyfieldGeometry();
  const { getSkyfieldAlmanac } = useSkyfieldStore();
  const { resolveSkyfieldOutline } = useSkyfieldRings();
  const { splitEventLabelSymbols } = useSkyfieldMarks();

  // 🏗 Setup

  // 💪 Handlers
  const formatSkyfieldHoverCard = useCallback(
    (
      target: Readonly<SkyfieldHoverCardTarget>,
    ): SkyfieldHoverCardView | undefined =>
      formatCard(
        { clampCardPosition, getSkyfieldAlmanac, resolveSkyfieldOutline },
        target,
      ),
    [clampCardPosition, getSkyfieldAlmanac, resolveSkyfieldOutline],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    formatSkyfieldHoverCard,
    splitEventLabelSymbols,
  };
}

// 🔏 Private Functions

/** Formats a body hover card view, including active `calendarEvents` badges for that body. */
function formatBodyCard(
  tools: Readonly<CardTools>,
  body: Readonly<SkyfieldBodyDetail>,
  position: Readonly<{ left: number; top: number }>,
): SkyfieldHoverCardView {
  const activeEvents =
    body.events ?? tools.getSkyfieldAlmanac().bodyEvents.get(body.slug);
  const chips = (activeEvents ?? []).map((entry) => entry.name);
  const { dignity, stage } = tools.resolveSkyfieldOutline(activeEvents ?? []);

  return {
    attributes: [
      ...(dignity === undefined
        ? []
        : [
            {
              color: dignity.color,
              text: `${dignity.name}: ${dignity.reason} ${body.signName}`,
            },
          ]),
      ...(stage === undefined
        ? []
        : [{ points: stage.points, text: `${stage.name}: ${stage.reason}` }]),
    ],
    chips,
    footer: "Click to focus",
    glyph: SKYFIELD_BODY_EMOJIS[body.slug] ?? body.glyph,
    glyphColor: body.color,
    left: position.left,
    lineOne: `${body.signDegrees.toFixed(1)}° ${body.signName} · ${body.eclipticLongitudeDegrees.toFixed(1)}° ecl`,
    lineTwo: `RA ${body.rightAscensionHours.toFixed(2)}h · Dec ${formatSigned(body.declinationDegrees, 1)}°`,
    stars: [],
    title: body.name,
    top: position.top,
  };
}

/** Builds structured display lines for a hovered body, star, or constellation. */
function formatCard(
  tools: Readonly<CardTools>,
  target: Readonly<SkyfieldHoverCardTarget>,
): SkyfieldHoverCardView | undefined {
  const position = tools.clampCardPosition(target.x ?? 0, target.y ?? 0);

  if (target.body !== undefined) {
    return formatBodyCard(tools, target.body, position);
  }

  if (target.star !== undefined) {
    return formatStarCard(target.star, position);
  }

  return target.constellation === undefined
    ? undefined
    : formatConstellationCard(target.constellation, position);
}

/** Formats a constellation hover card view. */
function formatConstellationCard(
  constellation: Readonly<SkyfieldConstellationDetail>,
  position: Readonly<{ left: number; top: number }>,
): SkyfieldHoverCardView {
  const { brightestMagnitude: bright, faintestMagnitude: faint } =
    constellation;
  const magnitudeSuffix =
    typeof bright === "number" && typeof faint === "number"
      ? ` · mag ${bright.toFixed(1)}–${faint.toFixed(1)}`
      : "";
  const stars = constellation.stars.map((entry) => ({
    ...entry,
    name: entry.name ?? undefined,
  }));

  return {
    attributes: [],
    chips: constellation.isZodiac
      ? [constellation.designation, "Zodiac"]
      : [constellation.designation],
    footer: "Click to focus",
    left: position.left,
    lineOne: `${String(constellation.starCount)} stars · ${String(constellation.edgeCount)} edges${magnitudeSuffix}`,
    stars,
    title: constellation.name,
    top: position.top,
  };
}

/** Formats a signed numeric string with fixed decimals. */
function formatSigned(value: number, digits: number): string {
  return `${value >= 0 ? "+" : ""}${value.toFixed(digits)}`;
}

/** Formats a catalog star hover card view with its proper name when it has one. */
function formatStarCard(
  star: NonNullable<SkyfieldHoverCardTarget["star"]>,
  position: Readonly<{ left: number; top: number }>,
): SkyfieldHoverCardView {
  const hipparcosLabel =
    star.hipparcosNumber > 0 ? `HIP ${String(star.hipparcosNumber)}` : "";
  const chips = [
    ...(typeof star.name === "string" && hipparcosLabel !== ""
      ? [hipparcosLabel]
      : []),
    ...(star.constellationName === undefined ? [] : [star.constellationName]),
  ];

  return {
    attributes: [],
    chips,
    footer: "Click to focus",
    left: position.left,
    lineOne: `Magnitude ${star.magnitude.toFixed(2)} · B−V ${formatSigned(star.colorIndex, 2)}`,
    lineTwo: `RA ${star.rightAscensionHours.toFixed(2)}h · Dec ${formatSigned(star.declinationDegrees, 1)}°`,
    stars: [],
    title: star.name ?? (hipparcosLabel || "Catalog star"),
    top: position.top,
  };
}
