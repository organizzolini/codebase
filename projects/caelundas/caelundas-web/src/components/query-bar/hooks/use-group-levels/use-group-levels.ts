import { createElement, useCallback } from "react";

import { useEventGroupTags } from "../../../calendar-page/components/index-calendar/components/event-menu/hooks/use-event-group-tags/use-event-group-tags";
import { TagIcon } from "../../../calendar-page/components/index-calendar/components/tag-icon/tag-icon";
import {
  COLOR_HINT,
  TAG_PARENT,
} from "../../components/group-strip/group-strip.constants";
import { LEVEL_VALUE_PREFIX } from "../../components/group-strip/hooks/use-group-query/event-groups.constants";
import { isMetricLayout } from "../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";

import type { FacetValueFieldsFragment } from "../../../../graphql/generated/operations";
import type { EventGroupLevelInput } from "../../../calendar-frame/events-api.types";
import type { LayoutGroupsValue } from "../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.types";
import type { EventGroupField } from "../../components/group-strip/hooks/use-group-query/event-groups.types";
import type { LayoutName } from "../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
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

      const byId = new Map<string, EventGroupField>();

      // Loops rather than callbacks keep the call stacks shallow.
      for (const field of fields) {
        byId.set(field.id, field);
      }

      for (const level of isDefaultGrouping ? [] : grouping) {
        const field = byId.get(level.field);

        if (Array.isArray(level.tags)) {
          value.push(...level.tags);
        } else if (field?.isDerived !== false) {
          value.push(level.field);
        } else if (field.levels.length === 0) {
          value.push(`${LEVEL_VALUE_PREFIX}${field.id}`);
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

/** What a facet's menu offers for its levels, in every layout: collapse all while a group is open, expand all while one is closed. */
function getCollapseHandlers(
  groups: LayoutGroupsValue,
  levels: readonly number[],
): {
  onCollapseAll: (() => void) | undefined;
  onExpandAll: (() => void) | undefined;
} {
  return {
    onCollapseAll: groups.canCollapse(levels)
      ? () => {
          groups.collapseAll(levels);
        }
      : undefined,
    onExpandAll: groups.canExpand(levels)
      ? () => {
          groups.expandAll(levels);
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
