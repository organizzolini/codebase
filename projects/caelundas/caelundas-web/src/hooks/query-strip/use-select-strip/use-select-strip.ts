import { createElement, useCallback, useMemo } from "react";

import { DEFAULT_COLUMN_IDS } from "../../../components/layouts/table/table.constants";
import { ALL_TAGS_FIELD } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.constants";
import { createEventGroupFields } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities";
import { COLUMN_OPTIONS } from "../../../components/querying/query-bar/components/select-strip/select-strip.constants";
import { TagIcon } from "../../../components/tags/tag-icon/tag-icon";
import { useFacetTree } from "../../query/use-facet-tree/use-facet-tree";
import { useSelectQuery } from "../../query/use-select-query/use-select-query";

import { useSelectParts } from "./hooks/use-select-parts/use-select-parts";

import type { FacetFieldsFragment } from "../../../graphql/generated/operations";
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
  const { isOfferedRow, moveListItem, resolveColumns } = useSelectParts();
  const { items: tags } = useFacetTree({ capability: "select", facets });
  const { onChange: handleColumnsChange, value: columns } = useSelectQuery(
    "table",
    facets,
  );
  const fields = useMemo(() => createEventGroupFields(facets), [facets]);
  const items = useMemo(() => createColumnItems(tags), [tags]);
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
  const handleColumnReplace = (currentId: string, picked: string): void => {
    handleColumnsChange([
      ...new Set(ids.map((id) => (id === currentId ? picked : id))),
    ]);
  };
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
    handleColumnReplace,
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
function createColumnItems(tags: readonly CascaderNode[]): CascaderNode[] {
  const base: CascaderNode[] = COLUMN_OPTIONS.map((option) => ({
    description: option.description,
    icon: createElement(TagIcon, { name: option.icon }),
    keywords: [option.label],
    label: option.label,
    value: option.id,
  }));

  return [...base, ...tags];
}

/**
 * The columns after a list click: columns still ticked keep their place, newly ticked ones follow; none means the defaults.
 */
function toColumnIds(
  next: readonly string[],
  previous: readonly string[],
): string[] {
  const kept = previous.filter((id) => next.includes(id));
  const added = next.filter((id) => !previous.includes(id));
  return [...kept, ...added];
}
