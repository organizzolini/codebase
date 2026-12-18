import {
  Compass,
  Crosshair,
  Orbit,
  PieChart,
  Triangle,
  Waypoints,
} from "lucide-react";
import { createElement } from "react";

import {
  computeFocusTarget,
  eclipticToEquatorial,
  findToggledLeaf,
  resolveSelectedSlugs,
} from "../../../../../../../skyfield-backdrop/hooks/use-skyfield/skyfield-details.utilities";
import {
  SKYFIELD_ASPECTS,
  ZODIAC_SIGNS,
} from "../../../../../../../skyfield-backdrop/hooks/use-skyfield/skyfield.constants";

import type { SkySearchChange } from "../../../../../../hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/skyfield-controls.types";
import type { QueryMenuModel } from "../../../../../query-strip/query-strip.types";
import type {
  UseSkyfieldLinesParameters,
  UseSkyfieldLinesResult,
} from "./use-skyfield-lines.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Builds the Lines query strip combining constellations, ecliptic, zodiac boundaries, and planetary aspects.
 */
export function useSkyfieldLines(
  parameters: Readonly<UseSkyfieldLinesParameters>,
): UseSkyfieldLinesResult {
  const {
    aspects,
    change,
    constellations,
    ecliptic,
    onSkyPick,
    signPie,
    signs,
    skyNodes,
    skyValue,
  } = parameters;

  // 🪝 Hooks

  // 🏗 Setup
  const allSignSlugs = ZODIAC_SIGNS.map((sign) => sign.slug);
  const shownSigns = resolveSelectedSlugs(signs, allSignSlugs);
  const shownAspects = resolveAspects(aspects);
  const value = [
    ...skyValue,
    ...buildSignValues(shownSigns, allSignSlugs, signPie),
    ...buildAspectValues(shownAspects),
  ];
  const items = buildLinesItems(skyNodes);

  // 💪 Handlers
  const menu: QueryMenuModel = {
    cascade: false,
    items,
    multiple: true,
    onValueChange: (next) => {
      handleLinePick({
        allSignSlugs,
        change,
        next,
        onSkyPick,
        shownAspects,
        shownSigns,
        signPie,
        value,
      });
    },
    placeholder: "Search lines...",
    value,
  };

  // ♻️ Lifecycle

  // 🎁 Result
  const label = describeLinesSummary({
    constellations,
    ecliptic,
    shownAspects,
    shownSigns,
  });

  return {
    lines: {
      facets: [
        {
          icon: createElement(Waypoints, { "aria-hidden": "true" }),
          key: "lines",
          label,
          menu,
        },
      ],
      hint: undefined,
      icon: Waypoints,
      menu,
      names: [label],
      title: "Lines",
    },
  };
}

// 🔏 Private Functions

/** Handles preset sign toggles; returns true if handled. */
function applySignPreset(
  picked: string,
  context: Readonly<{
    change: (next: SkySearchChange) => void;
    signPie: boolean;
  }>,
): boolean {
  if (picked === "signs:pie") {
    context.change({ "skyfield.signPie": context.signPie ? undefined : true });

    return true;
  }

  if (picked === "signs:all") {
    context.change({ "skyfield.signs": undefined });

    return true;
  }

  if (picked === "signs:none") {
    context.change({ "skyfield.signs": "none" });

    return true;
  }

  return false;
}

/** Builds the Aspects branch with group shortcuts and individual aspect toggles. */
function buildAspectsBranch(): CascaderNode {
  return {
    children: [
      {
        description: "Draw all major and minor planetary aspects with angles.",
        label: "All aspects",
        value: "aspects:all",
      },
      {
        description:
          "Draw Ptolemaic major aspects (conjunction, sextile, square, trine, opposition).",
        label: "Major aspects",
        value: "aspects:major",
      },
      {
        description:
          "Draw minor aspects (semisextile, semisquare, sesquiquadrate, quincunx).",
        label: "Minor aspects",
        value: "aspects:minor",
      },
      {
        description: "Hide all planetary aspect lines.",
        label: "No aspects",
        value: "aspects:none",
      },
      ...SKYFIELD_ASPECTS.map((aspect) => ({
        description: `${String(aspect.angleDegrees)}° ${aspect.group} aspect`,
        label: `${aspect.glyph} ${aspect.name} (${String(aspect.angleDegrees)}°)`,
        value: `aspect:${aspect.slug}`,
      })),
    ],
    description: "Draw planetary aspect lines and exact angles between bodies.",
    icon: createElement(Triangle, { "aria-hidden": "true" }),
    label: "Aspects",
    value: "branch:lines-aspects",
  };
}

