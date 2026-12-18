import {
  GitCompareArrows,
  Info,
  Orbit,
  Palette,
  PieChart,
  SlidersHorizontal,
  Sparkles,
  Waypoints,
} from "lucide-react";
import { createElement } from "react";

import { DEFAULT_CALENDAR_SYMBOLS } from "../../../layouts/components/event-glyphs/calendar-symbols.constants";
import { findToggledLeaf } from "../../../skyfield-backdrop/hooks/use-skyfield/skyfield-details.utilities";
import { isComparable } from "../../components/group-strip/hooks/use-group-query/event-group-layouts.utilities";
import { useGroupQuery } from "../../components/group-strip/hooks/use-group-query/use-group-query";
import { useDisplayQuery } from "../../components/layout-strip/hooks/use-layout-parameters/hooks/use-display-query/use-display-query";
import { useLayoutQuery } from "../../components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query";
import { isMetricLayout } from "../../components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";

import { useDisplaySky } from "./hooks/use-display-sky/use-display-sky";
import {
  COMPARE_UNAVAILABLE,
  DISPLAY_DESCRIPTIONS,
  DISPLAY_MENU_TITLE,
  DISPLAY_PLACEHOLDER,
  SYMBOL_CHOICES,
} from "./use-display-strip.constants";

import type { CalendarSymbols } from "../../../layouts/components/event-glyphs/calendar-symbols.types";
import type { QueryMenuInput } from "../../../query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.types";
import type { QueryMenuModel } from "../../components/query-strip/query-strip.types";
import type { UseDisplaySkyResult } from "./hooks/use-display-sky/use-display-sky.types";
import type {
  UseDisplayStripProperties,
  UseDisplayStripResult,
} from "./use-display-strip.types";
import type { CascaderNode } from "@codebase/presentation";
import type { LucideIcon } from "lucide-react";

// 🧩 Hook

/**
 * Gives the Display strip's model, written to the link.
 */
export function useDisplayStrip(
  properties: Readonly<UseDisplayStripProperties>,
): UseDisplayStripResult {
  const { layout } = properties;

  // 🪝 Hooks
  const { onChange, value: linked } = useDisplayQuery();
  const { onChange: onLayoutChange, value: layoutValue } = useLayoutQuery();
  const { value: levels } = useGroupQuery([], { layout });
  const sky = useDisplaySky(layout === "skyfield");

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  const result =
    layout === "skyfield"
      ? buildSkyfieldDisplay(sky)
      : buildCalendarDisplay({
          layout,
          layoutValue,
          levels,
          linked,
          onChange,
          onLayoutChange,
          sky,
        });

  return { ...result };
}

// 🔏 Private Functions

