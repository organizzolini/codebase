import { createElement, useMemo, useState } from "react";

import {
  LAYOUT_ICONS,
  SCALE_DESCRIPTIONS,
  SCALE_ICONS,
  VIEW_DESCRIPTIONS,
} from "../../../components/querying/query-bar/components/layout-strip/layout-strip.constants";
import {
  DEFAULT_TIMELINE_SCALE,
  LAYOUT_LABELS,
  LAYOUT_NAMES,
  TIMELINE_SCALE_LABELS,
  TIMELINE_SCALES,
} from "../../layout/use-layout-parameters/layout-names.constants";
import { parseLayoutName } from "../../layout/use-layout-parameters/layout-names.utilities";
import { useLayoutParameters } from "../../layout/use-layout-parameters/use-layout-parameters";
import { useCalendarDisplayMenu } from "../../page/use-calendar-display-menu/use-calendar-display-menu";

import type {
  LayoutName,
  TimelineScale,
} from "../../layout/use-layout-parameters/layout-names.types";
import type { UseLayoutParametersResult } from "../../layout/use-layout-parameters/use-layout-parameters.types";
import type {
  UseLayoutStripProperties,
  UseLayoutStripResult,
} from "./use-layout-strip.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Reads the layout and the timeline's scale from the link, and writes a layout or scale picked in the Layout strip.
 */
export function useLayoutStrip(
  properties: Readonly<UseLayoutStripProperties>,
): UseLayoutStripResult {
  const { layout, timeZone } = properties;

  // 🪝 Hooks
  const handlers = useLayoutParameters(timeZone);
  const scale = handlers.params["layout.scale"] ?? DEFAULT_TIMELINE_SCALE;
  const { findToggledLeaf } = useCalendarDisplayMenu();
  const [opened, setOpened] = useState<string[]>([]);

  // 🏗 Setup
  const items = createLayoutItems();
  const value = useMemo(() => toLayoutValue(layout, scale), [layout, scale]);
  const expanded = useMemo(
    () => toOpenBranches(opened, layout),
    [layout, opened],
  );

  // 💪 Handlers
  const handleValueChange = (next: string[]): void => {
    const leaf = findToggledLeaf(value, next);

    if (leaf !== undefined) {
      applyLayoutLeaf(leaf, { handlers, layout });
    }
  };
  const handleExpandedChange = (next: string[]): void => {
    const forced = toForcedBranches(layout);

    setOpened(next.filter((branch) => !forced.includes(branch)));
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    expanded,
    handleExpandedChange,
    handleValueChange,
    items,
    selectable: isLayoutChoice,
    value,
  };
}

// 🔏 Private Functions

/**
 * Writes a layout choice to the link: a layout sets the layout, and a scale sets the timeline's, showing the timeline first.
 */
function applyLayoutLeaf(
  leaf: string,
  context: Readonly<{
    handlers: UseLayoutParametersResult;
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
function createLayoutItems(): CascaderNode[] {
  return LAYOUT_NAMES.map((value) => toLayoutItem(value));
}

/**
 * Whether a row can be picked: every layout, the timeline among them, though it holds its scales.
 */
function isLayoutChoice(): boolean {
  return true;
}

/**
 * The branches that stay open whatever is closed: the timeline while it is the layout.
 */
function toForcedBranches(layout: LayoutName): string[] {
  return layout === "timeline" ? ["calendar:timeline"] : [];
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

/**
 * What to tick in the list: the layout shown, and the timeline's scale while it is.
 */
function toLayoutValue(layout: LayoutName, scale: TimelineScale): string[] {
  return [
    `calendar:${layout}`,
    ...(layout === "timeline" ? [`scale:${scale}`] : []),
  ];
}

/**
 * The branches open: the ones the user opened, and the forced ones.
 */
function toOpenBranches(
  opened: readonly string[],
  layout: LayoutName,
): string[] {
  return [...new Set([...opened, ...toForcedBranches(layout)])];
}
