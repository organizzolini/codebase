import { Compass, Sparkles, Sun, Waypoints } from "lucide-react";
import { createElement } from "react";

import { AttributeLead } from "../../../../../../../calendar-page/components/index-calendar/components/attribute-lead/attribute-lead";
import { normalizeSlug } from "../../../../../../../skyfield/hooks/use-skyfield-overrides/skyfield-geometry.utilities";
import { parseSkyfieldTarget } from "../../../../../../../skyfield/hooks/use-skyfield-target/skyfield-target.utilities";
import {
  SKYFIELD_APSIDES,
  SKYFIELD_DIVISIONS,
  SKYFIELD_TARGET_NAMES,
} from "../../../../../../../skyfield/hooks/use-skyfield-target/use-skyfield-target.constants";
import {
  CONSTELLATIONS,
  EMPTY_SKYFIELD_ALMANAC,
  EMPTY_SKYFIELD_DETAILS,
  SKYFIELD_BODIES,
  ZODIAC_SIGNS,
} from "../../../../../../../skyfield/hooks/use-skyfield/skyfield.constants";

import {
  HIDDEN_DESCRIPTIONS,
  SKYFIELD_TARGET_ICONS,
} from "./use-skyfield-focus.constants";

import type { SkyfieldTarget } from "../../../../../../../skyfield/hooks/use-skyfield-target/use-skyfield-target.types";
import type {
  ConstellationRegion,
  SkyfieldAlmanacSnapshot,
  SkyfieldDetailsSnapshot,
  SkyfieldNamedStar,
} from "../../../../../../../skyfield/hooks/use-skyfield/skyfield.types";
import type {
  FocusMenuTools,
  SkyfieldHiddenReason,
} from "./use-skyfield-focus.types";
import type { QueryMenuNode } from "@codebase/presentation";

// 🌎 Public Functions

/** The Focus menu: every target, in branches, each row valued as the link writes it. */
export function buildSkyfieldFocusMenu(
  context: Readonly<{
    almanac: Readonly<SkyfieldAlmanacSnapshot>;
    details: Readonly<SkyfieldDetailsSnapshot>;
    target: SkyfieldTarget | undefined;
    tools: Readonly<FocusMenuTools>;
  }>,
): QueryMenuNode[] {
  const { almanac, details, target, tools } = context;
  const focused = target && tools.formatSkyfieldTarget(target);

  return [
    { label: SKYFIELD_TARGET_NAMES.sky.whole, value: "sky:whole" },
    buildBodiesBranch(details, tools),
    buildSignsBranch(tools),
    buildConstellationsBranch(details, { focused, tools }),
    ...buildStarsBranch(details.namedStars, { target, tools }),
    ...buildAspectsBranch(almanac, { focused, tools }),
    ...buildEclipsesBranch(almanac, { target, tools }),
    buildSeasonsBranch(tools),
  ];
}

/** Why a target is unseen once loaded: the filter, else the drawn sky. */
export function findSkyfieldHiddenReason(
  target: SkyfieldTarget | undefined,
  {
    almanac,
    details,
    tools,
  }: Readonly<{
    almanac: Readonly<SkyfieldAlmanacSnapshot>;
    details: Readonly<SkyfieldDetailsSnapshot>;
    tools: Readonly<Pick<FocusMenuTools, "listTargetBodySlugs">>;
  }>,
): SkyfieldHiddenReason | undefined {
  // The kinds made of no bodies are always there.
  const slugs = tools.listTargetBodySlugs(target);

  // A loop rather than a predicate keeps the call stacks shallow.
  for (const slug of almanac === EMPTY_SKYFIELD_ALMANAC ? [] : slugs) {
    if (!almanac.bodies.includes(slug)) {
      return "filter";
    }
  }

  return isMissingFromSky(target, slugs, details) ? "sky" : undefined;
}

