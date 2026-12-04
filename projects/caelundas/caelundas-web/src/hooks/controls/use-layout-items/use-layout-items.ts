import { createElement, useMemo } from "react";

import {
  SCALE_DESCRIPTIONS,
  SCALE_ICONS,
  VIEW_DESCRIPTIONS,
  VIEW_ICONS,
} from "../../../components/calendar-controls/calendar-layout-menu/calendar-layout-menu.constants";
import {
  CALENDAR_VIEW_LABELS,
  CALENDAR_VIEWS,
  TIMELINE_SCALE_LABELS,
  TIMELINE_SCALES,
} from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.constants";

import type { CalendarViewName } from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type { UseLayoutItemsResult } from "./use-layout-items.types";
import type { CascaderNode } from "@codebase/presentation";
import type { LucideIcon } from "lucide-react";

// 🧩 Hook

/**
 * The Layout menu's list: the layouts as radio rows, the timeline's scales nested beneath it.
 */
export function useLayoutItems(): UseLayoutItemsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const toIcon = (icon: LucideIcon): CascaderNode["icon"] =>
      createElement(icon, { "aria-hidden": "true" });
    const toViewItem = (value: CalendarViewName): CascaderNode => ({
      ...(value === "timeline"
        ? {
            children: TIMELINE_SCALES.map((scale) => ({
              description: SCALE_DESCRIPTIONS[scale],
              icon: toIcon(SCALE_ICONS[scale]),
              label: TIMELINE_SCALE_LABELS[scale],
              radio: true,
              value: `scale:${scale}`,
            })),
          }
        : {}),
      description: VIEW_DESCRIPTIONS[value],
      icon: toIcon(VIEW_ICONS[value]),
      label: CALENDAR_VIEW_LABELS[value],
      radio: true,
      value: `calendar:${value}`,
    });
    const createLayoutItems = (): CascaderNode[] =>
      CALENDAR_VIEWS.map((value) => toViewItem(value));
    const isLayoutChoice = (): boolean => true;

    return { createLayoutItems, isLayoutChoice };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