/** Computes checked menu values for planetary aspects. */
function buildAspectValues(shownAspects: readonly string[]): string[] {
  const allSlugs = SKYFIELD_ASPECTS.map((aspect) => aspect.slug);
  const majorSlugs = SKYFIELD_ASPECTS.filter(
    (aspect) => aspect.group === "major",
  ).map((aspect) => aspect.slug);
  const minorSlugs = SKYFIELD_ASPECTS.filter(
    (aspect) => aspect.group === "minor",
  ).map((aspect) => aspect.slug);

  if (shownAspects.length === 0) {
    return ["aspects:none"];
  }

  const values = shownAspects.map((slug) => `aspect:${slug}`);

  if (shownAspects.length === allSlugs.length) {
    values.push("aspects:all");
  }

  if (
    shownAspects.length === majorSlugs.length &&
    majorSlugs.every((slug) => shownAspects.includes(slug))
  ) {
    values.push("aspects:major");
  }

  if (
    shownAspects.length === minorSlugs.length &&
    minorSlugs.every((slug) => shownAspects.includes(slug))
  ) {
    values.push("aspects:minor");
  }

  return values;
}

/** Builds the cascading items for Constellations, Ecliptic, Zodiac, and Aspects. */
function buildLinesItems(
  skyNodes: readonly CascaderNode[] | undefined,
): CascaderNode[] {
  let constellationNodes: CascaderNode[] = [];
  let eclipticNodes: CascaderNode[] = [];

  for (const node of skyNodes ?? []) {
    if (node.value === "branch:constellations") {
      constellationNodes = [...(node.children ?? [])];
    } else if (node.value === "branch:ecliptic") {
      eclipticNodes = (node.children ?? []).filter(
        (item) => item.value === "sky:ecliptic",
      );
    }
  }

  return [
    {
      children: constellationNodes,
      description: "Choose which constellation figures to draw.",
      icon: createElement(Waypoints, { "aria-hidden": "true" }),
      label: "Constellations",
      value: "branch:lines-constellations",
    },
    {
      children: eclipticNodes,
      description: "Toggle the Sun's ecliptic path across the sky.",
      icon: createElement(Orbit, { "aria-hidden": "true" }),
      label: "Ecliptic",
      value: "branch:lines-ecliptic",
    },
    buildZodiacBranch(),
    buildAspectsBranch(),
  ];
}

/** Computes checked menu values for zodiac signs and pie mode. */
function buildSignValues(
  shownSigns: readonly string[],
  allSlugs: readonly string[],
  signPie: boolean,
): string[] {
  const base =
    shownSigns.length === 0
      ? ["signs:none"]
      : shownSigns.length === allSlugs.length
        ? ["signs:all", ...shownSigns.map((slug) => `sign:${slug}`)]
        : shownSigns.map((slug) => `sign:${slug}`);

  return signPie ? [...base, "signs:pie"] : base;
}

/** Builds the Zodiac boundaries & focus branch. */
function buildZodiacBranch(): CascaderNode {
  return {
    children: [
      {
        description: "Show all twelve zodiac boundaries along the ecliptic.",
        label: "All signs",
        value: "signs:all",
      },
      {
        description: "Hide zodiac sign boundary ticks and glyphs.",
        label: "No signs",
        value: "signs:none",
      },
      {
        description:
          "Extend sign divisions all the way across the skyfield like a pie.",
        icon: createElement(PieChart, { "aria-hidden": "true" }),
        label: "Pie divisions across sky",
        value: "signs:pie",
      },
      {
        children: ZODIAC_SIGNS.map((sign) => ({
          description: `${String(sign.midpointLongitude - 15)}°–${String(sign.midpointLongitude + 15)}° ecliptic · center in view`,
          label: `${sign.glyph} ${sign.name}`,
          value: `focus-sign:${sign.slug}`,
        })),
        description: "Smoothly glide and zoom to a sign on the ecliptic.",
        icon: createElement(Crosshair, { "aria-hidden": "true" }),
        label: "Focus on a sign",
        value: "branch:focus-sign",
      },
      ...ZODIAC_SIGNS.map((sign) => ({
        description: `${String(sign.midpointLongitude - 15)}°–${String(sign.midpointLongitude + 15)}° ecliptic`,
        label: `${sign.glyph} ${sign.name}`,
        value: `sign:${sign.slug}`,
      })),
    ],
    description: "Toggle zodiac boundary ticks, pie slices, and focus signs.",
    icon: createElement(Compass, { "aria-hidden": "true" }),
    label: "Zodiac",
    value: "branch:lines-zodiac",
  };
}

