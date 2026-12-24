import { use } from "react";

import { LayoutGroupsContext } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.constants";
import { useGroupLevels } from "../../../../../../hooks/use-group-levels/use-group-levels";
import { useGroupStripItems } from "../../../../../../hooks/use-group-strip-items/use-group-strip-items";
import {
  FIRST_FACET_KEY,
  GROUP_PLACEHOLDER,
} from "../../../../group-strip.constants";

import { useLockedFacets } from "./hooks/use-locked-facets/use-locked-facets";

import type { EventGroupLevelInput } from "../../../../../../../calendar-frame/events-api.types";
import type { UseGroupStripItemsResult } from "../../../../../../hooks/use-group-strip-items/use-group-strip-items.types";
import type { QueryFacetEllipsisCapabilities } from "../../../../../query-strip/components/query-facet/components/query-facet-ellipsis/hooks/use-query-facet-ellipsis/use-query-facet-ellipsis.types";
import type {
  QueryFacetModel,
  QueryMenuModel,
} from "../../../../../query-strip/query-strip.types";
import type { UseGroupStripLevelsResult } from "../use-group-strip-levels/use-group-strip-levels.types";
import type {
  UseGroupFacetsProperties,
  UseGroupFacetsResult,
} from "./use-group-facets.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives one facet for each level: its label, icon and path, its replacement tree and its ellipsis.
 */
export function useGroupFacets(
  properties: Readonly<UseGroupFacetsProperties>,
): UseGroupFacetsResult {
  const {
    fields,
    fold,
    grouping,
    isDefault,
    items,
    layout,
    levelsApi,
    menus,
    onChange,
    replace,
  } = properties;

  // 🪝 Hooks
  const { isOfferedRow, listFolderValues } = useGroupStripItems();
  const groups = use(LayoutGroupsContext);
  const { createGroupHandlers, replaceGroupLevels } = replace;
  const { getGroupHint } = useGroupLevels();
  const locked = useLockedFacets(layout);
  const { getCollapseHandlers, listGroupFacetNames, moveListItem } = levelsApi;

  // 🏗 Setup
  // A facet's menu lists the whole tree, as the opener does; the rows ticked replace its level.
  const toMenu = (
    replaced: readonly number[],
    value: readonly string[],
  ): QueryMenuModel =>
    menus.createMenuModel(
      menus.createTagsMenu(items, {
        defaultExpanded: listFolderValues(items),
        onPick: (next) => {
          onChange(replaceGroupLevels(next, { fields, grouping, replaced }));
        },
        selectable: isOfferedRow,
        value,
      }),
      GROUP_PLACEHOLDER,
    );
  const facets: QueryFacetModel[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const [index, level] of grouping.entries()) {
    const actions = createLevelActions({
      fold,
      grouping,
      index,
      moveListItem,
      onChange,
    });

    facets.push({
      ellipsis: {
        ...getCollapseHandlers(groups, [index]),
        // The default has nothing to move or remove.
        ...(isDefault ? { onFold: fold } : actions),
      },
      icon: levelsApi.iconStripLevel(level, fields),
      key: index === 0 ? FIRST_FACET_KEY : level.field,
      label: levelsApi.labelStripLevel(level, fields),
      menu: toMenu([index], levelsApi.toGroupValue([level])),
      title: levelsApi.pathStripLevel(level, fields),
    });
  }

  // 💪 Handlers
  const { applyValues, rowValues } = createGroupHandlers({
    fields,
    grouping,
    isDefaultGrouping: isDefault,
    items,
    onGroupingChange: onChange,
  });

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    facets: [...locked.before, ...facets, ...locked.after],
    hint: getGroupHint(layout),
    menu: createOpenerMenu({
      applyValues,
      expanded: listFolderValues(items),
      isOfferedRow,
      items,
      rowValues,
    }),
    names: [
      ...locked.names.before,
      ...listGroupFacetNames({ fields, grouping }),
      ...locked.names.after,
    ],
  };
}

// 🔏 Private Functions

/**
 * What a level's ellipsis does: move it, keep only it, remove it or fold the strip.
 */
function createLevelActions(
  context: Readonly<{
    fold: UseGroupFacetsProperties["fold"];
    grouping: readonly EventGroupLevelInput[];
    index: number;
    moveListItem: UseGroupStripLevelsResult["moveListItem"];
    onChange: (grouping: EventGroupLevelInput[]) => void;
  }>,
): QueryFacetEllipsisCapabilities {
  const { fold, grouping, index, moveListItem, onChange } = context;

  return {
    onFold: fold,
    onMoveLeft:
      index === 0
        ? undefined
        : () => {
            onChange(moveListItem(grouping, index, -1));
          },
    onMoveRight:
      index === grouping.length - 1
        ? undefined
        : () => {
            onChange(moveListItem(grouping, index, 1));
          },
    onOnly:
      grouping.length === 1
        ? undefined
        : () => {
            onChange(grouping.slice(index, index + 1));
          },
    onRemove: () => {
      onChange(grouping.filter((_other, at) => at !== index));
    },
  };
}

/**
 * The tree the opener opens: every row of the grouping, a box on each parent that can be picked.
 */
function createOpenerMenu(
  context: Readonly<{
    applyValues: (next: string[]) => void;
    expanded: readonly string[];
    isOfferedRow: UseGroupStripItemsResult["isOfferedRow"];
    items: readonly CascaderNode[];
    rowValues: string[];
  }>,
): QueryMenuModel {
  return {
    branchBoxes: true,
    branchTags: true,
    cascade: false,
    defaultExpanded: context.expanded,
    items: context.items,
    multiple: true,
    onValueChange: context.applyValues,
    parentBoxes: true,
    placeholder: GROUP_PLACEHOLDER,
    selectable: context.isOfferedRow,
    value: context.rowValues,
  };
}