/** Builds the Display strip model for calendar and metric layouts. */
function buildCalendarDisplay(
  context: Readonly<{
    layout: UseDisplayStripProperties["layout"];
    layoutValue: ReturnType<typeof useLayoutQuery>["value"];
    levels: ReturnType<typeof useGroupQuery>["value"];
    linked: ReturnType<typeof useDisplayQuery>["value"];
    onChange: ReturnType<typeof useDisplayQuery>["onChange"];
    onLayoutChange: ReturnType<typeof useLayoutQuery>["onChange"];
    sky: Readonly<UseDisplaySkyResult>;
  }>,
): UseDisplayStripResult {
  const { layout, layoutValue, levels, linked, onChange, onLayoutChange, sky } =
    context;
  const symbols: CalendarSymbols =
    linked["layout.symbols"] ?? DEFAULT_CALENDAR_SYMBOLS;
  const isColors = linked["layout.colors"] !== false;
  const isCompare = layoutValue["layout.compare"] === true;
  const hasCompare = isMetricLayout(layout);
  const canCompare = isComparable(levels);
  const label = SYMBOL_CHOICES[symbols].label;
  const inputs: Record<string, QueryMenuInput> = {
    ...sky.inputs,
    symbols: {
      kind: "buttons",
      label: "Symbols",
      onValueChange: (next) => {
        onChange({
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
  const value = [
    ...(isColors ? ["colors"] : []),
    ...(hasCompare && canCompare && isCompare ? ["compare"] : []),
    ...sky.value,
  ];
  const menu: QueryMenuModel = {
    cascade: false,
    inputs,
    items: buildCalendarDisplayItems({
      canCompare,
      hasCompare,
      skyItem: sky.item,
    }),
    multiple: true,
    onValueChange: (next) => {
      const leaf = findToggledLeaf(value, next);

      if (leaf === "colors") {
        onChange({ "layout.colors": isColors ? false : undefined });
      } else if (leaf === "compare") {
        onLayoutChange(
          { "layout.compare": isCompare ? undefined : true },
          true,
        );
      } else if (leaf !== undefined) {
        sky.onPick(leaf);
      }
    },
    placeholder: DISPLAY_PLACEHOLDER,
    value,
  };

  return {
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
  };
}

/** Top-level rows of the Display menu for calendar and metric layouts. */
function buildCalendarDisplayItems(
  context: Readonly<{
    canCompare: boolean;
    hasCompare: boolean;
    skyItem: CascaderNode;
  }>,
): CascaderNode[] {
  const { canCompare, hasCompare, skyItem } = context;

  return [
    toNode("Symbols", "symbols", Sparkles),
    toNode("Colors", "colors", Palette),
    ...(hasCompare
      ? [
          {
            ...toNode(
              "Compare to previous period",
              "compare",
              GitCompareArrows,
            ),
            ...(canCompare ? {} : COMPARE_UNAVAILABLE),
          },
        ]
      : []),
    skyItem,
  ];
}

/** Builds the presentation-only Display strip model for the Skyfield layout. */
function buildSkyfieldDisplay(
  sky: Readonly<UseDisplaySkyResult>,
): UseDisplayStripResult {
  const styleItems: CascaderNode[] = [];

  for (const node of sky.item.children ?? []) {
    const mapped = toSkyfieldStyleNode(node);

    if (mapped !== undefined) {
      styleItems.push(mapped);
    }
  }

  const menu: QueryMenuModel = {
    cascade: false,
    inputs: sky.inputs,
    items: [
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
        description: "Toggle hover info cards for constellations and stars.",
        icon: createElement(Info, { "aria-hidden": "true" }),
        label: "Info cards",
        value: "branch:display-cards",
      },
      {
        description:
          "Extend zodiac sign boundaries across the entire skyfield like pie slices.",
        icon: createElement(PieChart, { "aria-hidden": "true" }),
        label: "Zodiac pie divisions",
        value: "sky:signPie",
      },
      ...styleItems,
    ],
    multiple: true,
    onValueChange: (next) => {
      const leaf = findToggledLeaf(sky.value, next);

      if (leaf !== undefined) {
        sky.onPick(leaf);
      }
    },
    placeholder: DISPLAY_PLACEHOLDER,
    value: sky.value,
  };

  return {
    facets: [
      {
        icon: createElement(SlidersHorizontal, { "aria-hidden": "true" }),
        key: "display",
        label: "Sky",
        menu,
      },
    ],
    hint: undefined,
    icon: SlidersHorizontal,
    menu,
    names: ["Sky"],
    title: DISPLAY_MENU_TITLE,
  };
}

/**
 * A top row of the menu, described from its value.
 */
function toNode(label: string, value: string, icon: LucideIcon): CascaderNode {
  const description = DISPLAY_DESCRIPTIONS[value];

  return {
    ...(description === undefined ? {} : { description }),
    icon: createElement(icon, { "aria-hidden": "true" }),
    label,
    value,
  };
}

/** Maps a sky branch into its presentation-only Skyfield Display node, or undefined if excluded. */
function toSkyfieldStyleNode(node: CascaderNode): CascaderNode | undefined {
  const builders: Record<string, () => CascaderNode | undefined> = {
    "branch:background": () => ({
      ...node,
      icon: createElement(Palette, { "aria-hidden": "true" }),
      label: "Sky colors",
    }),
    "branch:ecliptic": () => {
      const children = (node.children ?? []).filter(
        (item) => item.value !== "sky:ecliptic",
      );

      return children.length > 0
        ? {
            children,
            description:
              "Color, opacity, and width of the ecliptic and boundaries.",
            icon: createElement(Orbit, { "aria-hidden": "true" }),
            label: "Ecliptic",
            value: "branch:display-ecliptic",
          }
        : undefined;
    },
    "branch:lines": () => ({
      ...node,
      icon: createElement(Waypoints, { "aria-hidden": "true" }),
      label: "Constellation lines",
    }),
    "branch:stars": () => {
      const children = (node.children ?? []).filter(
        (item) => item.value !== "skyfield.pixelsPerSecond",
      );

      return children.length > 0
        ? {
            children,
            description: "Faintest star magnitude and dot size.",
            icon: createElement(Sparkles, { "aria-hidden": "true" }),
            label: "Stars",
            value: "branch:display-stars",
          }
        : undefined;
    },
  };

  return builders[node.value]?.();
}