/** Summarizes the active line layers on the toolbar facet. */
function describeLinesSummary(
  context: Readonly<{
    constellations: readonly string[];
    ecliptic: boolean;
    shownAspects: readonly string[];
    shownSigns: readonly string[];
  }>,
): string {
  const parts: string[] = [];

  if (context.constellations.length > 0) {
    parts.push("Constellations");
  }

  if (context.ecliptic) {
    parts.push("Ecliptic");
  }

  if (context.shownSigns.length > 0) {
    parts.push("Zodiac");
  }

  if (context.shownAspects.length > 0) {
    parts.push("Aspects");
  }

  return parts.length === 0 ? "None" : parts.join(" · ");
}

/** Focuses the camera on one zodiac sign along the ecliptic. */
function focusZodiacSign(
  slug: string,
  change: (next: SkySearchChange) => void,
): void {
  const sign = ZODIAC_SIGNS.find((entry) => entry.slug === slug);

  if (sign === undefined) {
    return;
  }

  const focus = computeFocusTarget(
    eclipticToEquatorial(sign.midpointLongitude),
    65,
  );

  change({
    "skyfield.altBottom": focus.altBottom,
    "skyfield.lon": focus.lon,
    "skyfield.vFov": focus.vFov,
  });
}

/** Updates `skyfield.aspects` when an aspect preset or individual aspect is toggled. */
function handleAspectPick(
  picked: string,
  shownAspects: readonly string[],
  change: (next: SkySearchChange) => void,
): void {
  if (picked === "aspects:all") {
    change({ "skyfield.aspects": "all" });

    return;
  }

  if (picked === "aspects:major") {
    change({ "skyfield.aspects": undefined });

    return;
  }

  if (picked === "aspects:minor") {
    change({ "skyfield.aspects": "minor" });

    return;
  }

  if (picked === "aspects:none") {
    change({ "skyfield.aspects": "none" });

    return;
  }

  const slug = picked.slice("aspect:".length);
  const updated = shownAspects.includes(slug)
    ? shownAspects.filter((entry) => entry !== slug)
    : [...shownAspects, slug];

  change({
    "skyfield.aspects": updated.length === 0 ? "none" : updated.join(","),
  });
}

/** Handles picking an item from the Lines menu. */
function handleLinePick(
  context: Readonly<{
    allSignSlugs: readonly string[];
    change: (next: SkySearchChange) => void;
    next: readonly string[];
    onSkyPick: (leaf: string) => void;
    shownAspects: readonly string[];
    shownSigns: readonly string[];
    signPie: boolean;
    value: readonly string[];
  }>,
): void {
  const { change, next, onSkyPick, value } = context;
  const picked = findToggledLeaf(value, next);

  if (picked === undefined) {
    return;
  }

  if (picked.startsWith("aspects:") || picked.startsWith("aspect:")) {
    handleAspectPick(picked, context.shownAspects, change);

    return;
  }

  if (
    picked.startsWith("signs:") ||
    picked.startsWith("sign:") ||
    picked.startsWith("focus-sign:")
  ) {
    handleSignPick(picked, context);

    return;
  }

  onSkyPick(picked);
}

/** Updates `skyfield.signs`, `skyfield.signPie`, or focuses the camera on a zodiac sign. */
function handleSignPick(
  picked: string,
  context: Readonly<{
    allSignSlugs: readonly string[];
    change: (next: SkySearchChange) => void;
    shownSigns: readonly string[];
    signPie: boolean;
  }>,
): void {
  const { allSignSlugs, change, shownSigns, signPie } = context;

  if (applySignPreset(picked, { change, signPie })) {
    return;
  }

  if (picked.startsWith("focus-sign:")) {
    focusZodiacSign(picked.slice("focus-sign:".length), change);

    return;
  }

  const slug = picked.slice("sign:".length);
  const updated = shownSigns.includes(slug)
    ? shownSigns.filter((entry) => entry !== slug)
    : [...shownSigns, slug];
  const nextValue =
    updated.length === 0
      ? "none"
      : updated.length === allSignSlugs.length
        ? undefined
        : updated.join(",");

  change({ "skyfield.signs": nextValue });
}

/** Expands aspect group keywords (`all`, `major`, `minor`) to concrete aspect slugs. */
function resolveAspects(selected: readonly string[]): string[] {
  if (selected.includes("all")) {
    return SKYFIELD_ASPECTS.map((aspect) => aspect.slug);
  }

  const wanted = new Set(selected);

  return SKYFIELD_ASPECTS.filter(
    (aspect) => wanted.has(aspect.slug) || wanted.has(aspect.group),
  ).map((aspect) => aspect.slug);
}
