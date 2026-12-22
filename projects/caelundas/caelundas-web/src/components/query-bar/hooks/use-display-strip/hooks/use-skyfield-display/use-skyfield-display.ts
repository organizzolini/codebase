import {
  Info,
  Orbit,
  Palette,
  PieChart,
  Shapes,
  SlidersHorizontal,
  Sparkles,
  Waypoints,
} from "lucide-react";
import { createElement } from "react";

import {
  findToggledLeaf,
  normalizeSlug,
} from "../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-geometry.utilities";
import { CONSTELLATIONS } from "../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield.constants";
import { DEFAULT_CALENDAR_SYMBOLS } from "../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.constants";
import { useDisplayQuery } from "../../../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-display-query/use-display-query";
import {
  CONSTELLATION_OPTION_VALUES,
  DISPLAY_DESCRIPTIONS,
  DISPLAY_MENU_TITLE,
  DISPLAY_PLACEHOLDER,
  SYMBOL_CHOICES,
} from "../../use-display-strip.constants";
import { useSkyfieldControls } from "../use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls";
import { useSkyfieldSettings } from "../use-display-sky/hooks/use-skyfield-settings/use-skyfield-settings";

import type { ConstellationRegion } from "../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield.types";
import type { CalendarSymbols } from "../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type { QueryMenuInput } from "../../../../../query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.types";
import type { QueryMenuModel } from "../../../../components/query-strip/query-strip.types";
import type { SkySearchChange } from "../use-display-sky/hooks/use-skyfield-controls/skyfield-controls.types";
import type {
  UseSkyfieldDisplayParameters,
  UseSkyfieldDisplayResult,
} from "./use-skyfield-display.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Builds the consolidated Skyfield Display strip folding Symbols, Stars, Constellations, Ecliptic, Info cards, and colors.
 */
export function useSkyfieldDisplay(
  parameters: Readonly<UseSkyfieldDisplayParameters>,
): UseSkyfieldDisplayResult {
  const { enabled = true, sky } = parameters;

  // 🪝 Hooks
  const { onChange: onDisplayChange, value: displayValue } = useDisplayQuery();
  const { change, settings } = useSkyfieldSettings();
  const controls = useSkyfieldControls();

  // 🏗 Setup
  const symbols: CalendarSymbols =
    displayValue["layout.symbols"] ?? DEFAULT_CALENDAR_SYMBOLS;
  const label = SYMBOL_CHOICES[symbols].label;
  const shownConstellations = enabled
    ? controls.listShownFigures(settings.constellations, CONSTELLATIONS)
    : new Set<string>();
  const value = enabled
    ? buildDisplayValues({
        boundaries: settings.boundaries,
        constellationCards: settings.constellationCards,
        ecliptic: settings.ecliptic,
        lines: settings.lines,
        shownConstellations,
        signPie: settings.signPie,
        starCards: settings.starCards,
        stars: settings.stars,
      })
    : [];
  const items = enabled ? buildDisplayItems(sky.item.children ?? []) : [];
  const inputs: Record<string, QueryMenuInput> = {
    ...sky.inputs,
    symbols: {
      kind: "buttons",
      label: "Symbols",
      onValueChange: (next) => {
        onDisplayChange({
          "layout.symbols": next === "emojis" ? "emojis" : undefined,
        });
      },
      options: (["glyphs", "emojis"] as const).map((name) => ({
        label: SYMBOL_CHOICES[name].label,
        value: name,
      })),
      value: symbols,
    },
  };

  // 💪 Handlers
  const menu: QueryMenuModel = {
    branchBoxes: true,
    cascade: false,
    inputs,
    items,
    multiple: true,
    onValueChange: (next) => {
      handleDisplayChange({
        change,
        controls,
        next,
        onSkyPick: sky.onPick,
        settings,
        shownConstellations,
        value,
      });
    },
    placeholder: DISPLAY_PLACEHOLDER,
    selectable: (node) =>
      node.value === "sky:stars" ||
      node.value === "sky:ecliptic" ||
      ((node.children ?? []).length === 0 && inputs[node.value] === undefined),
    value,
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    display: {
      facets: [
        {
          icon: createElement(SYMBOL_CHOICES[symbols].icon, {
            "aria-hidden": "true",
          }),
          key: "display",
          label,
          menu,
        },
      ],
      hint: undefined,
      icon: SlidersHorizontal,
      menu,
      names: [label],
      title: DISPLAY_MENU_TITLE,
    },
  };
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
  lineControls: readonly CascaderNode[],
): CascaderNode {
  const buckets: Record<ConstellationRegion, CascaderNode[]> = {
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
    children: [
      {
        children: buckets.zodiac,
        description: "The twelve zodiac constellations along the ecliptic.",
        label: "Zodiac",
        value: "branch:constellations-zodiac",
      },
      {
        children: [
          {
            children: buckets.northern,
            description: "Constellations north of +20° declination.",
            label: "Northern sky",
            value: "branch:constellations-northern",
          },
          {
            children: buckets.equatorial,
            description: "Constellations along the celestial equator.",
            label: "Equatorial sky",
            value: "branch:constellations-equatorial",
          },
          {
            children: buckets.southern,
            description: "Mid-southern constellations (-20° to -45°).",
            label: "Southern sky",
            value: "branch:constellations-southern",
          },
          {
            children: buckets["south-polar"],
            description: "Deep southern constellations below -45°.",
            label: "South polar",
            value: "branch:constellations-south-polar",
          },
        ],
        description: "Non-zodiac constellations grouped by sky region.",
        label: "Other",
        value: "branch:constellations-other",
      },
      ...lineControls,
    ],
    description:
      "Check or uncheck constellations and adjust constellation line and boundary style.",
    icon: createElement(Waypoints, { "aria-hidden": "true" }),
    label: "Constellations",
    value: "branch:lines-constellations",
  };
}

