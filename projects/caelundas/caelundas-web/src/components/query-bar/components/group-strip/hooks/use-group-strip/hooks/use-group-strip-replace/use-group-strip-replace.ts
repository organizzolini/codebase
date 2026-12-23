import { useCallback } from "react";

import { useEventGroupFields } from "../../../../../../../calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-group/hooks/use-event-group-fields/use-event-group-fields";
import { useGroupStripChange } from "../../../../../../../calendar-page/components/index-calendar/components/event-menu/hooks/use-event-query-group/hooks/use-group-strip-change/use-group-strip-change";
import { useGroupLevels } from "../../../../../../hooks/use-group-levels/use-group-levels";
import { useGroupStripItems } from "../../../../../../hooks/use-group-strip-items/use-group-strip-items";
import { resolveEventGrouping } from "../../../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { ALL_TAGS_FIELD } from "../../../use-group-query/event-groups.constants";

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
  const { getRootGrouping } = useEventGroupFields();
  const { levelKey, toGroupingChange, wantLevels } = useGroupStripChange();
  const { toGroupValue } = useGroupLevels();
  const { toRowValues, toTaggedIds, toTagId } = useGroupStripItems();

  // 🏗 Setup

  // 💪 Handlers
  const replaceGroupRun = useCallback(
    (
      ticked: readonly string[],
      context: Readonly<ReplaceGroupRunContext>,
    ): EventGroupLevelInput[] => {
      const { fields, grouping, levels } = context;

      if (ticked.includes(ALL_TAGS_FIELD)) {
        return [];
      }

      const resolved = resolveEventGrouping(
        spliceRun(grouping, levels, [
          ...wantLevels(
            ticked.map((value) => toTagId(value)),
            fields,
          ).values(),
        ]),
        fields,
      );
      const roots = getRootGrouping(fields);

      // Every tag root and nothing else is the default, which the link leaves out.
      return resolved.length === roots.length &&
        resolved.every(
          (level, at) => levelKey(level) === levelKey(roots[at] ?? level),
        )
        ? []
        : resolved;
    },
    [getRootGrouping, levelKey, toTagId, wantLevels],
  );
  const createGroupHandlers = useCallback(
    (context: Readonly<GroupHandlersContext>): GroupHandlersResult => {
      const { fields, grouping, isDefaultGrouping, onGroupingChange } = context;
      const rowValues = isDefaultGrouping
        ? []
        : toRowValues(toGroupValue(grouping, fields), fields);

      return {
        applyValues: (next: string[]): void => {
          if (isDefaultGrouping) {
            const picks = toTaggedIds(next, rowValues);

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
        rowValues,
      };
    },
    [replaceGroupRun, toGroupValue, toGroupingChange, toRowValues, toTaggedIds],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { createGroupHandlers, replaceGroupRun };
}

// 🔏 Private Functions

/**
 * The levels with the facet's removed and its replacements spliced in; a root's other levels join, its twin goes.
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
 * The replacement with the tags the levels outside the facet hold of its root.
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
 * The level once none of the replacements holds its tag root's tags, its root having one level of tags, or is its twin.
 */
function withoutAllMoved(
  level: EventGroupLevelInput,
  moved: readonly EventGroupLevelInput[],
): EventGroupLevelInput | undefined {
  for (const other of moved) {
    const twin =
      level.field === other.field &&
      level.parent === other.parent &&
      (level.tags === undefined) === (other.tags === undefined);

    if (twin || (other.tags !== undefined && level.field === other.field)) {
      return undefined;
    }
  }

  return level;
}
