import { Compass, Sparkles, Sun, Waypoints } from "lucide-react";
import { createElement } from "react";

import { normalizeSlug } from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-geometry.utilities";
import { listTargetBodySlugs } from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-target/skyfield-framing.utilities";
import {
  formatSkyfieldTarget,
  nameSkyfieldTarget,
  parseSkyfieldTarget,
} from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-target/skyfield-target.utilities";
import {
  SKYFIELD_APSIDES,
  SKYFIELD_DIVISIONS,
  SKYFIELD_TARGET_NAMES,
} from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-target/use-skyfield-target.constants";
import {
  CONSTELLATIONS,
  EMPTY_SKYFIELD_ALMANAC,
  EMPTY_SKYFIELD_DETAILS,
  SKYFIELD_BODIES,
  ZODIAC_SIGNS,
} from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield.constants";
import { TagLead } from "../../../../../../../calendar-page/components/index-calendar/components/tag-lead/tag-lead";

import {
  HIDDEN_DESCRIPTIONS,
  SKYFIELD_TARGET_ICONS,
} from "./use-skyfield-focus.constants";

import type { SkyfieldTarget } from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-target/use-skyfield-target.types";
import type {
  ConstellationRegion,
  SkyfieldAlmanacSnapshot,
  SkyfieldDetailsSnapshot,
  SkyfieldNamedStar,
} from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield.types";
import type { SkyfieldHiddenReason } from "./use-skyfield-focus.types";
import type { CascaderNode } from "@codebase/presentation";

// 🌎 Public Functions

/** The Focus menu: every target, in branches, each row valued as the link writes it. */
export function buildSkyfieldFocusMenu(
  context: Readonly<{
    almanac: Readonly<SkyfieldAlmanacSnapshot>;
    details: Readonly<SkyfieldDetailsSnapshot>;
    target: SkyfieldTarget | undefined;
  }>,
): CascaderNode[] {
  const { almanac, details, target } = context;
  const focused = target && formatSkyfieldTarget(target);

  return [
    { label: SKYFIELD_TARGET_NAMES.sky.whole, radio: true, value: "sky:whole" },
    buildBodiesBranch(details),
    buildSignsBranch(),
    buildConstellationsBranch(details, focused),
    ...buildStarsBranch(details.namedStars, target),
    ...buildAspectsBranch(almanac, focused),
    ...buildEclipsesBranch(almanac, target),
    buildSeasonsBranch(),
  ];
}

/** Why a target is unseen once loaded: the filter, else the drawn sky. */
export function findSkyfieldHiddenReason(
  target: SkyfieldTarget | undefined,
  {
    almanac,
    details,
  }: Readonly<{
    almanac: Readonly<SkyfieldAlmanacSnapshot>;
    details: Readonly<SkyfieldDetailsSnapshot>;
  }>,
): SkyfieldHiddenReason | undefined {
  // The kinds made of no bodies are always there.
  const slugs = listTargetBodySlugs(target);

  if (
    almanac !== EMPTY_SKYFIELD_ALMANAC &&
    slugs.some((slug) => !almanac.bodies.includes(slug))
  ) {
    return "filter";
  }

  return isMissingFromSky(target, slugs, details) ? "sky" : undefined;
}

/** Says why each hidden row cannot be picked; the focused one still can. */
export function markHiddenSkyfieldRows(
  items: CascaderNode[],
  context: Parameters<typeof buildSkyfieldFocusMenu>[0],
): CascaderNode[] {
  const { target } = context;
  const focused = target && formatSkyfieldTarget(target);
  // A queue, not recursion, to keep the call stacks shallow.
  const rows = [...items];

  for (const row of rows) {
    rows.push(...(row.children ?? []));

    const listed = parseSkyfieldTarget(row.value);
    const descriptions = listed && HIDDEN_DESCRIPTIONS[listed.kind];
    // Only the kinds with something to say are asked why.
    const reason = descriptions && findSkyfieldHiddenReason(listed, context);
    const description = reason && descriptions[reason];

    if (description !== undefined) {
      row.description = description;
      row.disabled = row.value !== focused;
    }
  }

  return items;
}

// 🔏 Private Functions

// Loops, and rows written where they are built, keep the call stacks shallow.