/** Says why each hidden row cannot be picked; the focused one still can. */
export function markHiddenSkyfieldRows(
  items: QueryMenuNode[],
  context: Parameters<typeof buildSkyfieldFocusMenu>[0],
): QueryMenuNode[] {
  const { target, tools } = context;
  const focused = target && tools.formatSkyfieldTarget(target);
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
      row.note = description;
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
  {
    focused,
    tools,
  }: Readonly<{
    focused: string | undefined;
    tools: Readonly<FocusMenuTools>;
  }>,
): QueryMenuNode[] {
  const rows = new Map<string, QueryMenuNode>();

  for (const written of [...listHeldAspects(almanac), focused]) {
    const listed = parseSkyfieldTarget(written);

    if (listed?.kind !== "aspect") {
      continue;
    }

    const value = tools.formatSkyfieldTarget(listed);
    const names: (string | undefined)[] = [];

    // A pattern's name leaves its bodies out, so the note says them.
    for (const slug of listed.bodySlugs.length > 2 ? listed.bodySlugs : []) {
      names.push(SKYFIELD_TARGET_NAMES.body[slug]);
    }

    rows.set(value, {
      ...(names.length > 0 && { note: names.join(", ") }),
      label: tools.nameSkyfieldTarget(listed),
      value,
    });
  }

  return rows.size === 0
    ? []
    : [
        {
          children: [...rows.values()],
          icon: createElement(SKYFIELD_TARGET_ICONS.aspect, {
            "aria-hidden": "true",
          }),
          label: "Aspects",
          note: "Fit every body of an aspect or pattern.",
          value: "branch:focus-aspects",
        },
      ];
}

/** Builds the Bodies folder. */
function buildBodiesBranch(
  details: Readonly<SkyfieldDetailsSnapshot>,
  tools: Readonly<FocusMenuTools>,
): QueryMenuNode {
  const bySlug = new Map(details.bodies.map((body) => [body.slug, body]));
  const children: QueryMenuNode[] = [];

  for (const body of SKYFIELD_BODIES) {
    const detail = bySlug.get(body.slug);

    children.push({
      icon: createElement(AttributeLead, { label: body.name }),
      label: body.name,
      note:
        detail === undefined
          ? "Center in view"
          : `${detail.signDegrees.toFixed(0)}° ${detail.signName} · center in view`,
      value: tools.formatSkyfieldTarget({ kind: "body", slug: body.slug }),
    });
  }

  return {
    children,
    icon: createElement(Sun, { "aria-hidden": "true" }),
    label: "Bodies",
    note: "Center and zoom onto a plotted celestial body.",
    value: "branch:focus-bodies",
  };
}

/** Builds the Constellations folder grouped by sky region. */
function buildConstellationsBranch(
  details: Readonly<SkyfieldDetailsSnapshot>,
  {
    focused,
    tools,
  }: Readonly<{
    focused: string | undefined;
    tools: Readonly<FocusMenuTools>;
  }>,
): QueryMenuNode {
  const byName = new Map(
    details.constellations.map((entry) => [entry.name, entry]),
  );
  const buckets: Record<ConstellationRegion, QueryMenuNode[]> = {
    equatorial: [],
    northern: [],
    "south-polar": [],
    southern: [],
    zodiac: [],
  };

  for (const entry of CONSTELLATIONS) {
    const detail = byName.get(entry.name);
    const value = tools.formatSkyfieldTarget({
      kind: "constellation",
      slug: normalizeSlug(entry.name),
    });
    const isFocused = focused === value;
    if (isFilteredOut(details, detail) && !isFocused) {
      continue;
    }

    buckets[entry.region].push({
      disabled: details.constellations.length === 0 && !isFocused,
      label: entry.name,
      note:
        detail === undefined
          ? "Center constellation in view."
          : `${detail.designation} · ${String(detail.starCount)} stars · center in view`,
      value,
    });
  }

  return {
    children: [
      {
        children: buckets.zodiac,
        label: "Zodiac",
        note: "The twelve zodiac constellations along the ecliptic.",
        value: "branch:focus-constellations-zodiac",
      },
      {
        children: [
          {
            children: buckets.northern,
            label: "Northern sky",
            note: "Constellations north of +20° declination.",
            value: "branch:focus-constellations-northern",
          },
          {
            children: buckets.equatorial,
            label: "Equatorial sky",
            note: "Constellations along the celestial equator.",
            value: "branch:focus-constellations-equatorial",
          },
          {
            children: buckets.southern,
            label: "Southern sky",
            note: "Mid-southern constellations (-20° to -45°).",
            value: "branch:focus-constellations-southern",
          },
          ...(buckets["south-polar"].length > 0
            ? [
                {
                  children: buckets["south-polar"],
                  label: "South polar",
                  note: "Deep southern constellations below -45°.",
                  value: "branch:focus-constellations-south-polar",
                },
              ]
            : []),
        ],
        label: "Other",
        note: "Non-zodiac constellations visible in the dome.",
        value: "branch:focus-constellations-other",
      },
    ],
    icon: createElement(Waypoints, { "aria-hidden": "true" }),
    label: "Constellations",
    note: "Center and zoom onto a constellation figure.",
    value: "branch:focus-constellations",
  };
}

