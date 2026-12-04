import { useMemo } from "react";

import { ALL_TAGS_FIELD } from "../../../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.constants";
import { resolveEventGrouping } from "../../../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.utilities";

import type {
  EventGroupField,
  EventGroupLevel,
} from "../../../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type {
  UseRunReplaceProperties,
  UseRunReplaceResult,
} from "./use-run-replace.types";

// 🧩 Hook

/**
 * Splices a run into a grouping and replaces it.
 */
export function useRunReplace(
  properties: Readonly<UseRunReplaceProperties>,
): UseRunReplaceResult {
  // 🪝 Hooks
  const {
    getRootGrouping,
    levelKey,
    toTagId,
    wantLevels,
    withJoined,
    withoutAllMoved,
  } = properties;

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The levels with the chip's removed and its replacements spliced in.
     */
    const spliceRun = (
      grouping: readonly EventGroupLevel[],
      levels: readonly number[],
      replacements: readonly EventGroupLevel[],
    ): EventGroupLevel[] => {
      const next: EventGroupLevel[] = [];
      const joined: EventGroupLevel[] = [];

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
    };
    /**
     * The grouping after a chip's tags are replaced by those ticked.
     */
    const replaceGroupRun = (
      ticked: readonly string[],
      context: Readonly<{
        fields: readonly EventGroupField[];
        grouping: readonly EventGroupLevel[];
        /**
         * The indexes of the chip's levels in the grouping.
         */
        levels: readonly number[];
      }>,
    ): EventGroupLevel[] => {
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
    };

    return { replaceGroupRun };
  }, [
    withJoined,
    withoutAllMoved,
    wantLevels,
    toTagId,
    getRootGrouping,
    levelKey,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
