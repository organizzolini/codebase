import {
  Globe,
  Info,
  Orbit,
  Palette,
  PieChart,
  Sparkles,
  Waypoints,
} from "lucide-react";
import { createElement } from "react";

import { normalizeSlug } from "../../../../../skyfield/hooks/use-skyfield-overrides/skyfield-geometry.utilities";
import { CONSTELLATIONS } from "../../../../../skyfield/hooks/use-skyfield/skyfield.constants";
import { CONSTELLATION_OPTION_VALUES } from "../../use-sky-rows.constants";
import { useSkyfieldControls } from "../use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls";
import { useSkyfieldSettings } from "../use-display-sky/hooks/use-skyfield-settings/use-skyfield-settings";

import type {
  ConstellationRegion,
  SkyfieldPole,
} from "../../../../../skyfield/hooks/use-skyfield/skyfield.types";
import type { SkySearchChange } from "../use-display-sky/hooks/use-skyfield-controls/skyfield-controls.types";
import type {
  UseSkyfieldDisplayParameters,
  UseSkyfieldDisplayResult,
} from "./use-skyfield-display.types";
import type { QueryMenuNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Builds the skyfield's Display rows: Stars, Constellations, Ecliptic, Info cards, sky colors and the projection's own settings.
 */
export function useSkyfieldDisplay(
  parameters: Readonly<UseSkyfieldDisplayParameters>,
): UseSkyfieldDisplayResult {
  const { enabled = true, sky } = parameters;

  // 🪝 Hooks
  const { change, settings } = useSkyfieldSettings();
  const controls = useSkyfieldControls();

  // 🏗 Setup
  const shownConstellations = enabled
    ? controls.listShownFigures(settings.constellations, CONSTELLATIONS)
    : new Set<string>();
  const items = enabled ? buildDisplayItems(sky.item.children ?? []) : [];
  const branches = listBranchLeaves(items);
  const picked = enabled
    ? buildDisplayValues({
        boundaries: settings.boundaries,
        constellationCards: settings.constellationCards,
        ecliptic: settings.ecliptic,
        lines: settings.lines,
        pole: settings.pole,
        shownConstellations,
        signPie: settings.signPie,
        starCards: settings.starCards,
        stars: settings.stars,
      })
    : [];

  // A constellation branch is ticked when everything beneath it is.
  for (const [branch, leaves] of branches) {
    if (leaves.every((leaf) => picked.includes(leaf))) {
      picked.push(branch);
    }
  }

  // 💪 Handlers
  const onPick = (slugs: readonly string[]): void => {
    for (const slug of slugs.slice(0, 1)) {
      pickRows(branches.get(slug) ?? [slug], {
        change,
        controls,
        isTicked: picked.includes(slug),
        onSkyPick: sky.onPick,
        picked,
        settings,
        shownConstellations,
      });
    }
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { items, onPick, picked };
}

// 🔏 Private Functions

/** Applies one non-constellation toggle pick inside the Skyfield Display menu. */
function applyDisplayPick(
  picked: string,
  context: Readonly<{
    change: (next: SkySearchChange) => void;
    onSkyPick: (leaf: string) => boolean;
    settings: ReturnType<typeof useSkyfieldSettings>["settings"];
  }>,
): void {
  const { change, onSkyPick, settings } = context;
  const actions: Record<string, () => void> = {
    "signs:pie": () => {
      change({ "skyfield.signPie": settings.signPie ? undefined : true });
    },
    "sky:stars": () => {
      change({ "skyfield.stars": settings.stars ? false : undefined });
    },
  };
  const action = actions[picked];

  if (action === undefined) {
    onSkyPick(picked);
  } else {
    action();
  }
}

/** Builds the cascading checkbox tree for all 88 constellations plus line and boundary styling controls. */
function buildConstellationsBranch(
  lineControls: readonly QueryMenuNode[],
): QueryMenuNode {
  const buckets: Record<ConstellationRegion, QueryMenuNode[]> = {
    equatorial: [],
    northern: [],
    "south-polar": [],
    southern: [],
    zodiac: [],
  };

  for (const entry of CONSTELLATIONS) {
    buckets[entry.region].push({
      label: entry.name,
      value: `constellation:${entry.name}`,
    });
  }

  return {
    checkable: true,
    children: [
      {
        checkable: true,
        children: buckets.zodiac,
        label: "Zodiac",
        note: "The twelve zodiac constellations along the ecliptic.",
        value: "branch:constellations-zodiac",
      },
      {
        checkable: true,
        children: [
          {
            checkable: true,
            children: buckets.northern,
            label: "Northern sky",
            note: "Constellations north of +20° declination.",
            value: "branch:constellations-northern",
          },
          {
            checkable: true,
            children: buckets.equatorial,
            label: "Equatorial sky",
            note: "Constellations along the celestial equator.",
            value: "branch:constellations-equatorial",
          },
          {
            checkable: true,
            children: buckets.southern,
            label: "Southern sky",
            note: "Mid-southern constellations (-20° to -45°).",
            value: "branch:constellations-southern",
          },
          {
            checkable: true,
            children: buckets["south-polar"],
            label: "South polar",
            note: "Deep southern constellations below -45°.",
            value: "branch:constellations-south-polar",
          },
        ],
        label: "Other",
        note: "Non-zodiac constellations grouped by sky region.",
        value: "branch:constellations-other",
      },
      ...lineControls,
    ],
    icon: createElement(Waypoints, { "aria-hidden": "true" }),
    label: "Constellations",
    note: "Check or uncheck constellations and adjust constellation line and boundary style.",
    value: "branch:lines-constellations",
  };
}

/** Composes all Skyfield Display top-level folders (Stars, Constellations, Ecliptic, Info cards, styling). */
function buildDisplayItems(
  skyChildren: readonly QueryMenuNode[],
): QueryMenuNode[] {
  const byValue = new Map<string, QueryMenuNode>();

  for (const child of skyChildren) {
    byValue.set(child.value, child);
  }

  const starSliders = readBranchChildren(byValue, "branch:stars").filter(
    (item) => item.value !== "skyfield.pixelsPerSecond",
  );
  const eclipticStyle = readBranchChildren(byValue, "branch:ecliptic").filter(
    (item) => item.value !== "sky:ecliptic",
  );

  return [
    {
      checkable: true,
      children: starSliders,
      icon: createElement(Sparkles, { "aria-hidden": "true" }),
      label: "Stars",
      note: "Toggle catalog stars and adjust magnitude and dot size.",
      value: "sky:stars",
    },
    buildConstellationsBranch(
      readBranchChildren(byValue, "branch:constellations").filter((item) =>
        CONSTELLATION_OPTION_VALUES.has(item.value),
      ),
    ),
    {
      checkable: true,
      children: [
        ...eclipticStyle,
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
    {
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
    },
    {
      children: readBranchChildren(byValue, "branch:background"),
      icon: createElement(Palette, { "aria-hidden": "true" }),
      label: "Sky colors",
      note: "Top and bottom gradient colors of the sky background.",
      value: "branch:background",
    },
    // The Layout menu picks the projection, so only its settings are here.
    ...readBranchChildren(byValue, "branch:projection")
      .filter((item) => item.radio !== true)
      .map((item) => ({
        ...item,
        icon: createElement(Globe, { "aria-hidden": "true" }),
      })),
  ];
}

/** Collects active menu values for stars, constellations, ecliptic, pie divisions, and info cards. */
function buildDisplayValues(
  context: Readonly<{
    boundaries: boolean;
    constellationCards: boolean;
    ecliptic: boolean;
    lines: boolean;
    pole: SkyfieldPole;
    shownConstellations: ReadonlySet<string>;
    signPie: boolean;
    starCards: boolean;
    stars: boolean;
  }>,
): string[] {
  const values = [`pole:${context.pole}`];

  for (const name of context.shownConstellations) {
    values.push(`constellation:${name}`);
  }

  const toggles: readonly (readonly [boolean, string])[] = [
    [context.stars, "sky:stars"],
    [context.ecliptic, "sky:ecliptic"],
    [context.lines, "sky:lines"],
    [context.boundaries, "sky:boundaries"],
    [context.constellationCards, "sky:constellationCards"],
    [context.starCards, "sky:starCards"],
    [context.signPie, "signs:pie"],
  ];

  for (const [enabled, value] of toggles) {
    if (enabled) {
      values.push(value);
    }
  }

  return values;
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

/** The values of the leaves beneath each constellation branch. */
function listBranchLeaves(
  items: readonly QueryMenuNode[],
): Map<string, string[]> {
  const branches = new Map<string, string[]>();
  const pending = [...items];

  // The loop also reaches what it appends.
  for (const node of pending) {
    pending.push(...(node.children ?? []));

    if (node.checkable === true && node.value.startsWith("branch:")) {
      branches.set(node.value, listLeafValues(node));
    }
  }

  return branches;
}

/** The values of the leaves beneath a branch, sliders and color pickers apart. */
function listLeafValues(branch: QueryMenuNode): string[] {
  const values: string[] = [];
  const beneath = [...(branch.children ?? [])];

  for (const node of beneath) {
    if (node.children !== undefined) beneath.push(...node.children);
    else if (node.input === undefined) values.push(node.value);
  }

  return values;
}

/** Turns the rows beneath a press: its figures together, else its one other row. */
function pickRows(
  leaves: readonly string[],
  context: Readonly<{
    change: (next: SkySearchChange) => void;
    controls: ReturnType<typeof useSkyfieldControls>;
    isTicked: boolean;
    onSkyPick: (leaf: string) => boolean;
    picked: readonly string[];
    settings: ReturnType<typeof useSkyfieldSettings>["settings"];
    shownConstellations: ReadonlySet<string>;
  }>,
): void {
  // A ticked branch clears its rows; any other ticks the ones missing.
  const turned = leaves.filter(
    (leaf) => context.picked.includes(leaf) === context.isTicked,
  );
  const figures = new Set(context.shownConstellations);
  let hasFigures = false;

  for (const leaf of turned) {
    if (!leaf.startsWith("constellation:")) continue;

    const name = leaf.slice("constellation:".length);

    hasFigures = true;

    if (!figures.delete(name)) figures.add(name);
  }

  if (hasFigures) {
    context.change(
      context.controls.toConstellationsChange(
        compactConstellationSelection([...figures]),
      ),
    );

    return;
  }

  for (const leaf of turned.slice(0, 1)) {
    applyDisplayPick(leaf, context);
  }
}

/** Returns child nodes for a named sky settings branch, or an empty list. */
function readBranchChildren(
  byValue: ReadonlyMap<string, QueryMenuNode>,
  key: string,
): QueryMenuNode[] {
  return [...(byValue.get(key)?.children ?? [])];
}
