import { Eye } from "lucide-react";
import { createElement } from "react";

import { EMPTY_EVENT_FILTER } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.constants";
import { toEventFilterInput } from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.utilities";
import { toUrlSorts } from "../../../components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas";
import {
  CUSTOM_ID,
  CUSTOM_VIEW_ICON,
  SEARCH_PLACEHOLDER,
  TITLE,
} from "../../../components/querying/query-bar/components/view-strip/view-strip.constants";
import { TagIcon } from "../../../components/tags/tag-icon/tag-icon";
import { useFilterQuery } from "../../query/use-filter-query/use-filter-query";
import { useGroupQuery } from "../../query/use-group-query/use-group-query";
import { useSortQuery } from "../../query/use-sort-query/use-sort-query";
import { useViewQuery } from "../../query/use-view-query/use-view-query";

import type { QueryMenuModel } from "../../../components/controls/query-strip/query-strip.types";
import type { EventFilterQuery } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { QuerySortLevel } from "../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type {
  ViewChoice,
  ViewMatch,
  ViewSelection,
} from "../../../components/querying/query-bar/components/view-strip/view-strip.types";
import type { EventGroupLevelInput } from "../../../graphql/generated/operations";
import type {
  UseViewStripProperties,
  UseViewStripResult,
} from "./use-view-strip.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Resolves the views the facets offer, names the one the link matches, else Custom, and writes a view picked to the link.
 */
export function useViewStrip(
  properties: Readonly<UseViewStripProperties>,
): UseViewStripResult {
  const {
    effectiveFilter = EMPTY_EVENT_FILTER,
    facets,
    opening,
    views,
  } = properties;

  // 🪝 Hooks
  const { isDefault: isDefaultFilter, value: filter } = useFilterQuery({
    effectiveFilter,
  });
  const { isDefault: isDefaultSort, value: sort } = useSortQuery();
  const { isDefault, value: grouping } = useGroupQuery(facets, {
    effectiveFilter,
  });
  // A link with no filter, group or sort opens on this view, once the data has it.
  const { onChange: handleViewSelect } = useViewQuery(opening);

  // 🏗 Setup
  const activeId = findActiveViewId(
    views,
    toLinkedSelection({
      effectiveFilter,
      filter: isDefaultFilter ? undefined : filter,
      grouping,
      isDefaultGrouping: isDefault,
      sort: isDefaultSort ? undefined : sort,
    }),
  );
  const { active, activeIcon, items, value } = deriveViewStrip(views, activeId);

  // 💪 Handlers
  const menu: QueryMenuModel = {
    cascade: false,
    items,
    multiple: false,
    onValueChange: ([picked]) => {
      for (const view of views) {
        if (view.id === picked) {
          handleViewSelect({
            filter: view.filter,
            group: view.group,
            sort: view.sort,
          });
        }
      }
    },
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

// Loops rather than find or map callbacks keep the call stacks shallow.

/** What the strip draws: the list's items, the view `activeId` names (Custom for none) with its icon, and the one ticked. */
function deriveViewStrip(
  views: readonly ViewMatch[],
  activeId: string,
): {
  active: string | undefined;
  activeIcon: string;
  items: CascaderNode[];
  value: string[];
} {
  const items: CascaderNode[] = [];
  let active = activeId === CUSTOM_ID ? "Custom" : undefined;
  let activeIcon = CUSTOM_VIEW_ICON;
  let value: string[] = [];

  // Loops rather than callbacks keep the call stacks shallow.
  for (const choice of listViewChoices(views)) {
    items.push({
      description: choice.description,
      icon: createElement(TagIcon, { name: choice.icon }),
      label: choice.label,
      value: choice.id,
    });

    if (choice.id === activeId) {
      active = choice.label;
      activeIcon = choice.icon;
      value = [activeId];
    }
  }

  return { active, activeIcon, items, value };
}

/** The id of the view the link's filter, group and sort match, or custom; the API input, not ids, decides whether trees filter alike. */
function findActiveViewId(
  views: readonly ViewMatch[],
  current: Readonly<ViewSelection>,
): string {
  const keys: string[] = [];

  // Each selection is written one way whatever the order of its keys, so two compare; an absent key writes as null.
  for (const selection of [current, ...views]) {
    const group: unknown[] = [];
    const sort: unknown[] = [];

    for (const level of selection.group ?? []) {
      group.push([level.field, level.parent, level.depth, level.tags]);
    }

    for (const one of selection.sort ?? []) {
      sort.push([one.key, one.direction, one.tag, one.metric]);
    }

    keys.push(
      JSON.stringify([toEventFilterInput(selection.filter), group, sort]),
    );
  }

  const [key = "", ...viewKeys] = keys;
  const found = views[viewKeys.indexOf(key)];

  return found === undefined ? CUSTOM_ID : found.id;
}

/** What can be picked: the views the data has the tags for. */
function listViewChoices(views: readonly ViewMatch[]): ViewChoice[] {
  return views.map((view) => ({
    description: view.description,
    icon: view.icon,
    id: view.id,
    label: view.name,
  }));
}

/** The link's filter, group and sort as a view writes them: the opening filter for none, no group for the default. */
function toLinkedSelection(
  link: Readonly<{
    effectiveFilter: EventFilterQuery;
    filter: EventFilterQuery | undefined;
    grouping: readonly EventGroupLevelInput[];
    isDefaultGrouping: boolean;
    sort: readonly QuerySortLevel[] | undefined;
  }>,
): ViewSelection {
  return {
    filter: link.filter ?? link.effectiveFilter,
    group: link.isDefaultGrouping ? undefined : [...link.grouping],
    sort: toUrlSorts(link.sort),
  };
}
