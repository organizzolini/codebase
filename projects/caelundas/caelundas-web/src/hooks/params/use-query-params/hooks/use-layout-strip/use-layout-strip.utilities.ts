import { createElement } from "react";

import {
  LAYOUT_ICONS,
  SCALE_DESCRIPTIONS,
  SCALE_ICONS,
  VIEW_DESCRIPTIONS,
} from "../../../../../components/querying/query-bar/components/layout-strip/layout-strip.constants";
import {
  LAYOUT_LABELS,
  LAYOUT_NAMES,
  TIMELINE_SCALE_LABELS,
  TIMELINE_SCALES,
} from "../../../../layout/use-layout-params/layout-names.constants";
import { parseLayoutName } from "../../../../layout/use-layout-params/layout-names.utilities";

import type { UseCalendarDisplayResult } from "../../../../calendar/use-calendar-display/use-calendar-display.types";
import type {
  LayoutName,
  TimelineScale,
} from "../../../../layout/use-layout-params/layout-names.types";
import type { CascaderNode } from "@codebase/presentation";

// 🔏 Private Functions

/**
 * Writes a layout choice to the link: a layout sets the layout, and a scale sets the timeline's, showing the timeline first.
 */
export function applyLayoutLeaf(
  leaf: string,
  context: Readonly<{
    handlers: UseCalendarDisplayResult["handlers"];
    layout: LayoutName;
  }>,
): void {
  const { handlers, layout } = context;
  const colon = leaf.indexOf(":");
  const group = leaf.slice(0, colon);
  const value = leaf.slice(colon + 1);

  if (group === "calendar") {
    const next = parseLayoutName(value);

    if (next !== undefined) {
      handlers.handleLayoutChange(next);
    }
  } else if (group === "scale") {
    const scale = TIMELINE_SCALES.find((candidate) => candidate === value);

    if (scale !== undefined) {
      if (layout !== "timeline") {
        handlers.handleLayoutChange("timeline");
      }

      handlers.handleScaleChange(scale);
    }
  }
}

/**
 * The layouts as radio rows, the timeline's scales nested beneath it.
 */
export function createLayoutItems(): CascaderNode[] {
  return LAYOUT_NAMES.map((value) => toLayoutItem(value));
}

// 🌎 Public Functions

/**
 * Whether a row can be picked: every layout, the timeline among them, though it holds its scales.
 */
export function isLayoutChoice(): boolean {
  return true;
}

/**
 * The branches that stay open whatever is closed: the timeline while it is the layout.
 */
export function toForcedBranches(layout: LayoutName): string[] {
  return layout === "timeline" ? ["calendar:timeline"] : [];
}

/**
 * What to tick in the list: the layout shown, and the timeline's scale while it is.
 */
export function toLayoutValue(
  layout: LayoutName,
  scale: TimelineScale,
): string[] {
  return [
    `calendar:${layout}`,
    ...(layout === "timeline" ? [`scale:${scale}`] : []),
  ];
}

/**
 * The branches open: the ones the user opened, and the forced ones.
 */
export function toOpenBranches(
  opened: readonly string[],
  layout: LayoutName,
): string[] {
  return [...new Set([...opened, ...toForcedBranches(layout)])];
}

/**
 * A layout as a radio row; the timeline carries its scales beneath it.
 */
function toLayoutItem(value: LayoutName): CascaderNode {
  return {
    ...(value === "timeline"
      ? {
          children: TIMELINE_SCALES.map((scale) => ({
            description: SCALE_DESCRIPTIONS[scale],
            icon: createElement(SCALE_ICONS[scale], { "aria-hidden": "true" }),
            label: TIMELINE_SCALE_LABELS[scale],
            radio: true,
            value: `scale:${scale}`,
          })),
        }
      : {}),
    description: VIEW_DESCRIPTIONS[value],
    icon: createElement(LAYOUT_ICONS[value], { "aria-hidden": "true" }),
    label: LAYOUT_LABELS[value],
    radio: true,
    value: `calendar:${value}`,
  };
}
