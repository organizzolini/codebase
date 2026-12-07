import { useCallback } from "react";

import { TAG_FIELD_PREFIX } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.constants";
import { resolveEventGrouping } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities";
import { useEventGroupFields } from "../use-event-group-fields/use-event-group-fields";

import type { EventGroupField } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { EventGroupLevelInput } from "../../../graphql/generated/operations";
import type { UseGroupStripChangeResult } from "./use-group-strip-change.types";

// 🧩 Hook

/**
 * Gives how ticked values and list clicks change a grouping, and what tells its levels apart.
 */
export function useGroupStripChange(): UseGroupStripChangeResult {
  // 🪝 Hooks
  const { getRootGrouping } = useEventGroupFields();

  // 🏗 Setup

  // 💪 Handlers
  const toGroupingChange = useCallback(
    (
      next: readonly string[],
      context: Readonly<{
        fields: readonly EventGroupField[];
        grouping: readonly EventGroupLevelInput[];
      }>,
    ): EventGroupLevelInput[] => {
      const { fields, grouping } = context;
      const levels = resolveEventGrouping(
        placeLevels(wantLevels(next, fields), grouping),
        fields,
      );
      const roots = getRootGrouping(fields);

      // Every tag root and nothing else is the default, which the link leaves out.
      return levels.length === roots.length &&
        levels.every(
          (level, at) => levelKey(level) === levelKey(roots[at] ?? level),
        )
        ? []
        : levels;
    },
    [getRootGrouping],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { levelKey, toGrouping, toGroupingChange, wantLevels };
}

// 🔏 Private Functions

/**
 * The index of the last level of a field, or -1 when it has none.
 */
function lastOfField(
  levels: readonly EventGroupLevelInput[],
  field: string,
): number {
  let last = -1;

  // A loop rather than a callback keeps the call stacks shallow.
  for (const [index, level] of levels.entries()) {
    if (level.field === field) {
      last = index;
    }
  }

  return last;
}

/**
 * What tells one level from another: its field and parent, and whether it picks tags.
 */
function levelKey(level: EventGroupLevelInput): string {
  return `${level.field}|${level.parent ?? ""}${level.tags === undefined ? "" : "|*"}`;
}

/**
 * The ticked tags of a field, in tree order.
 */
function pickTags(
  field: EventGroupField,
  ticked: ReadonlySet<string>,
): string[] {
  const tags: string[] = [];

  if (field.id.startsWith(TAG_FIELD_PREFIX)) {
    const root = field.id.slice(TAG_FIELD_PREFIX.length);

    if (ticked.has(root)) {
      tags.push(root);
    }
  }

  // A loop rather than a callback keeps the call stacks shallow.
  for (const value of field.values) {
    if (ticked.has(value.id) && !tags.includes(value.id)) {
      tags.push(value.id);
    }
  }

  return tags;
}

/**
 * Keeps wanted levels in place; a new one follows its field's last, or goes last.
 */
function placeLevels(
  wanted: ReadonlyMap<string, EventGroupLevelInput>,
  grouping: readonly EventGroupLevelInput[],
): EventGroupLevelInput[] {
  const kept: EventGroupLevelInput[] = [];
  const keptKeys = new Set<string>();

  for (const level of grouping) {
    const key = levelKey(level);
    const next = wanted.get(key);

    if (next !== undefined) {
      kept.push(next);
      keptKeys.add(key);
    }
  }

  for (const [key, level] of wanted) {
    if (!keptKeys.has(key)) {
      const last = lastOfField(kept, level.field);

      kept.splice(last === -1 ? kept.length : last + 1, 0, level);
    }
  }

  return kept;
}

/** The grouping the ticked values mean: kept levels keep their place, new ones follow, senseless ones drop, up to the maximum. */
function toGrouping(
  value: readonly string[],
  grouping: readonly EventGroupLevelInput[],
  fields: readonly EventGroupField[],
): EventGroupLevelInput[] {
  return resolveEventGrouping(
    placeLevels(wantLevels(value, fields), grouping),
    fields,
  );
}

/**
 * The levels the ticked values ask for, by key.
 */
function wantLevels(
  value: readonly string[],
  fields: readonly EventGroupField[],
): Map<string, EventGroupLevelInput> {
  const ticked = new Set(value);
  const wanted = new Map<string, EventGroupLevelInput>();

  for (const field of fields) {
    // Every tag ticked, a tag with tags beneath it too, is one group of the level, and nothing above or beneath it comes with it.
    const tags = pickTags(field, ticked);

    if (tags.length > 0) {
      wanted.set(`${field.id}||*`, { field: field.id, tags });
    } else if (ticked.has(field.id)) {
      wanted.set(`${field.id}|`, { field: field.id });
    }
  }

  return wanted;
}
