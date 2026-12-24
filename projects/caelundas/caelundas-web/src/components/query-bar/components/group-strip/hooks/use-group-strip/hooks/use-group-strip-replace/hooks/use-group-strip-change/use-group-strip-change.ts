import { useGroupLevels } from "../../../../../../../../hooks/use-group-levels/use-group-levels";
import { useGroupStripItems } from "../../../../../../../../hooks/use-group-strip-items/use-group-strip-items";
import { TAG_FIELD_PREFIX } from "../../../../../../../filter-strip/hooks/use-filter-query/event-filters.constants";
import {
  getDefaultGrouping,
  resolveEventGrouping,
} from "../../../../../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import type { EventGroupLevelInput } from "../../../../../../../../../calendar-frame/events-api.types";
import type { EventGroupField } from "../../../../../use-group-query/event-groups.types";
import type {
  PickContext,
  UseGroupStripChangeResult,
} from "./use-group-strip-change.types";

// 🧩 Hook

/**
 * Gives how ticked values and list clicks change a grouping, and what tells its levels apart.
 */
export function useGroupStripChange(): UseGroupStripChangeResult {
  // 🪝 Hooks
  const { toGroupValue } = useGroupLevels();
  const { settleFieldPicks } = useGroupStripItems();

  // 🏗 Setup

  // 💪 Handlers
  const wantLevels = (
    value: readonly string[],
    fields: readonly EventGroupField[],
    grouping: readonly EventGroupLevelInput[],
  ): Map<string, EventGroupLevelInput> =>
    buildLevels(value, fields, {
      previous: toGroupValue(grouping),
      settleFieldPicks,
    });
  const toGrouping = (
    value: readonly string[],
    grouping: readonly EventGroupLevelInput[],
    fields: readonly EventGroupField[],
  ): EventGroupLevelInput[] =>
    resolveEventGrouping(
      placeLevels(wantLevels(value, fields, grouping), grouping),
      fields,
    );
  const toGroupingChange = (
    next: readonly string[],
    context: Readonly<{
      fields: readonly EventGroupField[];
      grouping: readonly EventGroupLevelInput[];
    }>,
  ): EventGroupLevelInput[] => {
    const levels = toGrouping(next, context.grouping, context.fields);

    // The default grouping is what the link leaves out.
    return isDefault(levels, context.fields) ? [] : levels;
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { isDefault, toGrouping, toGroupingChange, wantLevels };
}

// 🔏 Private Functions

/**
 * The level each field's ticked values ask for, by field: the whole field, or the values picked.
 */
function buildLevels(
  value: readonly string[],
  fields: readonly EventGroupField[],
  context: Readonly<PickContext>,
): Map<string, EventGroupLevelInput> {
  const wanted = new Map<string, EventGroupLevelInput>();

  for (const field of fields) {
    if (field.id.startsWith(TAG_FIELD_PREFIX)) {
      const level = toTagLevel(value, field, context);

      if (level !== undefined) {
        wanted.set(field.id, level);
      }
    } else if (value.includes(field.id)) {
      wanted.set(field.id, { field: field.id });
    }
  }

  return wanted;
}

/**
 * Whether the levels are the default grouping: each whole, in order.
 */
function isDefault(
  levels: readonly EventGroupLevelInput[],
  fields: readonly EventGroupField[],
): boolean {
  const defaults = getDefaultGrouping(fields);

  return (
    levels.length === defaults.length &&
    levels.every(
      (level, at) =>
        level.tags === undefined && level.field === defaults[at]?.field,
    )
  );
}

/**
 * Keeps wanted levels in place; a new one goes last.
 */
function placeLevels(
  wanted: ReadonlyMap<string, EventGroupLevelInput>,
  grouping: readonly EventGroupLevelInput[],
): EventGroupLevelInput[] {
  const kept: EventGroupLevelInput[] = [];
  const placed = new Set<string>();

  for (const level of grouping) {
    const next = wanted.get(level.field);

    if (next !== undefined) {
      kept.push(next);
      placed.add(level.field);
    }
  }

  for (const [field, level] of wanted) {
    if (!placed.has(field)) {
      kept.push(level);
    }
  }

  return kept;
}

/**
 * The level one tag field's ticks ask for, none when nothing of it is ticked.
 */
function toTagLevel(
  value: readonly string[],
  field: EventGroupField,
  context: Readonly<PickContext>,
): EventGroupLevelInput | undefined {
  const key = field.id.slice(TAG_FIELD_PREFIX.length);
  const all: string[] = [];

  for (const item of field.values) {
    all.push(item.id);
  }

  // A loop rather than a callback keeps the call stacks shallow.
  const ticked: string[] = [];

  for (const item of value) {
    if (item === key || all.includes(item)) {
      ticked.push(item);
    }
  }

  const picks = context.settleFieldPicks(ticked, context.previous, {
    all,
    field: key,
  });

  if (picks.length === 0) {
    return undefined;
  }

  return {
    field: field.id,
    ...(picks.includes(key) ? {} : { tags: picks }),
  };
}