/** The aspects held now, and the focused one once it ends; no branch when neither. */
function buildAspectsBranch(
  almanac: Readonly<SkyfieldAlmanacSnapshot>,
  focused: string | undefined,
): CascaderNode[] {
  const rows = new Map<string, CascaderNode>();

  for (const written of [...listHeldAspects(almanac), focused]) {
    const listed = parseSkyfieldTarget(written);

    if (listed?.kind !== "aspect") {
      continue;
    }

    const value = formatSkyfieldTarget(listed);
    const names: (string | undefined)[] = [];

    // A pattern's name leaves its bodies out, so the note says them.
    for (const slug of listed.bodySlugs.length > 2 ? listed.bodySlugs : []) {
      names.push(SKYFIELD_TARGET_NAMES.body[slug]);
    }

    rows.set(value, {
      ...(names.length > 0 && { description: names.join(", ") }),
      label: nameSkyfieldTarget(listed),
      radio: true,
      value,
    });
  }

  return rows.size === 0
    ? []
    : [
        {
          children: [...rows.values()],
          data: { folder: true },
          description: "Fit every body of an aspect or pattern.",
          icon: createElement(SKYFIELD_TARGET_ICONS.aspect, {
            "aria-hidden": "true",
          }),
          label: "Aspects",
          value: "branch:focus-aspects",
        },
      ];
}

