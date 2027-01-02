import {
  Galaxy,
  Globe,
  Info,
  Layers,
  Orbit,
  Palette,
  PieChart,
  Sparkles,
  Spline,
  SquareDashed,
  Waypoints,
} from "lucide-react";
import { createElement } from "react";

import { normalizeSlug } from "../../../../../skyfield/hooks/use-skyfield-overrides/skyfield-geometry.utilities";
import { SKYFIELD_WHEELS } from "../../../../../skyfield/hooks/use-skyfield/projection-tables.constants";
import { CONSTELLATIONS } from "../../../../../skyfield/hooks/use-skyfield/skyfield.constants";
import {
  CONSTELLATION_REGIONS,
  FIGURE_PREFIX,
  REGION_PREFIX,
  SKY_DESCRIPTIONS,
} from "../../use-sky-rows.constants";
import { useSkyfieldControls } from "../use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls";
import { useSkyfieldSettings } from "../use-display-sky/hooks/use-skyfield-settings/use-skyfield-settings";

import type { SkyfieldProjectionName } from "../../../../../skyfield/hooks/use-skyfield/skyfield.types";
import type { UseDisplaySkyResult } from "../use-display-sky/use-display-sky.types";
import type {
  UseSkyfieldDisplayParameters,
  UseSkyfieldDisplayResult,
} from "./use-skyfield-display.types";
import type { QueryMenuNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Builds the Skyfield section of Settings: a row for each part of the sky, its options beneath it.
 */
export function useSkyfieldDisplay(
  parameters: Readonly<UseSkyfieldDisplayParameters>,
): UseSkyfieldDisplayResult {
  const { isBackdrop, sky } = parameters;

  // 🪝 Hooks
  const { change, settings } = useSkyfieldSettings();
  const controls = useSkyfieldControls();

  // 🏗 Setup
  const shownConstellations = controls.listShownFigures(
    settings.constellations,
    CONSTELLATIONS,
  );
  const picked = [
    ...sky.picked,
    ...buildDisplayValues({
      boundaries: settings.boundaries,
      constellationCards: settings.constellationCards,
      ecliptic: settings.ecliptic,
      lines: settings.lines,
      shownConstellations,
      signPie: settings.signPie,
      starCards: settings.starCards,
      stars: settings.stars,
      visible: !settings.off,
    }),
  ];

  // A region is ticked when every constellation in it is.
  for (const { region } of CONSTELLATION_REGIONS) {
    const slug = `${REGION_PREFIX}${region}`;

    if (listRowFigures(slug).every((name) => shownConstellations.has(name))) {
      picked.push(slug);
    }
  }

  // 💪 Handlers
  const onPick = (slugs: readonly string[]): void => {
    for (const slug of slugs.slice(0, 1)) {
      const figures = listRowFigures(slug);

      if (figures.length === 0) {
        sky.onPick(slug);
      } else {
        change(
          controls.toConstellationsChange(
            compactConstellationSelection(
              turnFigures(shownConstellations, figures, picked.includes(slug)),
            ),
          ),
        );
      }
    }
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    items: [
      {
        children: [
          ...buildSkyRows(sky, { isBackdrop, settings }),
          ...buildConstellationRows(sky),
        ],
        icon: createElement(Galaxy, { "aria-hidden": "true" }),
        label: "Skyfield",
        note: SKY_DESCRIPTIONS["branch:sky"],
        trailing: isBackdrop && settings.off ? "Off" : "On",
        value: "branch:sky",
      },
    ],
    onPick,
    picked,
  };
}

// 🔏 Private Functions

/** The rows only the sky behind a layout has: whether it is drawn, and its projection, which the Layout menu picks elsewhere. */
function buildBackdropRows(
  sky: Readonly<UseDisplaySkyResult>,
): QueryMenuNode[] {
  return [
    {
      checkable: true,
      children: sky.backdrop,
      icon: createElement(Layers, { "aria-hidden": "true" }),
      label: "Backdrop",
      note: SKY_DESCRIPTIONS["sky:visible"],
      value: "sky:visible",
    },
    {
      // First, as whatever follows the last heading would read as beneath it.
      children: [...sky.parallel, ...sky.projection],
      icon: createElement(Globe, { "aria-hidden": "true" }),
      label: "Projection",
      note: "How the sky is flattened onto the screen.",
      value: "branch:projection",
    },
  ];
}

/** The Info cards rows. */
function buildCardsBranch(): QueryMenuNode {
  return {
    children: [
      {
        label: "Constellation info cards",
        note: "Show name, designation, star/edge counts, and stars when hovering a constellation.",
        value: "sky:constellationCards",
      },
      {
        label: "Star info cards",
        note: "Show Hipparcos number, magnitude, and coordinates when hovering individual stars.",
        value: "sky:starCards",
      },
    ],
    icon: createElement(Info, { "aria-hidden": "true" }),
    label: "Info cards",
    note: "Toggle hover info cards for constellations and stars.",
    value: "branch:display-cards",
  };
}

/** The rows headed Constellations: the 88 by region, then how their lines and borders are drawn. */
function buildConstellationRows(
  sky: Readonly<UseDisplaySkyResult>,
): QueryMenuNode[] {
  const shared = {
    checkable: true,
    header: "Constellations",
    icon: createElement(Waypoints, { "aria-hidden": "true" }),
  };

  return [
    ...CONSTELLATION_REGIONS.map(({ label, note, region }) => ({
      ...shared,
      children: CONSTELLATIONS.filter((entry) => entry.region === region).map(
        ({ name }) => ({ label: name, value: `${FIGURE_PREFIX}${name}` }),
      ),
      label,
      note,
      value: `${REGION_PREFIX}${region}`,
    })),
    {
      ...shared,
      children: sky.lines,
      icon: createElement(Spline, { "aria-hidden": "true" }),
      label: "Lines",
      note: SKY_DESCRIPTIONS["sky:lines"],
      value: "sky:lines",
    },
    {
      ...shared,
      children: sky.boundaries,
      icon: createElement(SquareDashed, { "aria-hidden": "true" }),
      label: "Boundaries",
      note: SKY_DESCRIPTIONS["sky:boundaries"],
      value: "sky:boundaries",
    },
  ];
}

/** Collects active menu values for stars, constellations, ecliptic, pie divisions, and info cards. */
function buildDisplayValues(
  context: Readonly<{
    boundaries: boolean;
    constellationCards: boolean;
    ecliptic: boolean;
    lines: boolean;
    shownConstellations: ReadonlySet<string>;
    signPie: boolean;
    starCards: boolean;
    stars: boolean;
    visible: boolean;
  }>,
): string[] {
  const values: string[] = [];

  for (const name of context.shownConstellations) {
    values.push(`${FIGURE_PREFIX}${name}`);
  }

  const toggles: readonly (readonly [boolean, string])[] = [
    [context.stars, "sky:stars"],
    [context.ecliptic, "sky:ecliptic"],
    [context.lines, "sky:lines"],
    [context.boundaries, "sky:boundaries"],
    [context.constellationCards, "sky:constellationCards"],
    [context.starCards, "sky:starCards"],
    [context.signPie, "signs:pie"],
    [context.visible, "sky:visible"],
  ];

  for (const [enabled, value] of toggles) {
    if (enabled) {
      values.push(value);
    }
  }

  return values;
}

/** The rows above the constellations: each opens its own options, so that none sits past the third column. */
function buildSkyRows(
  sky: Readonly<UseDisplaySkyResult>,
  {
    isBackdrop,
    settings: { projection },
  }: Readonly<{
    isBackdrop: boolean;
    settings: Readonly<{ projection: SkyfieldProjectionName }>;
  }>,
): QueryMenuNode[] {
  // Only a map centered on its pole has one to choose behind a layout.
  const hasPole = !isBackdrop || SKYFIELD_WHEELS.includes(projection);

  return [
    ...(isBackdrop
      ? buildBackdropRows(sky)
      : sky.parallel.map((row) => ({
          ...row,
          icon: createElement(Globe, { "aria-hidden": "true" }),
        }))),
    ...(hasPole ? sky.poles : []),
    {
      checkable: true,
      children: sky.stars,
      icon: createElement(Sparkles, { "aria-hidden": "true" }),
      label: "Stars",
      note: "Toggle catalog stars and adjust magnitude and dot size.",
      value: "sky:stars",
    },
    {
      checkable: true,
      children: [
        ...sky.ecliptic,
        {
          icon: createElement(PieChart, { "aria-hidden": "true" }),
          label: "Pie divisions across sky",
          note: "Extend zodiac sign divisions all the way across the skyfield like a pie.",
          value: "signs:pie",
        },
      ],
      icon: createElement(Orbit, { "aria-hidden": "true" }),
      label: "Ecliptic",
      note: "Toggle the ecliptic path, pie divisions, and line style.",
      value: "sky:ecliptic",
    },
    // Only there does the sky take the pointer.
    ...(isBackdrop ? [] : [buildCardsBranch()]),
    {
      children: sky.background,
      icon: createElement(Palette, { "aria-hidden": "true" }),
      label: "Sky colors",
      note: "Top and bottom gradient colors of the sky background.",
      value: "branch:background",
    },
    ...(isBackdrop ? [sky.reset] : []),
  ];
}

/** Converts a selected constellation name list into the compact URL keyword or slug list. */
function compactConstellationSelection(names: readonly string[]): string[] {
  if (names.length === 0) {
    return [];
  }

  if (names.length === CONSTELLATIONS.length) {
    return ["all"];
  }

  const zodiacNames = CONSTELLATIONS.filter((entry) => entry.zodiac).map(
    (entry) => entry.name,
  );

  if (
    names.length === zodiacNames.length &&
    zodiacNames.every((name) => names.includes(name))
  ) {
    return ["zodiac"];
  }

  return names.map((name) => normalizeSlug(name));
}

/** The constellations a row stands for: its region's, its own, or none. */
function listRowFigures(slug: string): string[] {
  if (slug.startsWith(FIGURE_PREFIX)) {
    return [slug.slice(FIGURE_PREFIX.length)];
  }

  return CONSTELLATIONS.filter(
    ({ region }) => slug === `${REGION_PREFIX}${region}`,
  ).map(({ name }) => name);
}

/** The constellations drawn once some are taken away, or added. */
function turnFigures(
  shown: ReadonlySet<string>,
  figures: readonly string[],
  isTicked: boolean,
): string[] {
  const others = [...shown].filter((name) => !figures.includes(name));

  return isTicked ? others : [...others, ...figures];
}
