import { LayoutDashboard } from "lucide-react";
import { createElement } from "react";

import {
  LAYOUT_ICONS,
  LAYOUT_MENU_TITLE,
  VIEW_DESCRIPTIONS,
} from "../../layout-strip.constants";
import { useLayoutQuery } from "../use-layout-parameters/hooks/use-layout-query/use-layout-query";
import { LAYOUT_LABELS } from "../use-layout-parameters/layout-names.constants";
import { parseLayoutName } from "../use-layout-parameters/layout-names.utilities";

import {
  LAYOUT_GROUPS,
  LAYOUT_PLACEHOLDER,
} from "./use-layout-strip.constants";

import type { QueryMenuModel } from "../../../../../query-strip/query-strip.types";
import type { LayoutName } from "../use-layout-parameters/layout-names.types";
import type {
  UseLayoutGroup,
  UseLayoutStripProperties,
  UseLayoutStripResult,
} from "./use-layout-strip.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives the Layout strip's model: the layouts, Calendar's and Database's nested, and the one shown, written to the link when picked.
 */
export function useLayoutStrip(
  properties: Readonly<UseLayoutStripProperties>,
): UseLayoutStripResult {
  const { layout } = properties;

  // 🪝 Hooks
  const { onChange } = useLayoutQuery();

  // 🏗 Setup
  const label = LAYOUT_LABELS[layout];

  // 💪 Handlers
  const menu: QueryMenuModel = {
    cascade: false,
    defaultExpanded: LAYOUT_GROUPS.map((group) => group.value),
    items: [
      ...LAYOUT_GROUPS.slice(0, 1).map((group) => toGroupNode(group)),
      toLayoutNode("timeline"),
      ...LAYOUT_GROUPS.slice(1).map((group) => toGroupNode(group)),
      toLayoutNode("skyfield"),
    ],
    multiple: false,
    onValueChange: ([picked]) => {
      const next = picked === undefined ? undefined : parseLayoutName(picked);

      if (next !== undefined) {
        onChange({ layout: next, page: undefined });
      }
    },
    placeholder: LAYOUT_PLACEHOLDER,
    value: [layout],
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
 * A branch of the menu, its layouts beneath it.
 */
function toGroupNode(group: Readonly<UseLayoutGroup>): CascaderNode {
  return {
    children: group.layouts.map((name) => toLayoutNode(name)),
    description: group.description,
    icon: createElement(group.icon, { "aria-hidden": "true" }),
    label: group.label,
    value: group.value,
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
    value: name,
  };
}
