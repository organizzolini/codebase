import { createElement, useMemo } from "react";

import { ALL_TAGS_FIELD } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.constants";
import {
  COLUMN_OPTIONS,
  SELECT_MENU,
} from "../../../components/calendar-query/calendar-select-strip/calendar-select-strip.constants";
import { TagIcon } from "../../../components/calendar-query/tag-icon/tag-icon";
import { useGroupItems } from "../use-group-items/use-group-items";
import { useGroupRows } from "../use-group-rows/use-group-rows";

import type { EventGroupField } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseSelectStripResult } from "./use-select-strip.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Offers the columns a strip lets you tick.
 */
export function useSelectStrip(): UseSelectStripResult {
  // 🪝 Hooks
  const rows = useGroupRows();

  const { isOfferedRow } = rows;

  const { createGroupItems } = useGroupItems(rows);

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The columns after a list click: columns still ticked keep their place.
     */
    const toColumnIds = (
      next: readonly string[],
      previous: readonly string[],
    ): string[] | undefined => {
      const kept = previous.filter((id) => next.includes(id));
      const added = next.filter((id) => !previous.includes(id));
      const ids = [...kept, ...added];

      return ids.length === 0 ? undefined : ids;
    };
    /** Whether a row ticks as a column: not the Tag row. */
    const isColumnChoice = (node: Readonly<CascaderNode>): boolean => {
      return node.value !== ALL_TAGS_FIELD && isOfferedRow(node);
    };
    /** The nested choices: an event's name and times, then each tag root. */
    const createColumnItems = (
      fields: readonly EventGroupField[],
    ): CascaderNode[] => {
      const base: CascaderNode[] = COLUMN_OPTIONS.map((option) => ({
        description: option.description,
        icon: createElement(TagIcon, { name: option.icon }),
        keywords: [option.label],
        label: option.label,
        value: option.id,
      }));

      return [
        ...base,
        ...createGroupItems(
          fields.filter((field) => field.levels.length > 0),
          SELECT_MENU,
        ),
      ];
    };

    return { createColumnItems, isColumnChoice, toColumnIds };
  }, [createGroupItems, isOfferedRow]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
