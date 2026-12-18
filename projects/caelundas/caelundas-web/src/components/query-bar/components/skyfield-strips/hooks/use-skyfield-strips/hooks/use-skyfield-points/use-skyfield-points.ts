import { Crosshair, Sparkles, Sun } from "lucide-react";
import { createElement } from "react";

import {
  computeFocusTarget,
  findToggledLeaf,
  resolveSelectedSlugs,
} from "../../../../../../../skyfield-backdrop/hooks/use-skyfield/skyfield-details.utilities";
import { SKYFIELD_BODIES } from "../../../../../../../skyfield-backdrop/hooks/use-skyfield/skyfield.constants";

import type { SkyfieldDetailsSnapshot } from "../../../../../../../skyfield-backdrop/hooks/use-skyfield/skyfield.types";
import type { SkySearchChange } from "../../../../../../hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/skyfield-controls.types";
import type { QueryMenuModel } from "../../../../../query-strip/query-strip.types";
import type {
  UseSkyfieldPointsParameters,
  UseSkyfieldPointsResult,
} from "./use-skyfield-points.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Builds the Points query strip combining celestial bodies (show/hide and focus) and catalog stars.
 */
export function useSkyfieldPoints(
  parameters: Readonly<UseSkyfieldPointsParameters>,
): UseSkyfieldPointsResult {
  const { bodies, change, details, stars } = parameters;

  // 🪝 Hooks

  // 🏗 Setup
  const allSlugs = SKYFIELD_BODIES.map((body) => body.slug);
  const shownBodies = resolveSelectedSlugs(bodies, allSlugs);
  const value = buildSelectedValues(shownBodies, allSlugs, stars);
  const items = buildPointsItems(details);

  // 💪 Handlers
  const menu: QueryMenuModel = {
    cascade: false,
    items,
    multiple: true,
    onValueChange: (next) => {
      handlePointPick({
        allSlugs,
        change,
        details,
        next,
        shownBodies,
        stars,
        value,
      });
    },
    placeholder: "Search points...",
    value,
  };

  // ♻️ Lifecycle

  // 🎁 Result
  const label = describePointsSummary(shownBodies, allSlugs.length, stars);

  return {
    points: {
      facets: [
        {
          icon: createElement(Sparkles, { "aria-hidden": "true" }),
          key: "points",
          label,
          menu,
        },
      ],
      hint: undefined,
      icon: Sparkles,
      menu,
      names: [label],
      title: "Points",
    },
  };
}

// 🔏 Private Functions

/** Handles preset toggles in the Points menu; returns true if handled. */
function applyPointPreset(
  picked: string,
  context: Readonly<{
    change: (next: SkySearchChange) => void;
    stars: boolean;
  }>,
): boolean {
  if (picked === "points:stars") {
    context.change({ "skyfield.stars": context.stars ? false : undefined });

    return true;
  }

  if (picked === "bodies:all") {
    context.change({ "skyfield.bodies": undefined });

    return true;
  }

  if (picked === "bodies:none") {
    context.change({ "skyfield.bodies": "none" });

    return true;
  }

  return false;
}

/** Builds the cascading items for Bodies and Stars under Points. */
function buildPointsItems(
  details: Readonly<SkyfieldDetailsSnapshot>,
): CascaderNode[] {
  const detailsBySlug = new Map(
    details.bodies.map((body) => [body.slug, body]),
  );

  return [
    {
      children: [
        {
          description: "Plot Sun, Moon, and all eight planets on the sky.",
          label: "All bodies",
          value: "bodies:all",
        },
        {
          description: "Hide all celestial body markers.",
          label: "No bodies",
          value: "bodies:none",
        },
        {
          children: SKYFIELD_BODIES.map((body) => {
            const detail = detailsBySlug.get(body.slug);

            return {
              description:
                detail === undefined
                  ? "Glide and zoom to this body."
                  : `${detail.signDegrees.toFixed(0)}° ${detail.signName} · center in view`,
              label: `${body.glyph} ${body.name}`,
              value: `focus-body:${body.slug}`,
            };
          }),
          description: "Smoothly glide and zoom to center a body in view.",
          icon: createElement(Crosshair, { "aria-hidden": "true" }),
          label: "Focus on a body",
          value: "branch:focus-body",
        },
        ...SKYFIELD_BODIES.map((body) => {
          const detail = detailsBySlug.get(body.slug);

          return {
            description:
              detail === undefined
                ? `Show ${body.name} on the sky.`
                : `${detail.signDegrees.toFixed(1)}° ${detail.signName}`,
            label: `${body.glyph} ${body.name}`,
            value: `body:${body.slug}`,
          };
        }),
      ],
      description: "Choose which celestial bodies to plot and focus on.",
      icon: createElement(Sun, { "aria-hidden": "true" }),
      label: "Bodies",
      value: "branch:points-bodies",
    },
    {
      children: [
        {
          description:
            "Show catalog stars on the skyfield (adjust magnitude and size in Display).",
          label: "Show stars",
          value: "points:stars",
        },
      ],
      description: "Toggle catalog stars on the skyfield.",
      icon: createElement(Sparkles, { "aria-hidden": "true" }),
      label: "Stars",
      value: "branch:points-stars",
    },
  ];
}

