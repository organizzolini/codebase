import { parseLayoutName } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.utilities";
import { SKYFIELD_ASPECT_STYLES } from "../../../../components/layout-skyfield/layout-skyfield.constants";
import {
  CENTER_ALTITUDE_OFFSET_DEGREES,
  DEFAULT_OBSERVER,
  DEFAULT_OPTIONS,
} from "../../../use-skyfield/skyfield.constants";
import { parseSkyfieldTarget } from "../../skyfield-target.utilities";
import { SKYFIELD_TARGET_NAMES } from "../../use-skyfield-target.constants";

import type { SkyfieldParameters } from "../../../use-skyfield-parameters/use-skyfield-parameters.types";
import type { SkyfieldCameraPose } from "../../../use-skyfield/skyfield.types";
import type { SkyfieldTarget } from "../../use-skyfield-target.types";
import type {
  PoseTools,
  UseSkyfieldTargetLinksResult,
} from "./use-skyfield-target-links.types";

// 🧩 Hook

/**
 * Writes focus targets and camera poses as link keys, and names them.
 */
export function useSkyfieldTargetLinks(): UseSkyfieldTargetLinksResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    formatSkyfieldTarget,
    mergeSkyfieldChange,
    nameSkyfieldTarget,
    toLayoutViewSearch,
    toPoseSearch,
    toTargetSearch,
  };
}

// 🔏 Private Functions

/** Writes a target as its `skyfield.focus` value. */
function formatSkyfieldTarget(target: SkyfieldTarget): string {
  if (target.kind === "star") {
    return `star:${String(target.hipparcosNumber)}`;
  }

  const bodies = target.kind === "aspect" ? target.bodySlugs : [];

  return [target.kind, target.slug, ...bodies].join(":");
}

/** Whether the link is in the Skyfield layout and names a target. */
function isFocused(
  search: Readonly<Partial<SkyfieldParameters> & { layout?: unknown }>,
): boolean {
  return (
    parseLayoutName(search.layout) === "skyfield" &&
    parseSkyfieldTarget(search["skyfield.focus"]) !== undefined
  );
}

/**
 * The link after a change: while focused, a pan releases the focus where the view is, and a zoom is always written.
 */
function mergeSkyfieldChange(
  tools: Readonly<PoseTools>,
  {
    next,
    pose,
    previous,
  }: Readonly<{
    next: Readonly<Partial<SkyfieldParameters>>;
    pose: Readonly<SkyfieldCameraPose> | undefined;
    previous: Readonly<Partial<SkyfieldParameters> & { layout?: unknown }>;
  }>,
): Partial<SkyfieldParameters> {
  const merged = { ...previous, ...next };

  if (!isFocused(previous) || "skyfield.focus" in next) {
    return merged;
  }

  if ("skyfield.altBottom" in next || "skyfield.lon" in next) {
    return {
      ...previous,
      ...(pose && toPoseSearch(tools, pose)),
      ...next,
      "skyfield.focus": undefined,
    };
  }

  // A link without a zoom takes the target's own, so the default has to be written.
  return "skyfield.vFov" in next && next["skyfield.vFov"] === undefined
    ? {
        ...merged,
        "skyfield.vFov": DEFAULT_OPTIONS.verticalFieldOfViewDegrees,
      }
    : merged;
}

/** A target's name alone, such as `Mars` or `Mars trine Venus`; a star needs the name the API gave it. */
function nameSkyfieldTarget(
  target: SkyfieldTarget,
  starName?: null | string,
): string {
  if (target.kind === "star") {
    return starName ?? `HIP ${String(target.hipparcosNumber)}`;
  }

  const style =
    target.kind === "aspect" ? SKYFIELD_ASPECT_STYLES[target.slug] : undefined;

  if (target.kind === "aspect" && style !== undefined) {
    const bodies: (string | undefined)[] = [];

    // A loop rather than a mapping callback keeps the call stacks shallow.
    for (const slug of target.bodySlugs) {
      bodies.push(SKYFIELD_TARGET_NAMES.body[slug]);
    }

    return bodies.join(` ${style.name.toLowerCase()} `);
  }

  const names: Readonly<Record<string, string>> =
    SKYFIELD_TARGET_NAMES[target.kind];

  return names[target.slug] ?? target.slug;
}

/** The link change into or out of the Skyfield layout: the whole ecliptic on the way in, the default drift on the way out. */
function toLayoutViewSearch(
  from: unknown,
  to: unknown,
): Partial<SkyfieldParameters> {
  const enters = parseLayoutName(to) === "skyfield";

  return enters === (parseLayoutName(from) === "skyfield")
    ? {}
    : toTargetSearch(enters ? { kind: "sky", slug: "whole" } : undefined);
}

/** Writes a camera pose as link keys, leaving a default out. */
function toPoseSearch(
  { roundAngle, wrapLongitude }: Readonly<PoseTools>,
  pose: Readonly<SkyfieldCameraPose>,
): Partial<SkyfieldParameters> {
  const altBottom = roundAngle(
    pose.altitudeDegrees - CENTER_ALTITUDE_OFFSET_DEGREES,
  );
  const lon = wrapLongitude(pose.longitudeDegrees);
  const vFov = roundAngle(
    DEFAULT_OPTIONS.verticalFieldOfViewDegrees / pose.zoom,
  );

  return {
    "skyfield.altBottom":
      altBottom === DEFAULT_OPTIONS.bottomAltitudeDegrees
        ? undefined
        : altBottom,
    "skyfield.lon": lon === DEFAULT_OBSERVER.longitudeDegrees ? undefined : lon,
    "skyfield.vFov":
      vFov === DEFAULT_OPTIONS.verticalFieldOfViewDegrees ? undefined : vFov,
  };
}

/** Writes a target as link keys, or none, leaving the view to it. */
function toTargetSearch(
  target: SkyfieldTarget | undefined,
): Partial<SkyfieldParameters> {
  return {
    "skyfield.altBottom": undefined,
    "skyfield.focus": target && formatSkyfieldTarget(target),
    "skyfield.lon": undefined,
    "skyfield.vFov": undefined,
  };
}
