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
import type { GroupRun } from "../../../../group-strip.types";
import type { UseGroupStripRunsResult } from "../use-group-strip-runs/use-group-strip-runs.types";
import type {
  UseGroupFacetsProperties,
  UseGroupFacetsResult,
} from "./use-group-facets.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives one facet for each run of levels: its label, icon and path, the tree that replaces its run and what its ellipsis does.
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
    menus,
    onChange,
    replace,
    runsApi,
  } = properties;

  // 🪝 Hooks
  const { isOfferedRow, listFolderValues } = useGroupStripItems();
  const groups = use(LayoutGroupsContext);
  const { createGroupHandlers, replaceGroupRun } = replace;
  const { getGroupHint } = useGroupLevels();
  const locked = useLockedFacets(layout);
  const { getCollapseHandlers, listGroupFacetNames, toGroupRuns, toRunLevels } =
    runsApi;

  // 🏗 Setup
  const runs = toGroupRuns(grouping);
  const runLevels = toRunLevels(runs);
  // A facet's menu lists the whole tree, as the opener does; the rows ticked replace its run.
  const toMenu = (
    indexes: readonly number[],
    value: readonly string[],
  ): QueryMenuModel =>
    menus.createMenuModel(
      menus.createTagsMenu(items, {
        defaultExpanded: listFolderValues(items),
        onPick: (next) => {
          onChange(
            replaceGroupRun(next, { fields, grouping, levels: indexes }),
          );
        },
        selectable: isOfferedRow,
        value,
      }),
      GROUP_PLACEHOLDER,
    );
  const facets: QueryFacetModel[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const [index, run] of runs.entries()) {
    const actions = createRunActions({ fold, index, onChange, runs, runsApi });

    facets.push({
      ellipsis: {
        ...getCollapseHandlers(groups, runLevels[index] ?? []),
        // The default has nothing to move or remove.
        ...(isDefault ? { onFold: fold } : actions),
      },
      icon: runsApi.iconGroupRun(run, fields),
      key: index === 0 ? FIRST_FACET_KEY : run.field,
      label: runsApi.labelGroupRun(run, fields),
      menu: toMenu(runLevels[index] ?? [], runsApi.toGroupValue(run.levels)),
      title: runsApi.pathGroupRun(run, fields),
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
      ...listGroupFacetNames({ fields, runs }),
      ...locked.names.after,
    ],
  };
}

// 🔏 Private Functions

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

/**
 * What a run's ellipsis does: move it, keep only it, remove it or fold the strip.
 */
function createRunActions(
  context: Readonly<{
    fold: UseGroupFacetsProperties["fold"];
    index: number;
    onChange: (grouping: EventGroupLevelInput[]) => void;
    runs: readonly GroupRun[];
    runsApi: UseGroupStripRunsResult;
  }>,
): QueryFacetEllipsisCapabilities {
  const { fold, index, onChange, runs, runsApi } = context;
  const { flattenGroupRuns, moveListItem } = runsApi;
  const run = runs[index];
  const isOnly = runs.length === 1;

  return {
    onFold: fold,
    onMoveLeft:
      index === 0
        ? undefined
        : () => {
            onChange(flattenGroupRuns(moveListItem(runs, index, -1)));
          },
    onMoveRight:
      index === runs.length - 1
        ? undefined
        : () => {
            onChange(flattenGroupRuns(moveListItem(runs, index, 1)));
          },
    onOnly:
      isOnly || run === undefined
        ? undefined
        : () => {
            onChange(flattenGroupRuns([run]));
          },
    onRemove: () => {
      onChange(flattenGroupRuns(runs.filter((_other, at) => at !== index)));
    },
  };
}
