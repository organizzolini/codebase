import { useCallback } from "react";

import { useGroupLevels } from "../../../../../../hooks/use-group-levels/use-group-levels";
import { resolveEventGrouping } from "../../../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import { useGroupStripChange } from "./hooks/use-group-strip-change/use-group-strip-change";

import type { EventGroupLevelInput } from "../../../../../../../calendar-frame/events-api.types";
import type {
  GroupHandlersContext,
  GroupHandlersResult,
  ReplaceGroupRunContext,
  UseGroupStripReplaceResult,
} from "./use-group-strip-replace.types";

// 🧩 Hook

/**
 * Gives what the Group menu does when its list changes: a box press edits levels, a facet replaces its run.
 */
export function useGroupStripReplace(): UseGroupStripReplaceResult {
  // 🪝 Hooks
  const { isDefault, toGroupingChange, wantLevels } = useGroupStripChange();
  const { toGroupValue } = useGroupLevels();

  // 🏗 Setup

  // 💪 Handlers
  const replaceGroupRun = useCallback(
    (
      ticked: readonly string[],
      context: Readonly<ReplaceGroupRunContext>,
    ): EventGroupLevelInput[] => {
      const { fields, grouping, levels } = context;

      const resolved = resolveEventGrouping(
        spliceRun(grouping, levels, [
          ...wantLevels(ticked, fields, grouping).values(),
        ]),
        fields,
      );

      // The default grouping is what the link leaves out.
      return isDefault(resolved, fields) ? [] : resolved;
    },
    [isDefault, wantLevels],
  );
  const createGroupHandlers = useCallback(
    (context: Readonly<GroupHandlersContext>): GroupHandlersResult => {
      const { fields, grouping, isDefaultGrouping, onGroupingChange } = context;
      const rowValues = isDefaultGrouping ? [] : toGroupValue(grouping);

      return {
        applyValues: (next: string[]): void => {
          if (isDefaultGrouping) {
            if (next.length > 0) {
              onGroupingChange(
                replaceGroupRun(next, {
                  fields,
                  grouping,
                  levels: [...grouping.keys()],
                }),
              );
            }

            return;
          }

          onGroupingChange(toGroupingChange(next, { fields, grouping }));
        },
        rowValues,
      };
    },
    [replaceGroupRun, toGroupValue, toGroupingChange],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { createGroupHandlers, replaceGroupRun };
}

// 🔏 Private Functions

/**
 * The levels with the facet's removed and its replacements spliced in; a field's other picks join.
 */
function spliceRun(
  grouping: readonly EventGroupLevelInput[],
  levels: readonly number[],
  replacements: readonly EventGroupLevelInput[],
): EventGroupLevelInput[] {
  const next: EventGroupLevelInput[] = [];
  const joined: EventGroupLevelInput[] = [];

  for (const replacement of replacements) {
    joined.push(withJoined(replacement, grouping, levels));
  }

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const [index, level] of grouping.entries()) {
    if (index === levels[0]) {
      next.push(...joined);
    } else if (!levels.includes(index)) {
      const kept = withoutAllMoved(level, joined);

      if (kept !== undefined) {
        next.push(kept);
      }
    }
  }

  if (levels[0] === undefined || levels[0] >= grouping.length) {
    next.push(...joined);
  }

  return next;
}

/**
 * The replacement with the tags the levels outside the facet hold of its field.
 */
function withJoined(
  replacement: EventGroupLevelInput,
  grouping: readonly EventGroupLevelInput[],
  levels: readonly number[],
): EventGroupLevelInput {
  if (!Array.isArray(replacement.tags)) {
    return replacement;
  }

  const tags = [...replacement.tags];

  for (const [index, level] of grouping.entries()) {
    if (!levels.includes(index) && level.field === replacement.field) {
      for (const tag of level.tags ?? []) {
        if (!tags.includes(tag)) {
          tags.push(tag);
        }
      }
    }
  }

  return { ...replacement, tags };
}

/**
 * The level unless a replacement holds its field.
 */
function withoutAllMoved(
  level: EventGroupLevelInput,
  moved: readonly EventGroupLevelInput[],
): EventGroupLevelInput | undefined {
  for (const other of moved) {
    if (level.field === other.field) {
      return undefined;
    }
  }

  return level;
}