/** Builds the Bodies folder. */
function buildBodiesBranch(
  details: Readonly<SkyfieldDetailsSnapshot>,
): CascaderNode {
  const bySlug = new Map(details.bodies.map((body) => [body.slug, body]));
  const children: CascaderNode[] = [];

  for (const body of SKYFIELD_BODIES) {
    const detail = bySlug.get(body.slug);

    children.push({
      description:
        detail === undefined
          ? "Center in view"
          : `${detail.signDegrees.toFixed(0)}° ${detail.signName} · center in view`,
      icon: createElement(TagLead, { label: body.name }),
      label: body.name,
      radio: true,
      value: formatSkyfieldTarget({ kind: "body", slug: body.slug }),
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

/** Builds the Constellations folder grouped by sky region. */
function buildConstellationsBranch(
  details: Readonly<SkyfieldDetailsSnapshot>,
  focused: string | undefined,
): CascaderNode {
  const byName = new Map(
    details.constellations.map((entry) => [entry.name, entry]),
  );
  const buckets: Record<ConstellationRegion, CascaderNode[]> = {
    equatorial: [],
    northern: [],
    "south-polar": [],
    southern: [],
    zodiac: [],
  };

  for (const entry of CONSTELLATIONS) {
    const detail = byName.get(entry.name);
    const value = formatSkyfieldTarget({
      kind: "constellation",
      slug: normalizeSlug(entry.name),
    });
    const isFocused = focused === value;
    if (isFilteredOut(details, detail) && !isFocused) {
      continue;
    }

    buckets[entry.region].push({
      description:
        detail === undefined
          ? "Center constellation in view."
          : `${detail.designation} · ${String(detail.starCount)} stars · center in view`,
      disabled: details.constellations.length === 0 && !isFocused,
      label: entry.name,
      radio: true,
      value,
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

/** The eclipses held now, and the focused one once it ends; no branch when neither. */
function buildEclipsesBranch(
  almanac: Readonly<SkyfieldAlmanacSnapshot>,
  target: SkyfieldTarget | undefined,
): CascaderNode[] {
  const kinds = new Set<"lunar" | "solar">();
  const children: CascaderNode[] = [];

  for (const eclipse of almanac.eclipses) {
    kinds.add(eclipse.kind);
  }

  if (target?.kind === "eclipse") {
    kinds.add(target.slug);
  }

  for (const slug of kinds) {
    children.push({
      label: SKYFIELD_TARGET_NAMES.eclipse[slug],
      radio: true,
      value: formatSkyfieldTarget({ kind: "eclipse", slug }),
    });
  }

  return children.length === 0
    ? []
    : [
        {
          children,
          data: { folder: true },
          description: "Fit the Sun and Moon of an eclipse.",
          icon: createElement(SKYFIELD_TARGET_ICONS.eclipse, {
            "aria-hidden": "true",
          }),
          label: "Eclipses",
          value: "branch:focus-eclipses",
        },
      ];
}

/** Builds the Seasons folder: seasons, the eight divisions and Earth's apsides. */
function buildSeasonsBranch(): CascaderNode {
  const seasons: CascaderNode[] = [];
  const divisions: CascaderNode[] = [];

  for (const division of SKYFIELD_DIVISIONS) {
    const { longitudeDegrees, name, seasonName, slug } = division;

    if (seasonName !== undefined) {
      seasons.push({
        description: `${String(longitudeDegrees)}°–${String(longitudeDegrees + 90)}° ecliptic`,
        label: seasonName,
        radio: true,
        value: formatSkyfieldTarget({ kind: "season", slug }),
      });
    }

    divisions.push({
      description: `${String(longitudeDegrees)}° ecliptic`,
      label: name,
      radio: true,
      value: formatSkyfieldTarget({ kind: "division", slug }),
    });
  }

  for (const slug of ["perihelion", "aphelion"] as const) {
    divisions.push({
      description: `${String(SKYFIELD_APSIDES[slug].longitudeDegrees)}° ecliptic`,
      label: SKYFIELD_APSIDES[slug].name,
      radio: true,
      value: formatSkyfieldTarget({ kind: "apsis", slug }),
    });
  }

  return {
    children: [...seasons, ...divisions],
    data: { folder: true },
    description: "Seasons, solstices, equinoxes and Earth's apsides.",
    icon: createElement(SKYFIELD_TARGET_ICONS.season, {
      "aria-hidden": "true",
    }),
    label: "Seasons",
    value: "branch:focus-seasons",
  };
}

/** Builds the Zodiac signs folder. */
function buildSignsBranch(): CascaderNode {
  const children: CascaderNode[] = [];

  for (const sign of ZODIAC_SIGNS) {
    children.push({
      description: `${String(sign.midpointLongitude - 15)}°–${String(sign.midpointLongitude + 15)}° ecliptic · center in view`,
      icon: createElement(TagLead, { label: sign.name }),
      label: sign.name,
      radio: true,
      value: formatSkyfieldTarget({ kind: "sign", slug: sign.slug }),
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

/** Every named star by name, and the focused one if unnamed; no branch when neither. */
function buildStarsBranch(
  namedStars: readonly SkyfieldNamedStar[],
  target: SkyfieldTarget | undefined,
): CascaderNode[] {
  const names = new Map<number, null | string | undefined>();

  for (const { hipparcosNumber, name } of namedStars) {
    names.set(hipparcosNumber, name);
  }

  if (target?.kind === "star" && !names.has(target.hipparcosNumber)) {
    names.set(target.hipparcosNumber, undefined);
  }

  const children: CascaderNode[] = [];

  for (const [hipparcosNumber, name] of names) {
    const star: SkyfieldTarget = { hipparcosNumber, kind: "star" };

    children.push({
      label: nameSkyfieldTarget(star, name),
      radio: true,
      value: formatSkyfieldTarget(star),
    });
  }

  children.sort((first, second) => first.label.localeCompare(second.label));

  return children.length === 0
    ? []
    : [
        {
          children,
          data: { folder: true },
          description: "Center and zoom onto a bright named star.",
          icon: createElement(Sparkles, { "aria-hidden": "true" }),
          label: "Stars",
          value: "branch:focus-stars",
        },
      ];
}

/** Whether the filter leaves a loaded constellation no star to show. */
function isFilteredOut(
  details: Readonly<SkyfieldDetailsSnapshot>,
  detail: SkyfieldDetailsSnapshot["constellations"][number] | undefined,
): boolean {
  return (
    details.constellations.length > 0 &&
    (detail === undefined || detail.stars.length === 0)
  );
}

/** Whether the committed sky leaves out what the target draws. */
function isMissingFromSky(
  target: SkyfieldTarget | undefined,
  bodySlugs: readonly string[],
  details: Readonly<SkyfieldDetailsSnapshot>,
): boolean {
  // Playback's bodies alone carry the empty sets on, until a sky is committed.
  if (details.drawnStars === EMPTY_SKYFIELD_DETAILS.drawnStars) {
    return false;
  }

  if (target?.kind === "constellation") {
    return !details.drawnConstellations.has(target.slug);
  }

  if (target?.kind === "star") {
    return !details.drawnStars.has(target.hipparcosNumber);
  }

  // Listed but not drawn: the API cannot place every body.
  const missing = new Set(bodySlugs);

  for (const { slug } of details.bodies) {
    missing.delete(slug);
  }

  return missing.size > 0;
}

/** The aspects and patterns the almanac holds now, as the link writes them. */
function listHeldAspects(almanac: Readonly<SkyfieldAlmanacSnapshot>): string[] {
  const written: string[] = [];

  for (const chord of almanac.aspects) {
    const bodySlugs =
      chord.compoundSlug === undefined
        ? [chord.bodyASlug, chord.bodyBSlug]
        : chord.bodySlugs;

    written.push(["aspect", chord.slug, ...bodySlugs].join(":"));
  }

  return written;
}