/** Composes all Skyfield Display top-level folders (Stars, Constellations, Ecliptic, Info cards, styling). */
function buildDisplayItems(
  skyChildren: readonly CascaderNode[],
): CascaderNode[] {
  const byValue = new Map<string, CascaderNode>();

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
      description: DISPLAY_DESCRIPTIONS["symbols"] ?? "",
      icon: createElement(Shapes, { "aria-hidden": "true" }),
      label: "Symbols",
      value: "symbols",
    },
    {
      children: starSliders,
      data: { folder: true },
      description: "Toggle catalog stars and adjust magnitude and dot size.",
      icon: createElement(Sparkles, { "aria-hidden": "true" }),
      label: "Stars",
      value: "sky:stars",
    },
    buildConstellationsBranch(
      readBranchChildren(byValue, "branch:constellations").filter((item) =>
        CONSTELLATION_OPTION_VALUES.has(item.value),
      ),
    ),
    {
      children: [
        ...eclipticStyle,
        {
          description:
            "Extend zodiac sign divisions all the way across the skyfield like a pie.",
          icon: createElement(PieChart, { "aria-hidden": "true" }),
          label: "Pie divisions across sky",
          value: "signs:pie",
        },
      ],
      data: { folder: true },
      description: "Toggle the ecliptic path, pie divisions, and line style.",
      icon: createElement(Orbit, { "aria-hidden": "true" }),
      label: "Ecliptic",
      value: "sky:ecliptic",
    },
    {
      children: [
        {
          description:
            "Show name, designation, star/edge counts, and stars when hovering a constellation.",
          label: "Constellation info cards",
          value: "sky:constellationCards",
        },
        {
          description:
            "Show Hipparcos number, magnitude, and coordinates when hovering individual stars.",
          label: "Star info cards",
          value: "sky:starCards",
        },
      ],
      data: { folder: true },
      description: "Toggle hover info cards for constellations and stars.",
      icon: createElement(Info, { "aria-hidden": "true" }),
      label: "Info cards",
      value: "branch:display-cards",
    },
    {
      children: readBranchChildren(byValue, "branch:background"),
      data: { folder: true },
      description: "Top and bottom gradient colors of the sky background.",
      icon: createElement(Palette, { "aria-hidden": "true" }),
      label: "Sky colors",
      value: "branch:background",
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
  }>,
): string[] {
  const values: string[] = [];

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

/** Applies either a multi-constellation branch checkbox toggle or a single leaf pick. */
function handleDisplayChange(
  context: Readonly<{
    change: (next: SkySearchChange) => void;
    controls: ReturnType<typeof useSkyfieldControls>;
    next: readonly string[];
    onSkyPick: (leaf: string) => boolean;
    settings: ReturnType<typeof useSkyfieldSettings>["settings"];
    shownConstellations: ReadonlySet<string>;
    value: readonly string[];
  }>,
): void {
  const nextConstellations = context.next
    .filter((entry) => entry.startsWith("constellation:"))
    .map((entry) => entry.slice("constellation:".length));

  if (!sameSet(context.shownConstellations, nextConstellations)) {
    context.change(
      context.controls.toConstellationsChange(
        compactConstellationSelection(nextConstellations),
      ),
    );

    return;
  }

  const picked = findToggledLeaf(context.value, context.next);

  if (picked !== undefined) {
    applyDisplayPick(picked, context);
  }
}

/** Returns child nodes for a named sky settings branch, or an empty list. */
function readBranchChildren(
  byValue: ReadonlyMap<string, CascaderNode>,
  key: string,
): CascaderNode[] {
  return [...(byValue.get(key)?.children ?? [])];
}

/** Whether a set and array contain the exact same strings. */
function sameSet(
  previous: ReadonlySet<string>,
  next: readonly string[],
): boolean {
  return (
    previous.size === next.length && next.every((entry) => previous.has(entry))
  );
}
