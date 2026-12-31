import { Compass, Sparkles, Sun, Waypoints } from "lucide-react";
import { createElement, Fragment, useMemo } from "react";

import { AttributeLead } from "../../../../../../../calendar-page/components/index-calendar/components/attribute-lead/attribute-lead";
import { normalizeSlug } from "../../../../../../../skyfield/hooks/use-skyfield-overrides/skyfield-geometry.utilities";
import { useSkyfieldTargetLinks } from "../../../../../../../skyfield/hooks/use-skyfield-target/hooks/use-skyfield-target-links/use-skyfield-target-links";
import { parseSkyfieldTarget } from "../../../../../../../skyfield/hooks/use-skyfield-target/skyfield-target.utilities";
import {
  SKYFIELD_APSIDES,
  SKYFIELD_DIVISIONS,
  SKYFIELD_TARGET_NAMES,
} from "../../../../../../../skyfield/hooks/use-skyfield-target/use-skyfield-target.constants";
import {
  CONSTELLATIONS,
  SKYFIELD_BODIES,
  ZODIAC_SIGNS,
} from "../../../../../../../skyfield/hooks/use-skyfield/skyfield.constants";
import { SKYFIELD_TARGET_ICONS } from "../use-skyfield-focus/use-skyfield-focus.constants";
import { useSkyfieldHiddenRows } from "../use-skyfield-hidden-rows/use-skyfield-hidden-rows";

import type { SkyfieldTarget } from "../../../../../../../skyfield/hooks/use-skyfield-target/use-skyfield-target.types";
import type {
  ConstellationRegion,
  SkyfieldAlmanacSnapshot,
  SkyfieldDetailsSnapshot,
  SkyfieldNamedStar,
} from "../../../../../../../skyfield/hooks/use-skyfield/skyfield.types";
import type {
  FocusMenuLinks,
  UseSkyfieldFocusMenuParameters,
  UseSkyfieldFocusMenuResult,
} from "./use-skyfield-focus-menu.types";
import type { QueryMenuNode } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🧩 Hook

/**
 * Builds the Focus menu's rows from what the sky has loaded, hidden ones marked.
 */
export function useSkyfieldFocusMenu(
  parameters: Readonly<UseSkyfieldFocusMenuParameters>,
): UseSkyfieldFocusMenuResult {
  const { almanac, lines, loaded, target } = parameters;

  // 🪝 Hooks
  const { formatSkyfieldTarget, nameSkyfieldTarget } = useSkyfieldTargetLinks();
  const { markHiddenSkyfieldRows } = useSkyfieldHiddenRows();
  // Memoized, as hundreds of rows need no rebuild while the camera moves.
  const { details, items } = useMemo(() => {
    // No figure is drawn while the lines are off.
    const drawn = lines
      ? loaded
      : { ...loaded, drawnConstellations: new Set<string>() };
    const context = { almanac, details: drawn, target };
    const links = { formatSkyfieldTarget, nameSkyfieldTarget };

    const focused = target && formatSkyfieldTarget(target);
    // Written here: a function of its own would pass the call depth limit.
    const rows: QueryMenuNode[] = [
      { label: SKYFIELD_TARGET_NAMES.sky.whole, value: "sky:whole" },
      buildBodiesBranch(drawn, links),
      buildSignsBranch(links),
      buildConstellationsBranch(drawn, { focused, links }),
      ...buildStarsBranch(drawn.namedStars, { links, target }),
      ...buildAspectsBranch(almanac, { focused, links }),
      ...buildEclipsesBranch(almanac, { links, target }),
      buildSeasonsBranch(links),
    ];

    return { details: drawn, items: markHiddenSkyfieldRows(rows, context) };
  }, [
    almanac,
    formatSkyfieldTarget,
    lines,
    loaded,
    markHiddenSkyfieldRows,
    nameSkyfieldTarget,
    target,
  ]);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    details,
    items,
  };
}

// 🔏 Private Functions

// Loops, and rows written where they are built, keep the call stacks shallow.

