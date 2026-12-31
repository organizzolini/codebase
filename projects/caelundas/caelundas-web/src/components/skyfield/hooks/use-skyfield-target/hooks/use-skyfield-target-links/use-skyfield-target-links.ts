import { SKYFIELD_ASPECT_STYLES } from "../../../../components/layout-skyfield/layout-skyfield.constants";
import { SKYFIELD_PROJECTION_FAMILIES } from "../../../use-skyfield/projection-tables.constants";
import { DEFAULT_OPTIONS } from "../../../use-skyfield/skyfield.constants";
import { parseSkyfieldTarget } from "../../skyfield-target.utilities";
import { SKYFIELD_TARGET_NAMES } from "../../use-skyfield-target.constants";

import type { SkyfieldParameters } from "../../../use-skyfield-parameters/use-skyfield-parameters.types";
import type { SkyfieldProjectionName } from "../../../use-skyfield/skyfield.types";
import type { SkyfieldTarget } from "../../use-skyfield-target.types";
import type { UseSkyfieldTargetLinksResult } from "./use-skyfield-target-links.types";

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
    listTargetBodySlugs,
    mergeSkyfieldChange,
    nameSkyfieldTarget,
    toLayoutViewSearch,
    toProjectionSearch,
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
    search.layout === "skyfield" &&
    parseSkyfieldTarget(search["skyfield.focus"]) !== undefined
  );
}

/** The bodies a target is made of, none for the other kinds. */
function listTargetBodySlugs(
  target: SkyfieldTarget | undefined,
): readonly string[] {
  if (target?.kind === "body") {
    return [target.slug];
  }

  if (target?.kind === "eclipse") {
    return ["sun", "moon"];
  }

  return target?.kind === "aspect" ? target.bodySlugs : [];
}

/**
 * The link after a change: while focused, a pan releases the focus where the view is, and a zoom is always written.
 */
function mergeSkyfieldChange({
  next,
  previous,
  released,
}: Readonly<{
  next: Readonly<Partial<SkyfieldParameters>>;
  previous: Readonly<Partial<SkyfieldParameters> & { layout?: unknown }>;
  released: Readonly<Partial<SkyfieldParameters>> | undefined;
}>): Partial<SkyfieldParameters> {
  const merged = { ...previous, ...next };

  if (!isFocused(previous) || "skyfield.focus" in next) {
    return merged;
  }

  if ("skyfield.altBottom" in next || "skyfield.lon" in next) {
    return {
      ...previous,
      ...released,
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
  const enters = to === "skyfield";

  return enters === (from === "skyfield")
    ? {}
    : toTargetSearch(enters ? { kind: "sky", slug: "whole" } : undefined);
}

/** The link change to another projection, without the altitude when it means another thing there. */
function toProjectionSearch(
  from: SkyfieldProjectionName | undefined,
  to: SkyfieldProjectionName,
): Partial<SkyfieldParameters> {
  const { projection } = DEFAULT_OPTIONS;
  const isSameFamily =
    SKYFIELD_PROJECTION_FAMILIES[from ?? projection] ===
    SKYFIELD_PROJECTION_FAMILIES[to];

  return {
    ...(!isSameFamily && { "skyfield.altBottom": undefined }),
    "skyfield.projection": to === projection ? undefined : to,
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
