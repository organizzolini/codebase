import { useMemo } from "react";

import {
  TAG_FIELD_PREFIX,
  TAG_OPERATORS,
} from "../../../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.constants";
import { ALL_TAGS_FIELD } from "../../../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.constants";
import { GROUP_RULE_PREFIX } from "../../../../use-calendar-search.constants";

import type {
  EventFilterNode,
  EventFilterRule,
} from "../../../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type {
  EventGroupField,
  EventGrouping,
  EventGroupLevel,
} from "../../../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseOwnedValuesResult } from "./use-owned-values.types";

// 🧩 Hook

/**
 * Holds isPickingLevel, listGroupPicks, readOwnedField, isSameValues, readValues.
 */
export function useOwnedValues(): UseOwnedValuesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Whether a level picks tags of one tag root the data has.
     */
    const isPickingLevel = (
      level: Readonly<EventGroupLevel>,
      known: ReadonlySet<string>,
    ): boolean => {
      return (
        (level.tags?.length ?? 0) > 0 &&
        level.field !== ALL_TAGS_FIELD &&
        known.has(level.field)
      );
    };
    /** The tags each tag root's Group level picks, by root field. */
    const listGroupPicks = (
      grouping: EventGrouping,
      fields: readonly EventGroupField[],
    ): Map<string, string[]> => {
      const known = new Set<string>();
      const picks = new Map<string, string[]>();

      // Loops rather than callbacks keep the call stacks shallow.
      for (const field of fields) {
        if (field.id.startsWith(TAG_FIELD_PREFIX)) {
          known.add(field.id);
        }
      }

      for (const level of grouping) {
        if (isPickingLevel(level, known)) {
          const held = picks.get(level.field) ?? [];

          picks.set(level.field, [
            ...new Set([...held, ...(level.tags ?? [])]),
          ]);
        }
      }

      return picks;
    };
    /** The tag root a rule mirrors when the Group facet owns it. */
    const readOwnedField = (
      node: Readonly<EventFilterNode>,
    ): string | undefined => {
      return node.type === "rule" &&
        node.id.startsWith(GROUP_RULE_PREFIX) &&
        node.negated !== true &&
        node.operator === TAG_OPERATORS.isAnyOf &&
        node.path.length === 1 &&
        node.path[0]?.startsWith(TAG_FIELD_PREFIX) === true
        ? node.path[0]
        : undefined;
    };
    /**
     * Whether two lists hold the same items in the same places.
     */
    const isSameValues = (
      left: readonly unknown[],
      right: readonly unknown[],
    ): boolean => {
      if (left.length !== right.length) {
        return false;
      }

      for (const [index, item] of left.entries()) {
        if (item !== right[index]) {
          return false;
        }
      }

      return true;
    };
    /**
     * The values a rule holds as text, the empty ones dropped.
     */
    const readValues = (rule: Readonly<EventFilterRule>): string[] => {
      const items = Array.isArray(rule.value) ? rule.value : [rule.value];
      const values: string[] = [];

      for (const item of items) {
        if (item !== null && item !== undefined && item !== "") {
          values.push(String(item));
        }
      }

      return values;
    };

    return { isSameValues, listGroupPicks, readOwnedField, readValues };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
