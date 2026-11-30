import { toTagId } from "./calendar-group-strip-items.utilities";
import { levelKey, wantLevels } from "./calendar-group-strip.utilities";
import { ALL_TAGS_FIELD } from "./components/event-group-model/event-group-fields.constants";
import {
  getRootGrouping,
  resolveEventGrouping,
} from "./components/event-group-model/event-group-fields.utilities";

import type {
  EventGroupField,
  EventGroupLevel,
} from "./components/event-group-model/event-groups.types";

// 🔏 Private Functions

/**
 * The grouping after a chip's row is replaced by the one picked: the facet takes the chip's place, and any other level of it is removed; the Tag row means the default, none.
 */
export function replaceGroupRun(
  picked: string,
  context: Readonly<{
    fields: readonly EventGroupField[];
    grouping: readonly EventGroupLevel[];
    /**
     * The indexes of the chip's levels in the grouping.
     */
    levels: readonly number[];
  }>,
): EventGroupLevel[] {
  const { fields, grouping, levels } = context;

  if (picked === ALL_TAGS_FIELD) {
    return [];
  }

  const [replacement] = wantLevels([toTagId(picked)], fields).values();

  if (replacement === undefined) {
    return [...grouping];
  }

  const resolved = resolveEventGrouping(
    spliceRun(grouping, levels, replacement),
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
}

/**
 * The levels with the chip's taken out, the replacement in the first one's place, and the replacement's tags or twin gone from the rest.
 */
function spliceRun(
  grouping: readonly EventGroupLevel[],
  levels: readonly number[],
  replacement: EventGroupLevel,
): EventGroupLevel[] {
  const next: EventGroupLevel[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const [index, level] of grouping.entries()) {
    if (index === levels[0]) {
      next.push(replacement);
    } else if (!levels.includes(index)) {
      const kept = withoutMoved(level, replacement);

      if (kept !== undefined) {
        next.push(kept);
      }
    }
  }

  return next;
}

// 🌎 Public Functions

/**
 * The level without the tags another level now holds, or nothing once it has none left.
 */
function withoutMoved(
  level: EventGroupLevel,
  moved: EventGroupLevel,
): EventGroupLevel | undefined {
  if (
    level.tags !== undefined &&
    moved.tags !== undefined &&
    level.field === moved.field
  ) {
    const tags = level.tags.filter((tag) => !moved.tags?.includes(tag));

    return tags.length === 0 ? undefined : { ...level, tags };
  }

  return levelKey(level) === levelKey(moved) ? undefined : level;
}
