import { useMemo } from "react";

import { useGroupFields } from "../use-event-groups/hooks/use-group-fields/use-group-fields";
import { useGroupTags } from "../use-event-groups/hooks/use-group-tags/use-group-tags";

import { useLevelLabel } from "./hooks/use-level-label/use-level-label";
import { useLevelPlace } from "./hooks/use-level-place/use-level-place";
import { useLevelWants } from "./hooks/use-level-wants/use-level-wants";
import { useStripCollapse } from "./hooks/use-strip-collapse/use-strip-collapse";

import type {
  EventGroupField,
  EventGroupLevel,
} from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseGroupStripResult } from "./use-group-strip.types";

// 🧩 Hook

/**
 * Offers, labels and resolves the groupings the group strip picks.
 */
export function useGroupStrip(): UseGroupStripResult {
  // 🪝 Hooks

  const { getGroupHint, hasGroupRows, labelGroupLevel } = useLevelLabel();

  const { createTagParent, getCollapseHandlers } = useStripCollapse({
    hasGroupRows,
  });

  const { wantLevels } = useLevelWants();

  const { levelKey, toGrouping } = useLevelPlace({ wantLevels });

  const { getRootGrouping } = useGroupFields();

  const { listChildTags } = useGroupTags();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The values ticked for a grouping: each picked tag.
     */
    const toGroupValue = (
      grouping: readonly EventGroupLevel[],
      fields: readonly EventGroupField[],
      isDefaultGrouping = false,
    ): string[] => {
      const value: string[] = [];

      // Loops rather than callbacks keep the call stacks shallow.
      for (const level of isDefaultGrouping ? [] : grouping) {
        const field = fields.find((candidate) => candidate.id === level.field);

        if (level.tags !== undefined) {
          value.push(...level.tags);
        } else if (field === undefined || field.levels.length === 0) {
          value.push(level.field);
        } else {
          value.push(...listChildTags(field, level.parent));
        }
      }

      return value;
    };
    /**
     * The grouping a list click means: the levels ticked, none, the default.
     */
    const toGroupingChange = (
      next: readonly string[],
      context: Readonly<{
        fields: readonly EventGroupField[];
        grouping: readonly EventGroupLevel[];
      }>,
    ): EventGroupLevel[] => {
      const { fields, grouping } = context;
      const levels = toGrouping(next, grouping, fields);
      const roots = getRootGrouping(fields);

      // Every tag root and nothing else is the default, which the link leaves out.
      return levels.length === roots.length &&
        levels.every(
          (level, at) => levelKey(level) === levelKey(roots[at] ?? level),
        )
        ? []
        : levels;
    };

    return {
      createTagParent,
      getCollapseHandlers,
      getGroupHint,
      hasGroupRows,
      labelGroupLevel,
      levelKey,
      toGrouping,
      toGroupingChange,
      toGroupValue,
      wantLevels,
    };
  }, [
    getRootGrouping,
    listChildTags,
    wantLevels,
    levelKey,
    toGrouping,
    labelGroupLevel,
    hasGroupRows,
    getGroupHint,
    getCollapseHandlers,
    createTagParent,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