/** The aspects held now, and the focused one once it ends; no branch when neither. */
function buildAspectsBranch(
  almanac: Readonly<SkyfieldAlmanacSnapshot>,
  {
    focused,
    links,
  }: Readonly<{
    focused: string | undefined;
    links: Readonly<FocusMenuLinks>;
  }>,
): QueryMenuNode[] {
  const rows = new Map<string, QueryMenuNode>();

  for (const written of [...listHeldAspects(almanac), focused]) {
    const listed = parseSkyfieldTarget(written);

    if (listed?.kind !== "aspect") {
      continue;
    }

    const value = links.formatSkyfieldTarget(listed);
    const names: string[] = [];

    for (const slug of listed.bodySlugs) {
      names.push(SKYFIELD_TARGET_NAMES.body[slug] ?? slug);
    }

    const label = links.nameSkyfieldTarget(listed);

    rows.set(value, {
      // A pattern's name leaves its bodies out, so the note says them.
      ...(names.length > 2 && { note: names.join(", ") }),
      icon: drawAspectIcon(listed.slug, label, names),
      label,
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
  links: Readonly<FocusMenuLinks>,
): QueryMenuNode {
  const bySlug = new Map<string, SkyfieldDetailsSnapshot["bodies"][number]>();
  const children: QueryMenuNode[] = [];

  for (const detail of details.bodies) {
    bySlug.set(detail.slug, detail);
  }

  for (const body of SKYFIELD_BODIES) {
    const detail = bySlug.get(body.slug);

    children.push({
      icon: createElement(AttributeLead, { label: body.name }),
      label: body.name,
      note:
        detail === undefined
          ? "Center in view"
          : `${detail.signDegrees.toFixed(0)}° ${detail.signName} · center in view`,
      value: links.formatSkyfieldTarget({ kind: "body", slug: body.slug }),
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
    links,
  }: Readonly<{
    focused: string | undefined;
    links: Readonly<FocusMenuLinks>;
  }>,
): QueryMenuNode {
  const byName = new Map<
    string,
    SkyfieldDetailsSnapshot["constellations"][number]
  >();
  const buckets: Record<ConstellationRegion, QueryMenuNode[]> = {
    equatorial: [],
    northern: [],
    "south-polar": [],
    southern: [],
    zodiac: [],
  };

  for (const detail of details.constellations) {
    byName.set(detail.name, detail);
  }

  for (const entry of CONSTELLATIONS) {
    const detail = byName.get(entry.name);
    const value = links.formatSkyfieldTarget({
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
    links,
    target,
  }: Readonly<{
    links: Readonly<FocusMenuLinks>;
    target: SkyfieldTarget | undefined;
  }>,
): QueryMenuNode[] {
  const kinds = new Map<"lunar" | "solar", string>();
  const children: QueryMenuNode[] = [];

  for (const eclipse of almanac.eclipses) {
    // Its type, such as "Total Lunar", has a symbol of its own.
    kinds.set(
      eclipse.kind,
      eclipse.name.replace(/^.*?(\S+ \S+) Eclipse.*$/u, "$1"),
    );
  }

  if (target?.kind === "eclipse" && !kinds.has(target.slug)) {
    kinds.set(target.slug, "");
  }

  for (const [slug, type] of kinds) {
    children.push({
      icon: createElement(AttributeLead, { icon: "eclipse", label: type }),
      label: SKYFIELD_TARGET_NAMES.eclipse[slug],
      value: links.formatSkyfieldTarget({ kind: "eclipse", slug }),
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
function buildSeasonsBranch(links: Readonly<FocusMenuLinks>): QueryMenuNode {
  const seasons: QueryMenuNode[] = [];
  const divisions: QueryMenuNode[] = [];

  for (const division of SKYFIELD_DIVISIONS) {
    const { longitudeDegrees, name, seasonName, slug } = division;

    if (seasonName !== undefined) {
      seasons.push({
        icon: createElement(AttributeLead, { label: seasonName }),
        label: seasonName,
        note: `${String(longitudeDegrees)}°–${String(longitudeDegrees + 90)}° ecliptic`,
        value: links.formatSkyfieldTarget({ kind: "season", slug }),
      });
    }

    divisions.push({
      icon: createElement(AttributeLead, { label: name }),
      label: name,
      note: `${String(longitudeDegrees)}° ecliptic`,
      value: links.formatSkyfieldTarget({ kind: "division", slug }),
    });
  }

  for (const slug of ["perihelion", "aphelion"] as const) {
    divisions.push({
      icon: createElement(AttributeLead, {
        label: SKYFIELD_APSIDES[slug].name,
      }),
      label: SKYFIELD_APSIDES[slug].name,
      note: `${String(SKYFIELD_APSIDES[slug].longitudeDegrees)}° ecliptic`,
      value: links.formatSkyfieldTarget({ kind: "apsis", slug }),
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
function buildSignsBranch(links: Readonly<FocusMenuLinks>): QueryMenuNode {
  const children: QueryMenuNode[] = [];

  for (const sign of ZODIAC_SIGNS) {
    children.push({
      icon: createElement(AttributeLead, { label: sign.name }),
      label: sign.name,
      note: `${String(sign.midpointLongitude - 15)}°–${String(sign.midpointLongitude + 15)}° ecliptic · center in view`,
      value: links.formatSkyfieldTarget({ kind: "sign", slug: sign.slug }),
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
    links,
    target,
  }: Readonly<{
    links: Readonly<FocusMenuLinks>;
    target: SkyfieldTarget | undefined;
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
      label: links.nameSkyfieldTarget(star, name),
      value: links.formatSkyfieldTarget(star),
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

/** An aspect's symbol between its bodies', as its name reads, or a pattern's alone. */
function drawAspectIcon(
  slug: string,
  label: string,
  [first = "", second = "", ...others]: readonly string[],
): ReactNode {
  const symbol = createElement(AttributeLead, {
    icon: "triangle",
    id: slug.replaceAll("_", "-"),
    label,
  });

  return others.length > 0
    ? symbol
    : createElement(
        Fragment,
        null,
        createElement(AttributeLead, { label: first }),
        symbol,
        createElement(AttributeLead, { label: second }),
      );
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
