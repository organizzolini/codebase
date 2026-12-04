import { Galaxy, GitCompareArrows, Palette, Sparkles } from "lucide-react";
import { createElement, useMemo } from "react";

import {
  DISPLAY_DESCRIPTIONS,
  SYMBOL_CHOICES,
  SYMBOLS_BRANCH,
} from "../../../components/calendar-controls/calendar-display-menu/calendar-display-menu.constants";
import { isMetricView } from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.utilities";
import { useSkyItems } from "../use-sky-items/use-sky-items";

import type { CalendarViewName } from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type { ConstellationListing } from "../../calendar/use-night-sky/night-sky.types";
import type { UseDisplayItemsResult } from "./use-display-items.types";
import type { CascaderNode } from "@codebase/presentation";
import type { LucideIcon } from "lucide-react";

// 🧩 Hook

/**
 * The Display menu's nested choices: each part of how the calendar looks, with its own icon and description.
 */
export function useDisplayItems(): UseDisplayItemsResult {
  // 🪝 Hooks
  const { createSkyItems } = useSkyItems();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const toIcon = (icon: LucideIcon): CascaderNode["icon"] =>
      createElement(icon, { "aria-hidden": "true" });
    const describeItems = (nodes: readonly CascaderNode[]): CascaderNode[] => {
      const described: CascaderNode[] = [];

      for (const node of nodes) {
        const description =
          node.description ?? DISPLAY_DESCRIPTIONS[node.value];

        described.push({
          ...node,
          ...(description === undefined ? {} : { description }),
          ...(node.children === undefined
            ? {}
            : { children: describeItems(node.children) }),
        });
      }

      return described;
    };
    const createDisplayItems = (
      choices: Readonly<{
        listing: readonly ConstellationListing[];
        view?: CalendarViewName;
      }>,
    ): CascaderNode[] =>
      describeItems([
        {
          children: (["glyphs", "emojis"] as const).map((symbols) => ({
            icon: toIcon(SYMBOL_CHOICES[symbols].icon),
            label: SYMBOL_CHOICES[symbols].label,
            radio: true,
            value: `symbols:${symbols}`,
          })),
          icon: toIcon(Sparkles),
          label: "Symbols",
          value: SYMBOLS_BRANCH,
        },
        {
          icon: toIcon(Palette),
          label: "Colors",
          value: "colors",
        },
        ...(isMetricView(choices.view)
          ? [
              {
                icon: toIcon(GitCompareArrows),
                label: "Compare to previous period",
                value: "compare",
              },
            ]
          : []),
        {
          children: createSkyItems(choices.listing),
          icon: toIcon(Galaxy),
          label: "Skyfield",
          value: "branch:sky",
        },
      ]);

    return { createDisplayItems };
  }, [createSkyItems]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
