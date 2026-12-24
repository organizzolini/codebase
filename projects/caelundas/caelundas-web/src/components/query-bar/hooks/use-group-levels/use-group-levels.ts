import { useCallback } from "react";

import { TAG_FIELD_PREFIX } from "../../components/filter-strip/hooks/use-filter-query/event-filters.constants";
import { COLOR_HINT } from "../../components/group-strip/group-strip.constants";
import { isMetricLayout } from "../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";

import type { FacetValueFieldsFragment } from "../../../../graphql/generated/operations";
import type { EventGroupLevelInput } from "../../../calendar-frame/events-api.types";
import type { LayoutGroupsValue } from "../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.types";
import type { EventGroupField } from "../../components/group-strip/hooks/use-group-query/event-groups.types";
import type { LayoutName } from "../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { UseGroupLevelsResult } from "./use-group-levels.types";

// 🧩 Hook

/**
 * Gives what the Group strip reads and writes of a grouping, its menu's rows and its layout's rows.
 */
export function useGroupLevels(): UseGroupLevelsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const toGroupValue = useCallback(
    (grouping: readonly EventGroupLevelInput[]): string[] => {
      const value: string[] = [];

      // Loops rather than callbacks keep the call stacks shallow.
      for (const level of grouping) {
        if (Array.isArray(level.tags)) {
          value.push(...level.tags);
        } else {
          // A tag field's row value is its key.
          value.push(
            level.field.startsWith(TAG_FIELD_PREFIX)
              ? level.field.slice(TAG_FIELD_PREFIX.length)
              : level.field,
          );
        }
      }

      return value;
    },
    [],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    getCollapseHandlers,
    getGroupHint,
    hasGroupRows,
    labelGroupLevel,
    toGroupValue,
  };
}

// 🔏 Private Functions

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

/** The name a level's facet shows: its field's label, then the values it picks. */
function labelGroupLevel(
  level: EventGroupLevelInput,
  fields: readonly EventGroupField[],
): string {
  const field = fields.find((candidate) => candidate.id === level.field);
  const label = field?.label ?? level.field;

  return level.tags !== undefined && level.tags !== null && field !== undefined
    ? nameTags(label, field.values, level.tags)
    : label;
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