/** The eclipses held now, and the focused one once it ends; no branch when neither. */
function buildEclipsesBranch(
  almanac: Readonly<SkyfieldAlmanacSnapshot>,
  {
    target,
    tools,
  }: Readonly<{
    target: SkyfieldTarget | undefined;
    tools: Readonly<FocusMenuTools>;
  }>,
): QueryMenuNode[] {
  const kinds = new Set<"lunar" | "solar">();
  const children: QueryMenuNode[] = [];

  for (const eclipse of almanac.eclipses) {
    kinds.add(eclipse.kind);
  }

  if (target?.kind === "eclipse") {
    kinds.add(target.slug);
  }

  for (const slug of kinds) {
    children.push({
      label: SKYFIELD_TARGET_NAMES.eclipse[slug],
      value: tools.formatSkyfieldTarget({ kind: "eclipse", slug }),
    });
  }

  return children.length === 0
    ? []
    : [
        {
          children,
          icon: createElement(SKYFIELD_TARGET_ICONS.eclipse, {
            "aria-hidden": "true",
          }),
          label: "Eclipses",
          note: "Fit the Sun and Moon of an eclipse.",
          value: "branch:focus-eclipses",
        },
      ];
}

/** Builds the Seasons folder: seasons, the eight divisions and Earth's apsides. */
function buildSeasonsBranch(tools: Readonly<FocusMenuTools>): QueryMenuNode {
  const seasons: QueryMenuNode[] = [];
  const divisions: QueryMenuNode[] = [];

  for (const division of SKYFIELD_DIVISIONS) {
    const { longitudeDegrees, name, seasonName, slug } = division;

    if (seasonName !== undefined) {
      seasons.push({
        label: seasonName,
        note: `${String(longitudeDegrees)}°–${String(longitudeDegrees + 90)}° ecliptic`,
        value: tools.formatSkyfieldTarget({ kind: "season", slug }),
      });
    }

    divisions.push({
      label: name,
      note: `${String(longitudeDegrees)}° ecliptic`,
      value: tools.formatSkyfieldTarget({ kind: "division", slug }),
    });
  }

  for (const slug of ["perihelion", "aphelion"] as const) {
    divisions.push({
      label: SKYFIELD_APSIDES[slug].name,
      note: `${String(SKYFIELD_APSIDES[slug].longitudeDegrees)}° ecliptic`,
      value: tools.formatSkyfieldTarget({ kind: "apsis", slug }),
    });
  }

  return {
    children: [...seasons, ...divisions],
    icon: createElement(SKYFIELD_TARGET_ICONS.season, {
      "aria-hidden": "true",
    }),
    label: "Seasons",
    note: "Seasons, solstices, equinoxes and Earth's apsides.",
    value: "branch:focus-seasons",
  };
}

/** Builds the Zodiac signs folder. */
function buildSignsBranch(tools: Readonly<FocusMenuTools>): QueryMenuNode {
  const children: QueryMenuNode[] = [];

  for (const sign of ZODIAC_SIGNS) {
    children.push({
      icon: createElement(AttributeLead, { label: sign.name }),
      label: sign.name,
      note: `${String(sign.midpointLongitude - 15)}°–${String(sign.midpointLongitude + 15)}° ecliptic · center in view`,
      value: tools.formatSkyfieldTarget({ kind: "sign", slug: sign.slug }),
    });
  }

  return {
    children,
    icon: createElement(Compass, { "aria-hidden": "true" }),
    label: "Signs",
    note: "Center and zoom onto a zodiac sign along the ecliptic.",
    value: "branch:focus-signs",
  };
}

/** Every named star by name, and the focused one if unnamed; no branch when neither. */
function buildStarsBranch(
  namedStars: readonly SkyfieldNamedStar[],
  {
    target,
    tools,
  }: Readonly<{
    target: SkyfieldTarget | undefined;
    tools: Readonly<FocusMenuTools>;
  }>,
): QueryMenuNode[] {
  const names = new Map<number, null | string | undefined>();

  for (const { hipparcosNumber, name } of namedStars) {
    names.set(hipparcosNumber, name);
  }

  if (target?.kind === "star" && !names.has(target.hipparcosNumber)) {
    names.set(target.hipparcosNumber, undefined);
  }

  const children: QueryMenuNode[] = [];

  for (const [hipparcosNumber, name] of names) {
    const star: SkyfieldTarget = { hipparcosNumber, kind: "star" };

    children.push({
      label: tools.nameSkyfieldTarget(star, name),
      value: tools.formatSkyfieldTarget(star),
    });
  }

  children.sort((first, second) => first.label.localeCompare(second.label));

  return children.length === 0
    ? []
    : [
        {
          children,
          icon: createElement(Sparkles, { "aria-hidden": "true" }),
          label: "Stars",
          note: "Center and zoom onto a bright named star.",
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
