import { createElement, useCallback, useMemo } from "react";

import {
  DEFAULT_COLUMN_IDS,
  NO_COLUMNS,
} from "../../../../../components/layouts/table/table.constants";
import { resolveColumns } from "../../../../../components/layouts/table/table.utilities";
import { ALL_TAGS_FIELD } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.constants";
import { createEventGroupFields } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities";
import {
  COLUMN_OPTIONS,
  SELECT_MENU,
} from "../../../../../components/querying/query-bar/components/select-strip/select-strip.constants";
import { TagIcon } from "../../../../../components/tags/tag-icon/tag-icon";
import { useChipMenu } from "../../../../controls/use-chip-menu/use-chip-menu";
import { useGroupStripItems } from "../../../../group-strip/use-group-strip-items/use-group-strip-items";
import { useGroupStrip } from "../../../../group-strip/use-group-strip/use-group-strip";
import { useSelecting } from "../use-selecting/use-selecting";

import type { EventGroupField } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { FacetFieldsFragment } from "../../../../../graphql/generated/operations";
import type { UseGroupStripResult } from "../../../../group-strip/use-group-strip/use-group-strip.types";
import type { UseSelectStripResult } from "./use-select-strip.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Resolves the table's columns from the link and the facets, and writes the moves, removals and picks made in the Select strip.
 */
export function useSelectStrip(
  facets: readonly FacetFieldsFragment[] = [],
): UseSelectStripResult {
  // 🪝 Hooks
  const { columns = NO_COLUMNS, handleColumnsChange } = useSelecting(facets);
  const { moveListItem } = useChipMenu();
  const { createGroupItems } = useGroupStrip();
  const { isOfferedRow } = useGroupStripItems();
  const { fields, items } = useMemo(() => {
    const all = createEventGroupFields(facets);

    return { fields: all, items: createColumnItems(all, createGroupItems) };
  }, [createGroupItems, facets]);
  const isColumnChoice = useCallback(
    (node: Readonly<CascaderNode>): boolean =>
      node.value !== ALL_TAGS_FIELD && isOfferedRow(node),
    [isOfferedRow],
  );

  // 🏗 Setup
  const ids = columns.length === 0 ? DEFAULT_COLUMN_IDS : columns;
  const shown = useMemo(() => resolveColumns(ids, fields), [fields, ids]);
  const order = shown.map((entry) => entry.id);

  // 💪 Handlers
  const handleColumnsPick = (next: readonly string[]): void => {
    handleColumnsChange(toColumnIds(next, ids));
  };
  const handleMove = (index: number, step: -1 | 1): void => {
    handleColumnsChange(moveListItem(order, index, step));
  };
  const handleOnly = (id: string): void => {
    handleColumnsChange(toColumnIds([id], ids));
  };
  const handleRemove = (index: number): void => {
    handleColumnsChange(
      toColumnIds(
        order.filter((_entry, at) => at !== index),
        ids,
      ),
    );
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    handleColumnsPick,
    handleMove,
    handleOnly,
    handleRemove,
    ids,
    isColumnChoice,
    items,
    shown,
  };
}

// 🔏 Private Functions

/**
 * The nested choices: an event's name and times, then each tag root with its tags that have tags beneath them.
 */
function createColumnItems(
  fields: readonly EventGroupField[],
  createGroupItems: UseGroupStripResult["createGroupItems"],
): CascaderNode[] {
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
}

/**
 * The columns after a list click: columns still ticked keep their place, newly ticked ones follow; none means the defaults.
 */
function toColumnIds(
  next: readonly string[],
  previous: readonly string[],
): string[] | undefined {
  const kept = previous.filter((id) => next.includes(id));
  const added = next.filter((id) => !previous.includes(id));
  const ids = [...kept, ...added];

  return ids.length === 0 ? undefined : ids;
}
