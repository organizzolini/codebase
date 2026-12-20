import {
  Compass,
  Crosshair,
  Orbit,
  Sparkles,
  Sun,
  Waypoints,
} from "lucide-react";
import { createElement } from "react";

import {
  computeFocusTarget,
  eclipticToEquatorial,
} from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-geometry.utilities";
import {
  CONSTELLATIONS,
  SKYFIELD_BODIES,
  WHOLE_ECLIPTIC_ALTITUDE_OFFSET,
  WHOLE_ECLIPTIC_FIELD_OF_VIEW,
  ZODIAC_SIGNS,
} from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield.constants";
import { TagLead } from "../../../../../../../calendar-page/components/index-calendar/components/tag-lead/tag-lead";

import {
  BODY_FOCUS_FIELD_OF_VIEW,
  CONSTELLATION_FOCUS_FIELD_OF_VIEW,
  SIGN_FOCUS_FIELD_OF_VIEW,
  SKYFIELD_NOTABLE_STARS,
  STAR_FOCUS_FIELD_OF_VIEW,
} from "./use-skyfield-focus.constants";

import type {
  ConstellationRegion,
  SkyfieldConstellationDetail,
  SkyfieldDetailsSnapshot,
} from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield.types";
import type { SkySearchChange } from "../../../../../../hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/skyfield-controls.types";
import type { QueryMenuModel } from "../../../../../query-strip/query-strip.types";
import type {
  UseSkyfieldFocusParameters,
  UseSkyfieldFocusResult,
} from "./use-skyfield-focus.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Builds the standalone Focus strip for centering the whole ecliptic, bodies, signs, constellations, or stars.
 */
export function useSkyfieldFocus(
  parameters: Readonly<UseSkyfieldFocusParameters>,
): UseSkyfieldFocusResult {
  const { change, controls, details } = parameters;

  // 🪝 Hooks

  // 🏗 Setup
  const items: CascaderNode[] = [
    {
      data: { action: true },
      description: "Zoom out and center Polaris to frame the entire ecliptic.",
      icon: createElement(Orbit, { "aria-hidden": "true" }),
      label: "Whole ecliptic",
      value: "focus:ecliptic",
    },
    buildBodiesBranch(details),
    buildSignsBranch(),
    buildConstellationsBranch(details),
    buildStarsBranch(),
  ];

  // 💪 Handlers
  const menu: QueryMenuModel = {
    cascade: false,
    items,
    multiple: true,
    onValueChange: (next) => {
      const picked = next.at(-1);

      if (picked !== undefined) {
        applyFocusPick(picked, { change, controls, details });
      }
    },
    placeholder: "Search focus targets...",
    value: [],
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    focus: {
      facets: [],
      hint: undefined,
      icon: Crosshair,
      menu,
      names: [],
      title: "Focus",
    },
  };
}

// 🔏 Private Functions

/** Applies one Focus menu action button pick to the skyfield camera link parameters. */
function applyFocusPick(
  picked: string,
  context: Readonly<UseSkyfieldFocusParameters>,
): void {
  const { change, controls, details } = context;

  if (picked === "focus:ecliptic") {
    change({
      ...controls.toSkyParameterChange(
        "skyfield.altBottom",
        WHOLE_ECLIPTIC_ALTITUDE_OFFSET,
      ),
      ...controls.toSkyParameterChange(
        "skyfield.vFov",
        WHOLE_ECLIPTIC_FIELD_OF_VIEW,
      ),
    });
  } else if (picked.startsWith("focus-body:")) {
    focusBody(picked.slice("focus-body:".length), { change, details });
  } else if (picked.startsWith("focus-sign:")) {
    focusSign(picked.slice("focus-sign:".length), change);
  } else if (picked.startsWith("focus-constellation:")) {
    focusConstellation(picked.slice("focus-constellation:".length), {
      change,
      details,
    });
  } else if (picked.startsWith("focus-star:")) {
    focusStar(picked.slice("focus-star:".length), change);
  }
}

