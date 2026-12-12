import { LayoutDashboard } from "lucide-react";
import { createElement } from "react";

import { useLayoutQuery } from "../../../../../../../layouts/hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query";
import {
  DEFAULT_TIMELINE_SCALE,
  LAYOUT_LABELS,
  TIMELINE_SCALE_LABELS,
  TIMELINE_SCALES,
} from "../../../../../../../layouts/hooks/use-layout-parameters/layout-names.constants";
import { parseLayoutName } from "../../../../../../../layouts/hooks/use-layout-parameters/layout-names.utilities";
import {
  LAYOUT_ICONS,
  LAYOUT_MENU_TITLE,
  SCALE_DESCRIPTIONS,
  SCALE_ICONS,
  VIEW_DESCRIPTIONS,
} from "../../layout-strip.constants";

import {
  LAYOUT_GROUPS,
  LAYOUT_PLACEHOLDER,
} from "./use-layout-strip.constants";

import type { LayoutQueryChange } from "../../../../../../../layouts/hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query.types";
import type {
  LayoutName,
  TimelineScale,
} from "../../../../../../../layouts/hooks/use-layout-parameters/layout-names.types";
import type { QueryMenuModel } from "../../../../../query-strip/query-strip.types";
import type {
  UseLayoutGroup,
  UseLayoutStripProperties,
  UseLayoutStripResult,
} from "./use-layout-strip.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives the Layout strip's model: the layouts nested under Calendar, Timeline and Database, and the one shown, written to the link when picked.
 */
export function useLayoutStrip(
  properties: Readonly<UseLayoutStripProperties>,
): UseLayoutStripResult {
  const { layout } = properties;

  // 🪝 Hooks
  const { onChange, value: linked } = useLayoutQuery();

  // 🏗 Setup
  const scale = linked["layout.scale"] ?? DEFAULT_TIMELINE_SCALE;
  const label = LAYOUT_LABELS[layout];

  // 💪 Handlers
  const menu: QueryMenuModel = {
    cascade: false,
    defaultExpanded: LAYOUT_GROUPS.map((group) => group.value),
    items: LAYOUT_GROUPS.map((group) => toGroupNode(group)),
    multiple: false,
    onValueChange: ([picked]) => {
      const change =
        picked === undefined ? undefined : toChange(picked, layout);

      if (change !== undefined) {
        onChange(change);
      }
    },
    placeholder: LAYOUT_PLACEHOLDER,
    value: [layout === "timeline" ? `scale:${scale}` : `layout:${layout}`],
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    facets: [
      {
        icon: createElement(LAYOUT_ICONS[layout], { "aria-hidden": "true" }),
        key: "layout",
        label,
        menu,
      },
    ],
    hint: undefined,
    icon: LayoutDashboard,
    menu,
    names: [label],
    title: LAYOUT_MENU_TITLE,
  };
}

// 🔏 Private Functions

/**
 * What a pick writes: a layout, or a timeline scale with the timeline shown first; nothing otherwise.
 */
function toChange(
  picked: string,
  layout: LayoutName,
): LayoutQueryChange | undefined {
  const colon = picked.indexOf(":");
  const kind = picked.slice(0, colon);
  const name = picked.slice(colon + 1);

  if (kind === "layout") {
    const next = parseLayoutName(name);

    return next === undefined ? undefined : toLayoutChange(next);
  }

  const scale = TIMELINE_SCALES.find((candidate) => candidate === name);

  if (kind !== "scale" || scale === undefined) {
    return undefined;
  }

  return layout === "timeline"
    ? { "layout.scale": scale }
    : { ...toLayoutChange("timeline"), "layout.scale": scale };
}

/**
 * A branch of the menu, its layouts or scales beneath it.
 */
function toGroupNode(group: Readonly<UseLayoutGroup>): CascaderNode {
  return {
    children: [
      ...(group.layouts ?? []).map((name) => toLayoutNode(name)),
      ...(group.scales ?? []).map((name) => toScaleNode(name)),
    ],
    description: group.description,
    icon: createElement(group.icon, { "aria-hidden": "true" }),
    label: group.label,
    value: group.value,
  };
}

/**
 * The link change for a layout: the range's end and the page stay behind.
 */
function toLayoutChange(layout: LayoutName): LayoutQueryChange {
  return {
    layout,
    "layout.ad": undefined,
    "layout.end": undefined,
    page: undefined,
  };
}

/**
 * A layout as a row of the menu.
 */
function toLayoutNode(name: LayoutName): CascaderNode {
  return {
    description: VIEW_DESCRIPTIONS[name],
    icon: createElement(LAYOUT_ICONS[name], { "aria-hidden": "true" }),
    label: LAYOUT_LABELS[name],
    value: `layout:${name}`,
  };
}

/**
 * A timeline scale as a row of the menu.
 */
function toScaleNode(scale: TimelineScale): CascaderNode {
  return {
    description: SCALE_DESCRIPTIONS[scale],
    icon: createElement(SCALE_ICONS[scale], { "aria-hidden": "true" }),
    label: TIMELINE_SCALE_LABELS[scale],
    value: `scale:${scale}`,
  };
}