/** Computes checked menu values for bodies and stars. */
function buildSelectedValues(
  shownBodies: readonly string[],
  allSlugs: readonly string[],
  stars: boolean,
): string[] {
  const bodyValues =
    shownBodies.length === 0
      ? ["bodies:none"]
      : shownBodies.length === allSlugs.length
        ? ["bodies:all", ...shownBodies.map((slug) => `body:${slug}`)]
        : shownBodies.map((slug) => `body:${slug}`);

  return stars ? [...bodyValues, "points:stars"] : bodyValues;
}

/** Summarizes the active points on the toolbar facet. */
function describePointsSummary(
  shownBodies: readonly string[],
  totalBodies: number,
  stars: boolean,
): string {
  const parts: string[] = [];

  if (shownBodies.length === totalBodies) {
    parts.push("All bodies");
  } else if (shownBodies.length > 0) {
    parts.push(`${String(shownBodies.length)} bodies`);
  }

  if (stars) {
    parts.push("Stars");
  }

  return parts.length === 0 ? "None" : parts.join(" · ");
}

/** Smoothly focuses the camera on a celestial body and ensures it is plotted. */
function focusBody(
  slug: string,
  context: Readonly<{
    allSlugs: readonly string[];
    change: (next: SkySearchChange) => void;
    details: Readonly<SkyfieldDetailsSnapshot>;
    shownBodies: readonly string[];
  }>,
): void {
  const { allSlugs, change, details, shownBodies } = context;
  const detail = details.bodies.find((entry) => entry.slug === slug);

  if (detail === undefined) {
    return;
  }

  const focus = computeFocusTarget(
    {
      declinationDegrees: detail.declinationDegrees,
      rightAscensionHours: detail.rightAscensionHours,
    },
    50,
  );
  const ensureBody = shownBodies.includes(slug)
    ? {}
    : {
        "skyfield.bodies":
          shownBodies.length + 1 === allSlugs.length
            ? undefined
            : [...shownBodies, slug].join(","),
      };

  change({
    ...ensureBody,
    "skyfield.altBottom": focus.altBottom,
    "skyfield.lon": focus.lon,
    "skyfield.vFov": focus.vFov,
  });
}

/** Handles picking an item from the Points menu. */
function handlePointPick(
  context: Readonly<{
    allSlugs: readonly string[];
    change: (next: SkySearchChange) => void;
    details: Readonly<SkyfieldDetailsSnapshot>;
    next: readonly string[];
    shownBodies: readonly string[];
    stars: boolean;
    value: readonly string[];
  }>,
): void {
  const { allSlugs, change, details, next, shownBodies, stars, value } =
    context;
  const picked = findToggledLeaf(value, next);

  if (picked === undefined || applyPointPreset(picked, { change, stars })) {
    return;
  }

  if (picked.startsWith("focus-body:")) {
    focusBody(picked.slice("focus-body:".length), {
      allSlugs,
      change,
      details,
      shownBodies,
    });
  } else if (picked.startsWith("body:")) {
    toggleBodySlug(picked.slice("body:".length), {
      allSlugs,
      change,
      shownBodies,
    });
  }
}

/** Toggles one celestial body slug in `skyfield.bodies`. */
function toggleBodySlug(
  slug: string,
  context: Readonly<{
    allSlugs: readonly string[];
    change: (next: SkySearchChange) => void;
    shownBodies: readonly string[];
  }>,
): void {
  const { allSlugs, change, shownBodies } = context;
  const updated = shownBodies.includes(slug)
    ? shownBodies.filter((entry) => entry !== slug)
    : [...shownBodies, slug];

  if (updated.length === 0) {
    change({ "skyfield.bodies": "none" });
  } else if (updated.length === allSlugs.length) {
    change({ "skyfield.bodies": undefined });
  } else {
    change({ "skyfield.bodies": updated.join(",") });
  }
}