/** Builds the Bodies folder of action buttons. */
function buildBodiesBranch(
  details: Readonly<SkyfieldDetailsSnapshot>,
): CascaderNode {
  const bySlug = new Map(details.bodies.map((body) => [body.slug, body]));
  const children: CascaderNode[] = [];

  for (const body of SKYFIELD_BODIES) {
    const detail = bySlug.get(body.slug);

    children.push({
      data: { action: true },
      description:
        detail === undefined
          ? "Hidden by Filter — enable in Filter to focus."
          : `${detail.signDegrees.toFixed(0)}° ${detail.signName} · center in view`,
      disabled: detail === undefined && details.bodies.length > 0,
      icon: createElement(TagLead, { label: body.name }),
      label: body.name,
      value: `focus-body:${body.slug}`,
    });
  }

  return {
    children,
    data: { folder: true },
    description: "Center and zoom onto a plotted celestial body.",
    icon: createElement(Sun, { "aria-hidden": "true" }),
    label: "Bodies",
    value: "branch:focus-bodies",
  };
}

/** Builds the Constellations folder grouped by sky region with action buttons. */
function buildConstellationsBranch(
  details: Readonly<SkyfieldDetailsSnapshot>,
): CascaderNode {
  const byName = new Map<string, SkyfieldConstellationDetail>();

  for (const entry of details.constellations) {
    byName.set(entry.name, entry);
  }

  const buckets: Record<ConstellationRegion, CascaderNode[]> = {
    equatorial: [],
    northern: [],
    "south-polar": [],
    southern: [],
    zodiac: [],
  };

  for (const entry of CONSTELLATIONS) {
    const detail = byName.get(entry.name);
    const hasStars = detail !== undefined && detail.stars.length > 0;

    if (details.constellations.length > 0 && !hasStars) {
      continue;
    }

    buckets[entry.region].push({
      data: { action: true },
      description:
        detail === undefined
          ? "Center constellation in view."
          : `${detail.designation} · ${String(detail.starCount)} stars · center in view`,
      disabled: details.constellations.length === 0,
      label: entry.name,
      value: `focus-constellation:${entry.name}`,
    });
  }

  return {
    children: [
      {
        children: buckets.zodiac,
        data: { folder: true },
        description: "The twelve zodiac constellations along the ecliptic.",
        label: "Zodiac",
        value: "branch:focus-constellations-zodiac",
      },
      {
        children: [
          {
            children: buckets.northern,
            data: { folder: true },
            description: "Constellations north of +20° declination.",
            label: "Northern sky",
            value: "branch:focus-constellations-northern",
          },
          {
            children: buckets.equatorial,
            data: { folder: true },
            description: "Constellations along the celestial equator.",
            label: "Equatorial sky",
            value: "branch:focus-constellations-equatorial",
          },
          {
            children: buckets.southern,
            data: { folder: true },
            description: "Mid-southern constellations (-20° to -45°).",
            label: "Southern sky",
            value: "branch:focus-constellations-southern",
          },
          ...(buckets["south-polar"].length > 0
            ? [
                {
                  children: buckets["south-polar"],
                  data: { folder: true },
                  description: "Deep southern constellations below -45°.",
                  label: "South polar",
                  value: "branch:focus-constellations-south-polar",
                },
              ]
            : []),
        ],
        data: { folder: true },
        description: "Non-zodiac constellations visible in the dome.",
        label: "Other",
        value: "branch:focus-constellations-other",
      },
    ],
    data: { folder: true },
    description: "Center and zoom onto a constellation figure.",
    icon: createElement(Waypoints, { "aria-hidden": "true" }),
    label: "Constellations",
    value: "branch:focus-constellations",
  };
}

/** Builds the Zodiac signs folder of action buttons. */
function buildSignsBranch(): CascaderNode {
  const children: CascaderNode[] = [];

  for (const sign of ZODIAC_SIGNS) {
    children.push({
      data: { action: true },
      description: `${String(sign.midpointLongitude - 15)}°–${String(sign.midpointLongitude + 15)}° ecliptic · center in view`,
      icon: createElement(TagLead, { label: sign.name }),
      label: sign.name,
      value: `focus-sign:${sign.slug}`,
    });
  }

  return {
    children,
    data: { folder: true },
    description: "Center and zoom onto a zodiac sign along the ecliptic.",
    icon: createElement(Compass, { "aria-hidden": "true" }),
    label: "Signs",
    value: "branch:focus-signs",
  };
}

