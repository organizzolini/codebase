import { createElement, useCallback } from "react";

import { TagIcon } from "../../../../../components/events/tag-icon/tag-icon";
import {
  COLOR_HINT,
  TAG_PARENT,
} from "../../../../../components/querying/query-bar/components/group-strip/group-strip.constants";
import { isMetricLayout } from "../../../../layout/use-layout-parameters/layout-names.utilities";
import { NONE_OPEN } from "../../../../layout/use-metric-layout/use-metric-layout.constants";
import { useEventGroupTags } from "../../../use-event-group-tags/use-event-group-tags";

import type { TableGroupsValue } from "../../../../../components/layouts/layout-database-table/components/table-groups-provider/table-groups-provider.types";
import type { EventGroupField } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type {
  EventGroupLevelInput,
  FacetValueFieldsFragment,
} from "../../../../../graphql/generated/operations";
import type { LayoutName } from "../../../../layout/use-layout-parameters/layout-names.types";
import type { UseGroupLevelsResult } from "./use-group-levels.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives what the Group strip reads and writes of a grouping, its menu's rows and its layout's rows.
 */
export function useGroupLevels(): UseGroupLevelsResult {
  // 🪝 Hooks
  const { listChildTags } = useEventGroupTags();

  // 🏗 Setup

  // 💪 Handlers
  const toGroupValue = useCallback(
    (
      grouping: readonly EventGroupLevelInput[],
      fields: readonly EventGroupField[],
      isDefaultGrouping?: boolean,
    ): string[] => {
      const value: string[] = [];

      // Loops rather than callbacks keep the call stacks shallow.
      for (const level of isDefaultGrouping ? [] : grouping) {
        let field: EventGroupField | undefined;

        for (const candidate of fields) {
          if (candidate.id === level.field) {
            field = candidate;
            break;
          }
        }

        if (Array.isArray(level.tags)) {
          value.push(...level.tags);
        } else if (field === undefined || field.levels.length === 0) {
          value.push(level.field);
        } else {
          value.push(...listChildTags(field, level.parent));
        }
      }

      return value;
    },
    [listChildTags],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    createTagParent,
    getCollapseHandlers,
    getGroupHint,
    hasGroupRows,
    labelGroupLevel,
    toGroupValue,
  };
}

// 🔏 Private Functions

/**
 * The row above the tag roots: the tags as a whole, which picks the default.
 */
function createTagParent(roots: CascaderNode[]): CascaderNode {
  return {
    ...TAG_PARENT,
    children: roots,
    icon: createElement(TagIcon, { name: "tags" }),
  };
}

/** What a facet's menu offers for its run's levels: collapse all, expand all, in the table and timeline. */
function getCollapseHandlers(
  layout: LayoutName,
  groups: TableGroupsValue,
  levels: readonly number[],
): {
  onCollapseAll: (() => void) | undefined;
  onExpandAll: (() => void) | undefined;
} {
  const hasGroups = hasGroupRows(layout);
  // The Charts and Totals show only the top-level groups until a group is toggled, whatever lazy first path the state holds.
  const base =
    isMetricLayout(layout) && !groups.state.touched ? NONE_OPEN : undefined;

  return {
    onCollapseAll:
      hasGroups && groups.canCollapse(levels, base)
        ? () => {
            groups.collapseAll(levels, base);
          }
        : undefined,
    onExpandAll:
      hasGroups && groups.canExpand(levels, base)
        ? () => {
            groups.expandAll(levels, base);
          }
        : undefined,
  };
}

/**
 * What the strip says where the first group only colors: the month, week and day have no rows to section.
 */
function getGroupHint(layout: LayoutName): string | undefined {
  return hasGroupRows(layout) ? undefined : COLOR_HINT;
}

/**
 * Whether a layout has groups of rows to open and close: the table, the timeline and the metric layouts.
 */
function hasGroupRows(layout: LayoutName): boolean {
  return layout === "table" || layout === "timeline" || isMetricLayout(layout);
}

/** The name a level's facet shows: its field's label, then the tag whose children it groups by when that is not the root's own. */
function labelGroupLevel(
  level: EventGroupLevelInput,
  fields: readonly EventGroupField[],
): string {
  const field = fields.find((candidate) => candidate.id === level.field);
  const label = field?.label ?? level.field;
  const parent = field?.nodes.find((node) => node.id === level.parent);

  if (level.tags !== undefined && level.tags !== null && field !== undefined) {
    return nameTags(label, field.values, level.tags);
  }

  return parent === undefined ? label : `${label} › ${parent.name}`;
}

/**
 * The label, then the names of the tags found.
 */
function nameTags(
  label: string,
  values: readonly FacetValueFieldsFragment[],
  tags: readonly string[],
): string {
  const names = new Set<string>();

  // A loop rather than a callback keeps the call stacks shallow.
  for (const value of values) {
    if (tags.includes(value.id)) {
      names.add(value.name);
    }
  }

  return names.size === 0 ? label : `${label} › ${[...names].join(", ")}`;
}
