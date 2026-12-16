import { Tags } from "lucide-react";
import { createElement, use } from "react";

import {
  ALL_TAGS_FIELD,
  DEFAULT_GROUP_LABEL,
} from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.constants";
import {
  FIRST_FACET_KEY,
  GROUP_PLACEHOLDER,
} from "../../../../../components/querying/query-bar/components/group-strip/group-strip.constants";
import { LayoutGroupsContext } from "../../../../layouts/use-layout-group-expansion/use-layout-group-expansion.constants";
import { useGroupStripItems } from "../../../use-group-strip-items/use-group-strip-items";
import { useLockedFacets } from "../../../use-locked-facets/use-locked-facets";
import { useGroupLevels } from "../use-group-levels/use-group-levels";

import type {
  QueryFacetModel,
  QueryMenuModel,
} from "../../../../../components/controls/query-strip/query-strip.types";
import type { GroupRun } from "../../../../../components/querying/query-bar/components/group-strip/group-strip.types";
import type { EventGroupLevelInput } from "../../../../../graphql/generated/operations";
import type { QueryFacetEllipsisCapabilities } from "../../../../query-strip/use-query-facet-ellipsis/use-query-facet-ellipsis.types";
import type { UseGroupStripItemsResult } from "../../../use-group-strip-items/use-group-strip-items.types";
import type { UseGroupStripRunsResult } from "../../../use-group-strip-runs/use-group-strip-runs.types";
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
    defaultLevels,
    fields,
    fold,
    grouping,
    isDefault,
    items,
    layout,
    menus,
    onChange,
    replace,
    rootGrouping,
    runsApi,
  } = properties;

  // 🪝 Hooks
  const { isPickedRow, toRowValues, toTaggedIds } = useGroupStripItems();
  const groups = use(LayoutGroupsContext);
  const { createGroupHandlers, replaceGroupRun } = replace;
  const { getGroupHint } = useGroupLevels();
  const locked = useLockedFacets(layout);
  const { getCollapseHandlers, listGroupFacetNames, toGroupRuns, toRunLevels } =
    runsApi;

  // 🏗 Setup
  const runs = toGroupRuns(grouping);
  const runLevels = toRunLevels(runs);
  const defaultValue = rootGrouping.map((level) => level.field);
  // A facet's menu lists the whole tree, as the opener does; the rows ticked replace its run.
  const toMenu = (
    indexes: readonly number[],
    value: readonly string[],
  ): QueryMenuModel =>
    menus.createMenuModel(
      menus.createTagsMenu(items, {
        defaultExpanded: [ALL_TAGS_FIELD],
        onPick: (next) => {
          const picks = toTaggedIds(next, value).filter(
            (id) => !defaultValue.includes(id),
          );

          if (isDefault && picks.length === 0) {
            return;
          }

          onChange(
            replaceGroupRun(isDefault ? picks : toTaggedIds(next, value), {
              fields,
              grouping,
              levels: indexes,
            }),
          );
        },
        selectable: isPickedRow,
        value,
        verb: "Group",
      }),
      GROUP_PLACEHOLDER,
    );
  const facets: QueryFacetModel[] = isDefault
    ? [
        {
          ellipsis: {
            ...getCollapseHandlers(groups, defaultLevels),
            onFold: fold,
          },
          icon: createElement(Tags, { "aria-hidden": true }),
          key: FIRST_FACET_KEY,
          label: DEFAULT_GROUP_LABEL,
          menu: toMenu([...grouping.keys()], defaultValue),
        },
      ]
    : [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const [index, run] of (isDefault ? [] : runs).entries()) {
    facets.push({
      ellipsis: {
        ...getCollapseHandlers(groups, runLevels[index] ?? []),
        ...createRunActions({ fold, index, onChange, runs, runsApi }),
      },
      icon: runsApi.iconGroupRun(run, fields),
      key: index === 0 ? FIRST_FACET_KEY : run.field,
      label: runsApi.labelGroupRun(run, fields),
      menu: toMenu(
        runLevels[index] ?? [],
        toRowValues(runsApi.toGroupValue(run.levels, fields), fields),
      ),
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
    menu: createOpenerMenu({ applyValues, isPickedRow, items, rowValues }),
    names: [
      ...locked.names.before,
      ...listGroupFacetNames({ fields, isDefaultGrouping: isDefault, runs }),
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
    isPickedRow: UseGroupStripItemsResult["isPickedRow"];
    items: readonly CascaderNode[];
    rowValues: string[];
  }>,
): QueryMenuModel {
  return {
    branchBoxes: true,
    branchTags: true,
    cascade: false,
    defaultExpanded: [ALL_TAGS_FIELD],
    items: context.items,
    multiple: true,
    onValueChange: context.applyValues,
    parentBoxes: true,
    placeholder: GROUP_PLACEHOLDER,
    selectable: context.isPickedRow,
    value: context.rowValues,
    verb: "Group",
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
