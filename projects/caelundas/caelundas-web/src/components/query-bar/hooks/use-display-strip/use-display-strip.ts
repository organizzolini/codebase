import {
  GitCompareArrows,
  Palette,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { createElement } from "react";

import { DEFAULT_CALENDAR_SYMBOLS } from "../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.constants";
import { isComparable } from "../../components/group-strip/hooks/use-group-query/event-group-layouts.utilities";
import { useGroupQuery } from "../../components/group-strip/hooks/use-group-query/use-group-query";
import { useDisplayQuery } from "../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-display-query/use-display-query";
import { useLayoutQuery } from "../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query";
import { isMetricLayout } from "../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";

import { useDisplaySky } from "./hooks/use-display-sky/use-display-sky";
import {
  COMPARE_UNAVAILABLE,
  DISPLAY_DESCRIPTIONS,
  DISPLAY_MENU_TITLE,
  DISPLAY_PLACEHOLDER,
  SYMBOL_CHOICES,
} from "./use-display-strip.constants";

import type { CalendarSymbols } from "../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type { QueryMenuInput } from "../../../query-menu-tree/hooks/use-query-menu-tree/use-query-menu-tree.types";
import type { QueryMenuModel } from "../../components/query-strip/query-strip.types";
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
  const sky = useDisplaySky();

  // 🏗 Setup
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

  // 💪 Handlers
  const toggle = (leaf: string): void => {
    if (leaf === "colors") {
      onChange({ "layout.colors": isColors ? false : undefined });
    } else if (leaf === "compare") {
      onLayoutChange({ "layout.compare": isCompare ? undefined : true }, true);
    } else {
      sky.onPick(leaf);
    }
  };
  const value = [
    ...(isColors ? ["colors"] : []),
    ...(hasCompare && canCompare && isCompare ? ["compare"] : []),
    ...sky.value,
  ];
  const menu: QueryMenuModel = {
    cascade: false,
    inputs,
    items: [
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
      sky.item,
    ],
    multiple: true,
    onValueChange: (next) => {
      const leaf = findToggled(value, next);

      if (leaf !== undefined) {
        toggle(leaf);
      }
    },
    placeholder: DISPLAY_PLACEHOLDER,
    value,
  };

  // ♻️ Lifecycle

  // 🎁 Result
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

// 🔏 Private Functions

/**
 * The one row a press added to or took from what was ticked, an added one first, as a radio swaps.
 */
function findToggled(
  previous: readonly string[],
  next: readonly string[],
): string | undefined {
  return (
    next.find((leaf) => !previous.includes(leaf)) ??
    previous.find((leaf) => !next.includes(leaf))
  );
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