/** Builds the notable bright Stars folder of action buttons. */
function buildStarsBranch(): CascaderNode {
  const children: CascaderNode[] = [];

  for (const star of SKYFIELD_NOTABLE_STARS) {
    children.push({
      data: { action: true },
      description: `${star.constellation} · mag ${star.magnitude.toFixed(2)} · center in view`,
      label: star.name,
      value: `focus-star:${star.slug}`,
    });
  }

  return {
    children,
    data: { folder: true },
    description: "Center and zoom onto a bright named star.",
    icon: createElement(Sparkles, { "aria-hidden": "true" }),
    label: "Stars",
    value: "branch:focus-stars",
  };
}

/** Computes the circular-mean right ascension and mean declination of a constellation's stars. */
function computeConstellationCenter(
  constellation: Readonly<SkyfieldConstellationDetail>,
): undefined | { declinationDegrees: number; rightAscensionHours: number } {
  if (constellation.stars.length === 0) {
    return undefined;
  }

  let sumSin = 0;
  let sumCos = 0;
  let sumDec = 0;

  for (const star of constellation.stars) {
    const radians = (star.rightAscensionHours * 15 * Math.PI) / 180;

    sumSin += Math.sin(radians);
    sumCos += Math.cos(radians);
    sumDec += star.declinationDegrees;
  }

  const meanDegrees = (Math.atan2(sumSin, sumCos) * 180) / Math.PI;

  return {
    declinationDegrees: sumDec / constellation.stars.length,
    rightAscensionHours: (((meanDegrees / 15) % 24) + 24) % 24,
  };
}

/** Smoothly focuses the camera on a plotted celestial body. */
function focusBody(
  slug: string,
  context: Readonly<{
    change: (next: SkySearchChange) => void;
    details: Readonly<SkyfieldDetailsSnapshot>;
  }>,
): void {
  const detail = context.details.bodies.find((entry) => entry.slug === slug);

  if (detail !== undefined) {
    focusPoint(detail, BODY_FOCUS_FIELD_OF_VIEW, context.change);
  }
}

/** Smoothly focuses the camera on a constellation figure. */
function focusConstellation(
  name: string,
  context: Readonly<{
    change: (next: SkySearchChange) => void;
    details: Readonly<SkyfieldDetailsSnapshot>;
  }>,
): void {
  const detail = context.details.constellations.find(
    (entry) => entry.name === name,
  );
  const center =
    detail === undefined ? undefined : computeConstellationCenter(detail);

  if (center !== undefined) {
    focusPoint(center, CONSTELLATION_FOCUS_FIELD_OF_VIEW, context.change);
  }
}

/** Writes focus target camera coordinates to the URL. */
function focusPoint(
  point: Readonly<{ declinationDegrees: number; rightAscensionHours: number }>,
  vFov: number,
  change: (next: SkySearchChange) => void,
): void {
  const target = computeFocusTarget(point, vFov);

  change({
    "skyfield.altBottom": target.altBottom,
    "skyfield.lon": target.lon,
    "skyfield.vFov": target.vFov,
  });
}

/** Smoothly focuses the camera on one zodiac sign along the ecliptic. */
function focusSign(
  slug: string,
  change: (next: SkySearchChange) => void,
): void {
  const sign = ZODIAC_SIGNS.find((entry) => entry.slug === slug);

  if (sign !== undefined) {
    focusPoint(
      eclipticToEquatorial(sign.midpointLongitude),
      SIGN_FOCUS_FIELD_OF_VIEW,
      change,
    );
  }
}

/** Smoothly focuses the camera on a bright named star. */
function focusStar(
  slug: string,
  change: (next: SkySearchChange) => void,
): void {
  const star = SKYFIELD_NOTABLE_STARS.find((entry) => entry.slug === slug);

  if (star !== undefined) {
    focusPoint(star, STAR_FOCUS_FIELD_OF_VIEW, change);
  }
}
