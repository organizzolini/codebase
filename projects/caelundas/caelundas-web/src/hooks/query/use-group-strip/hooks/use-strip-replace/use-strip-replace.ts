import { useMemo } from "react";

import { useGroupFields } from "../../../use-event-groups/hooks/use-group-fields/use-group-fields";
import { useGroupStrip } from "../../use-group-strip";
import { useStripItems } from "../use-strip-items/use-strip-items";

import { useRunReplace } from "./hooks/use-run-replace/use-run-replace";
import { useRunSplice } from "./hooks/use-run-splice/use-run-splice";

import type {
  EventGroupField,
  EventGroupLevel,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseStripReplaceResult } from "./use-strip-replace.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Applies a group strip's edits to the grouping.
 */
export function useStripReplace(): UseStripReplaceResult {
  // 🪝 Hooks

  const { withJoined, withoutAllMoved } = useRunSplice();

  const { levelKey, toGroupingChange, toGroupValue, wantLevels } =
    useGroupStrip();

  const { isPickedRow, toRowValues, toTaggedIds, toTagId } = useStripItems();

  const { getRootGrouping } = useGroupFields();

  const { replaceGroupRun } = useRunReplace({
    getRootGrouping,
    levelKey,
    toTagId,
    wantLevels,
    withJoined,
    withoutAllMoved,
  });

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * What the list's changes do: a box press edits its levels.
     */
    const createGroupHandlers = (
      context: Readonly<{
        fields: readonly EventGroupField[];
        grouping: readonly EventGroupLevel[];
        isDefaultGrouping: boolean;
        items: readonly CascaderNode[];
        onGroupingChange: (grouping: EventGroupLevel[]) => void;
      }>,
    ): {
      applyValues: (next: string[]) => void;
      isPickedRow: (node: Readonly<CascaderNode>) => boolean;
      /**
       * The values the list ticks for the grouping.
       */
      rowValues: string[];
    } => {
      const { fields, grouping, isDefaultGrouping, onGroupingChange } = context;
      // The default groups by every tag root, so the list ticks the roots until a pick replaces them.
      const roots = getRootGrouping(fields).map((level) => level.field);
      const rowValues = isDefaultGrouping
        ? roots
        : toRowValues(toGroupValue(grouping, fields), fields);

      return {
        applyValues: (next) => {
          if (isDefaultGrouping) {
            // A pick made from the default replaces its roots; pressing a root's own box changes nothing.
            const picks = toTaggedIds(next, rowValues).filter(
              (id) => !roots.includes(id),
            );

            if (picks.length > 0) {
              onGroupingChange(
                replaceGroupRun(picks, {
                  fields,
                  grouping,
                  levels: [...grouping.keys()],
                }),
              );
            }

            return;
          }

          onGroupingChange(
            toGroupingChange(toTaggedIds(next, rowValues), {
              fields,
              grouping,
            }),
          );
        },
        isPickedRow,
        rowValues,
      };
    };

    return { createGroupHandlers, replaceGroupRun };
  }, [
    levelKey,
    toGroupingChange,
    toGroupValue,
    wantLevels,
    toRowValues,
    toTaggedIds,
    toTagId,
    getRootGrouping,
    isPickedRow,
    withJoined,
    withoutAllMoved,
    replaceGroupRun,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
