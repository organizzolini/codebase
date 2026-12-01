import { findCascaderItem } from "../query-cascader/query-cascader.utilities";

import {
  isOfferedRow,
  toRowValues,
  toTaggedIds,
  toTagId,
} from "./calendar-group-strip-items.utilities";
import {
  levelKey,
  toGroupingChange,
  toGroupValue,
  wantLevels,
} from "./calendar-group-strip.utilities";
import { ALL_TAGS_FIELD } from "./components/event-group-model/event-group-fields.constants";
import {
  getRootGrouping,
  resolveEventGrouping,
} from "./components/event-group-model/event-group-fields.utilities";

import type {
  EventGroupField,
  EventGroupLevel,
} from "./components/event-group-model/event-groups.types";
import type { CascaderNode } from "@codebase/presentation";

// 🔏 Private Functions

/**
 * What the list's changes do: a box press edits its levels, a branch's name picks it alone.
 */
export function createGroupHandlers(
  context: Readonly<{
    fields: readonly EventGroupField[];
    grouping: readonly EventGroupLevel[];
    isDefaultGrouping: boolean;
    items: readonly CascaderNode[];
    onGroupingChange: (grouping: EventGroupLevel[]) => void;
  }>,
): {
  applyValues: (next: string[]) => void;
  pickAlone: (value: string) => void;
  /**
   * The values the list ticks for the grouping.
   */
  rowValues: string[];
} {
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
    pickAlone: (value) => {
      const node = findCascaderItem(context.items, value);

      if (node !== undefined && isOfferedRow(node)) {
        onGroupingChange(pickGroupAlone(value, context));
      }
    },
    rowValues,
  };
}

/**
 * The grouping after a tag or tag root is picked alone: it replaces every level of its tag root, or all of the default's.
 */
export function pickGroupAlone(
  picked: string,
  context: Readonly<{
    fields: readonly EventGroupField[];
    grouping: readonly EventGroupLevel[];
    isDefaultGrouping: boolean;
  }>,
): EventGroupLevel[] {
  const { fields, grouping, isDefaultGrouping } = context;
  const id = toTagId(picked);
  const field = fields.find(
    (candidate) =>
      candidate.id === id || candidate.values.some((tag) => tag.id === id),
  );
  const levels: number[] = [];

  for (const [index, level] of grouping.entries()) {
    if (isDefaultGrouping || level.field === field?.id) {
      levels.push(index);
    }
  }

  return replaceGroupRun([id], { fields, grouping, levels });
}

/**
 * The grouping after a chip's tags are replaced by those ticked: they take the chip's place, one level a tag root, and the tags another level held of a root now picked here are brought in, so a root keeps one level; the Tags row means the default, none, and nothing ticked removes the chip.
 */
export function replaceGroupRun(
  ticked: readonly string[],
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
}

/**
 * The levels with the chip's taken out and the replacements in the first one's place, or last when it has none; another level of a replacement's tag root holding tags joins it, and its twin goes from the rest.
 */
function spliceRun(
  grouping: readonly EventGroupLevel[],
  levels: readonly number[],
  replacements: readonly EventGroupLevel[],
): EventGroupLevel[] {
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
}

/**
 * The replacement with the tags the levels outside the chip hold of its root.
 */
function withJoined(
  replacement: EventGroupLevel,
  grouping: readonly EventGroupLevel[],
  levels: readonly number[],
): EventGroupLevel {
  if (replacement.tags === undefined) {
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
  level: EventGroupLevel,
  moved: readonly EventGroupLevel[],
): EventGroupLevel | undefined {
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
