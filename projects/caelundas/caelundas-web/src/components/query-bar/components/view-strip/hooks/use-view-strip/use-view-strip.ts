import { Eye } from "lucide-react";
import { createElement } from "react";

import { toEventFilterInput } from "../../../../../layout-groups-provider/hooks/use-group-levels/events-api.utilities";
import { TagIcon } from "../../../tag-icon/tag-icon";
import {
  CUSTOM_ID,
  CUSTOM_VIEW_ICON,
  OPENING_VIEW_ID,
  SEARCH_PLACEHOLDER,
  TITLE,
} from "../../view-strip.constants";

import { useViewQuery } from "./hooks/use-view-query/use-view-query";

import type { ViewSearch } from "../../../layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas";
import type { QueryMenuModel } from "../../../query-strip/query-strip.types";
import type { ViewLink } from "../../view-strip.types";
import type { ViewQuery } from "./hooks/use-view-query/use-view-query.types";
import type {
  UseViewStripProperties,
  UseViewStripResult,
} from "./use-view-strip.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/** Lists the constant view links, names the one matching the link's filter, group and sort, else Custom, and opens bare links on Signs. */
export function useViewStrip(
  properties: Readonly<UseViewStripProperties>,
): UseViewStripResult {
  const { views } = properties;

  // 🪝 Hooks
  const opening = findOpeningView(views);
  const { value: current } = useViewQuery(opening?.search);

  // 🏗 Setup
  const target = toSelectionKey(current);
  let activeId = CUSTOM_ID;

  for (const view of views) {
    if (toSelectionKey(view.search) === target) {
      activeId = view.id;
      break;
    }
  }

  const { active, activeIcon, items, links, value } = deriveViewStrip(
    views,
    activeId,
  );

  // 💪 Handlers
  const menu: QueryMenuModel = {
    cascade: false,
    items,
    links,
    multiple: false,
    onValueChange: () => {},
    placeholder: SEARCH_PLACEHOLDER,
    value,
  };
  const label = active ?? "Custom";

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    closeOnPick: true,
    facets: [
      {
        icon: createElement(TagIcon, { name: activeIcon }),
        key: "view",
        label,
        menu,
      },
    ],
    hint: undefined,
    icon: Eye,
    menu,
    names: [label],
    title: TITLE,
  };
}

// 🔏 Private Functions

/** What the strip draws: the list's items and links, the active view's label and icon, and the one ticked. */
function deriveViewStrip(
  views: readonly ViewLink[],
  activeId: string,
): {
  active: string | undefined;
  activeIcon: string;
  items: CascaderNode[];
  links: Record<string, ViewSearch>;
  value: string[];
} {
  const items: CascaderNode[] = [];
  const links: Record<string, ViewSearch> = {};
  let active = activeId === CUSTOM_ID ? "Custom" : undefined;
  let activeIcon = CUSTOM_VIEW_ICON;
  let value: string[] = [];

  for (const view of views) {
    items.push({
      description: view.description,
      icon: createElement(TagIcon, { name: view.icon }),
      label: view.name,
      value: view.id,
    });
    links[view.id] = view.search;

    if (view.id === activeId) {
      active = view.name;
      activeIcon = view.icon;
      value = [activeId];
    }
  }

  return { active, activeIcon, items, links, value };
}

/** The view a bare link opens on, if present among the views. */
function findOpeningView(views: readonly ViewLink[]): undefined | ViewLink {
  for (const view of views) {
    if (view.id === OPENING_VIEW_ID) {
      return view;
    }
  }

  return undefined;
}

/** Serializes a view's filter, group and sort independent of key order. */
function toSelectionKey(selection: Readonly<ViewQuery>): string {
  const group: unknown[] = [];
  const sort: unknown[] = [];

  for (const level of selection.group ?? []) {
    group.push([level.field, level.parent, level.depth, level.tags]);
  }

  for (const one of selection.sort ?? []) {
    sort.push([one.key, one.direction, one.tag, one.metric]);
  }

  return JSON.stringify([
    selection.filter === undefined
      ? "unset"
      : toEventFilterInput(selection.filter),
    group,
    sort,
  ]);
}
